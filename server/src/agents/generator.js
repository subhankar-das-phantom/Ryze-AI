import { callLLM } from '../llm.js';
import { GENERATOR_SYSTEM, GENERATOR_USER } from './prompts.js';

/**
 * GENERATOR AGENT
 * Converts planner JSON → React component code.
 * On iteration: modifies only changed components.
 */
export async function runGenerator(plan, previousCode = null) {
  const systemPrompt = GENERATOR_SYSTEM;
  const userMessage = GENERATOR_USER(plan, previousCode);

  const raw = await callLLM(systemPrompt, userMessage, {
    temperature: 0.1,
    maxTokens: 4096,
  });

  // Strip markdown fences if present
  let code = raw.replace(/^```(?:jsx|javascript|js)?\n?/gm, '').replace(/```\n?$/gm, '').trim();

  return code;
}
