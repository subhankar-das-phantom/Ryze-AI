import { Router } from 'express';
import { runPlanner } from '../agents/planner.js';
import { runGenerator } from '../agents/generator.js';
import { runExplainer } from '../agents/explainer.js';
import { sanitizePrompt, validatePlannerOutput, validateGeneratedCode } from '../validation.js';
import { addVersion, getVersion, getHistory, getLatestVersion } from '../versionHistory.js';

const router = Router();

/**
 * POST /api/generate
 * Orchestrates: Planner → Generator → Explainer pipeline.
 *
 * Body: { prompt: string, currentCode?: string, currentPlan?: object }
 * Response: { code, plan, explanation, version, validationWarnings }
 */
router.post('/generate', async (req, res) => {
  try {
    const { prompt: rawPrompt } = req.body;

    if (!rawPrompt || typeof rawPrompt !== 'string' || rawPrompt.trim().length === 0) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // 1. Sanitize user input
    const prompt = sanitizePrompt(rawPrompt);

    // Determine if this is a modification (has previous state)
    const latest = await getLatestVersion();
    const previousPlan = latest?.plan || null;
    const previousCode = latest?.code || null;
    const isModification = !!previousPlan;

    // 2. PLANNER AGENT — interpret intent → JSON plan
    console.log('[Pipeline] Running Planner Agent...');
    let plan = await runPlanner(prompt, previousPlan);

    // If modification: apply changes to previous plan to get full plan
    if (isModification && plan.changes && previousPlan) {
      plan = applyChangesToPlan(previousPlan, plan);
    }

    // Validate planner output
    const planValidation = validatePlannerOutput(plan);
    if (!planValidation.valid) {
      console.warn('[Validation] Planner output issues:', planValidation.errors);
      // Try to continue with warnings rather than failing
    }

    // 3. GENERATOR AGENT — convert plan → React code
    console.log('[Pipeline] Running Generator Agent...');
    let code = await runGenerator(plan, previousCode);

    // Validate generated code
    const codeValidation = validateGeneratedCode(code);
    if (!codeValidation.valid) {
      console.warn('[Validation] Generated code issues:', codeValidation.errors);
    }

    // 4. EXPLAINER AGENT — explain decisions
    console.log('[Pipeline] Running Explainer Agent...');
    const explanation = await runExplainer(plan, isModification);

    // 5. Save version
    const version = await addVersion({ code, plan, prompt, explanation });

    console.log(`[Pipeline] Complete. Version #${version.id} saved.`);

    res.json({
      code,
      plan,
      explanation,
      version: {
        id: version.id,
        timestamp: version.timestamp,
      },
      validationWarnings: [
        ...planValidation.errors,
        ...codeValidation.errors,
      ],
    });
  } catch (err) {
    console.error('[Pipeline] Error:', err);
    res.status(500).json({
      error: 'Generation failed',
      message: err.message,
    });
  }
});

/**
 * GET /api/history
 * Returns version history.
 */
router.get('/history', async (_req, res) => {
  try {
    const history = await getHistory();
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history', message: err.message });
  }
});

/**
 * GET /api/latest
 * Returns the latest version's full data for restoring state on page refresh.
 */
router.get('/latest', async (_req, res) => {
  try {
    const latest = await getLatestVersion();
    if (!latest) {
      return res.json({ version: null });
    }
    res.json({
      code: latest.code,
      plan: latest.plan,
      explanation: latest.explanation,
      version: {
        id: latest.id,
        timestamp: latest.timestamp,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch latest', message: err.message });
  }
});

/**
 * POST /api/rollback
 * Rolls back to a specific version.
 * Body: { versionId: number }
 */
router.post('/rollback', async (req, res) => {
  try {
    const { versionId } = req.body;

    if (!versionId) {
      return res.status(400).json({ error: 'versionId is required' });
    }

    const version = await getVersion(versionId);
    if (!version) {
      return res.status(404).json({ error: `Version ${versionId} not found` });
    }

    // Return the version data without creating a new entry
    res.json({
      code: version.code,
      plan: version.plan,
      explanation: `Restored version #${versionId}. ${version.explanation}`,
      version: {
        id: version.id,
        timestamp: version.timestamp,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Rollback failed', message: err.message });
  }
});

/**
 * Apply incremental changes to an existing plan.
 */
function applyChangesToPlan(previousPlan, changePlan) {
  const components = [...(previousPlan.components || [])];
  const layout = changePlan.layout || previousPlan.layout;

  if (changePlan.changes) {
    for (const change of changePlan.changes) {
      switch (change.type) {
        case 'add':
          if (change.component) {
            components.push(change.component);
          }
          break;
        case 'remove':
          const removeIdx = components.findIndex(c => c.id === change.targetId);
          if (removeIdx !== -1) {
            components.splice(removeIdx, 1);
          }
          break;
        case 'modify':
          const modifyIdx = components.findIndex(c => c.id === change.targetId);
          if (modifyIdx !== -1) {
            components[modifyIdx] = {
              ...components[modifyIdx],
              props: { ...components[modifyIdx].props, ...change.newProps },
            };
          }
          break;
      }
    }
  }

  return { layout, components };
}

export default router;
