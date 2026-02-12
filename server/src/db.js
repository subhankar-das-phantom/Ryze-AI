import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the MONGO_URI env variable.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.warn('  ⚠️  No MONGO_URI — version history will not persist');
    return false;
  }

  try {
    await mongoose.connect(uri, { dbName: 'ryze_ai' });
    console.log('  ✅ Connected to MongoDB');
    return true;
  } catch (err) {
    console.error('  ❌ MongoDB connection failed:', err.message);
    return false;
  }
}
