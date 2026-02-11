import { callLLM } from '../llm.js';
import { PLANNER_SYSTEM, PLANNER_USER } from './prompts.js';

/**
 * PLANNER AGENT
 * Interprets user intent → outputs strict JSON plan.
 * On iteration: outputs only deltas (changes array).
 */
export async function runPlanner(userPrompt, previousPlan = null) {
  const systemPrompt = PLANNER_SYSTEM;
  const userMessage = PLANNER_USER(userPrompt, previousPlan);

  const raw = await callLLM(systemPrompt, userMessage, {
    temperature: 0.1,
    jsonMode: true,
  });

  // Parse and validate JSON
  let plan;
  try {
    // Strip markdown fences if present
    const cleaned = raw.replace(/```json?\n?/g, '').replace(/```\n?/g, '').trim();
    plan = JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Planner produced invalid JSON: ${err.message}\nRaw output: ${raw.slice(0, 500)}`);
  }

  return plan;
}
