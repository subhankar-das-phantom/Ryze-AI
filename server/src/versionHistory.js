/**
 * VERSION HISTORY — In-memory version tracking with rollback support.
 */

let versions = [];
let idCounter = 0;

/**
 * Add a new version to history.
 */
export function addVersion({ code, plan, prompt, explanation }) {
  const version = {
    id: ++idCounter,
    code,
    plan,
    prompt,
    explanation,
    timestamp: new Date().toISOString(),
  };
  versions.push(version);
  return version;
}

/**
 * Get a specific version by ID.
 */
export function getVersion(id) {
  return versions.find(v => v.id === id) || null;
}

/**
 * Get full version history (most recent first).
 */
export function getHistory() {
  return [...versions].reverse().map(v => ({
    id: v.id,
    prompt: v.prompt,
    timestamp: v.timestamp,
    explanation: v.explanation,
  }));
}

/**
 * Rollback to a specific version.
 * Returns the version data.
 */
export function rollback(id) {
  const version = getVersion(id);
  if (!version) return null;
  return version;
}

/**
 * Get the latest version (or null if none).
 */
export function getLatestVersion() {
  return versions.length > 0 ? versions[versions.length - 1] : null;
}

/**
 * Clear all history (for testing).
 */
export function clearHistory() {
  versions = [];
  idCounter = 0;
}
