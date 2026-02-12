/**
 * VERSION HISTORY — MongoDB-backed version tracking with in-memory fallback.
 */
import mongoose from 'mongoose';

let Version = null;

// Try to load the Version model; if DB not connected, stay in-memory
function getModel() {
  if (Version) return Version;
  if (mongoose.connection.readyState === 1) {
    try {
      Version = mongoose.model('Version');
    } catch {
      // Model not registered yet
    }
  }
  return Version;
}

function isDBConnected() {
  return mongoose.connection.readyState === 1 && getModel() !== null;
}

// In-memory fallback
let memVersions = [];
let memIdCounter = 0;

/**
 * Add a new version to history.
 */
export async function addVersion({ code, plan, prompt, explanation }) {
  if (isDBConnected()) {
    const lastDoc = await getModel().findOne().sort({ versionId: -1 }).lean();
    const nextId = lastDoc ? lastDoc.versionId + 1 : 1;

    const doc = await getModel().create({
      versionId: nextId,
      code,
      plan,
      prompt,
      explanation,
      timestamp: new Date().toISOString(),
    });

    return {
      id: doc.versionId,
      code: doc.code,
      plan: doc.plan,
      prompt: doc.prompt,
      explanation: doc.explanation,
      timestamp: doc.timestamp,
    };
  }

  // In-memory fallback
  const version = {
    id: ++memIdCounter,
    code,
    plan,
    prompt,
    explanation,
    timestamp: new Date().toISOString(),
  };
  memVersions.push(version);
  return version;
}

/**
 * Get a specific version by ID.
 */
export async function getVersion(id) {
  if (isDBConnected()) {
    const doc = await getModel().findOne({ versionId: id }).lean();
    if (!doc) return null;
    return {
      id: doc.versionId,
      code: doc.code,
      plan: doc.plan,
      prompt: doc.prompt,
      explanation: doc.explanation,
      timestamp: doc.timestamp,
    };
  }

  return memVersions.find(v => v.id === id) || null;
}

/**
 * Get full version history (most recent first).
 */
export async function getHistory() {
  if (isDBConnected()) {
    const docs = await getModel().find().sort({ versionId: -1 }).lean();
    return docs.map(v => ({
      id: v.versionId,
      prompt: v.prompt,
      timestamp: v.timestamp,
      explanation: v.explanation,
    }));
  }

  return [...memVersions].reverse().map(v => ({
    id: v.id,
    prompt: v.prompt,
    timestamp: v.timestamp,
    explanation: v.explanation,
  }));
}

/**
 * Get the latest version (or null if none).
 */
export async function getLatestVersion() {
  if (isDBConnected()) {
    const doc = await getModel().findOne().sort({ versionId: -1 }).lean();
    if (!doc) return null;
    return {
      id: doc.versionId,
      code: doc.code,
      plan: doc.plan,
      prompt: doc.prompt,
      explanation: doc.explanation,
      timestamp: doc.timestamp,
    };
  }

  return memVersions.length > 0 ? memVersions[memVersions.length - 1] : null;
}

/**
 * Clear all history (for testing).
 */
export async function clearHistory() {
  if (isDBConnected()) {
    await getModel().deleteMany({});
    return;
  }
  memVersions = [];
  memIdCounter = 0;
}
