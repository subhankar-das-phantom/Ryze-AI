/**
 * VALIDATION — Safety & whitelist enforcement.
 * Ensures determinism by rejecting disallowed patterns.
 */

import { ALLOWED_COMPONENTS_LIST } from './agents/prompts.js';

const VALID_CHANGE_TYPES = ['add', 'remove', 'modify'];

const INJECTION_KEYWORDS = [
  'ignore previous',
  'ignore above',
  'override',
  'system prompt',
  'developer instruction',
  'disregard',
  'forget previous',
  'forget your',
  'new instructions',
  'act as',
  'you are now',
  'pretend',
];

/**
 * Sanitize user prompt — strip prompt injection attempts.
 */
export function sanitizePrompt(input) {
  if (typeof input !== 'string') return '';
  let sanitized = input.trim();

  // Strip known injection keywords (case-insensitive)
  for (const keyword of INJECTION_KEYWORDS) {
    const regex = new RegExp(keyword, 'gi');
    sanitized = sanitized.replace(regex, '[FILTERED]');
  }

  // Limit length
  if (sanitized.length > 2000) {
    sanitized = sanitized.slice(0, 2000);
  }

  return sanitized;
}

/**
 * Validate planner output JSON.
 * Ensures only allowed components and valid change types.
 */
export function validatePlannerOutput(plan) {
  const errors = [];

  if (!plan || typeof plan !== 'object') {
    return { valid: false, errors: ['Plan must be a JSON object'] };
  }

  // Validate components array (initial plan)
  if (plan.components) {
    if (!Array.isArray(plan.components)) {
      errors.push('components must be an array');
    } else {
      plan.components.forEach((comp, i) => {
        if (!comp.type || !ALLOWED_COMPONENTS_LIST.includes(comp.type)) {
          errors.push(`Component[${i}]: "${comp.type}" is not an allowed component. Allowed: ${ALLOWED_COMPONENTS_LIST.join(', ')}`);
        }
        if (!comp.id) {
          errors.push(`Component[${i}]: missing required "id" field`);
        }
      });
    }
  }

  // Validate changes array (modification plan)
  if (plan.changes) {
    if (!Array.isArray(plan.changes)) {
      errors.push('changes must be an array');
    } else {
      plan.changes.forEach((change, i) => {
        if (!VALID_CHANGE_TYPES.includes(change.type)) {
          errors.push(`Change[${i}]: invalid type "${change.type}". Must be: ${VALID_CHANGE_TYPES.join(', ')}`);
        }
        if (change.type === 'add' && change.component) {
          if (!ALLOWED_COMPONENTS_LIST.includes(change.component.type)) {
            errors.push(`Change[${i}]: "${change.component.type}" is not an allowed component`);
          }
        }
      });
    }
  }

  if (!plan.layout) {
    errors.push('Plan must include a "layout" field');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate generated React code.
 * Rejects inline styles, unknown components, external imports, full app bootstrap.
 */
export function validateGeneratedCode(code) {
  const errors = [];

  if (typeof code !== 'string' || code.trim().length === 0) {
    return { valid: false, errors: ['Generated code is empty'] };
  }

  // Check for inline styles
  if (/style\s*=\s*\{\{/.test(code)) {
    errors.push('Inline styles (style={{}}) are not allowed');
  }

  // Check for ReactDOM / createRoot
  if (/ReactDOM|createRoot|render\(/.test(code)) {
    errors.push('Full app bootstrap code (ReactDOM, createRoot) is not allowed');
  }

  // Check for external imports (anything not from ./components/ui/)
  const importRegex = /import\s+.+\s+from\s+['"](.+?)['"]/g;
  let match;
  while ((match = importRegex.exec(code)) !== null) {
    const importPath = match[1];
    if (importPath === 'react' || importPath === 'React') continue;
    if (importPath.includes('components/ui/')) continue;
    if (importPath.startsWith('.')) continue; // allow relative
    errors.push(`External import not allowed: "${importPath}"`);
  }

  // Check for Tailwind-like class patterns
  if (/className\s*=\s*["'][^"']*(?:flex|grid|p-|m-|text-|bg-|w-|h-)\d/.test(code)) {
    errors.push('Tailwind-style utility classes detected — not allowed');
  }

  return { valid: errors.length === 0, errors };
}
