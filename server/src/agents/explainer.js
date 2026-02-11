import { callLLM } from '../llm.js';
import { EXPLAINER_SYSTEM, EXPLAINER_USER } from './prompts.js';

/**
 * EXPLAINER AGENT
 * Explains WHY each component/layout was chosen.
 * On modification: explains WHAT changed vs previous version.
 */
export async function runExplainer(plan, isModification = false) {
  const systemPrompt = EXPLAINER_SYSTEM;
  const userMessage = EXPLAINER_USER(plan, isModification);

  const explanation = await callLLM(systemPrompt, userMessage, {
    temperature: 0.4,
    maxTokens: 1024,
  });

  return explanation;
}
