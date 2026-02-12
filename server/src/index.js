import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDB } from './db.js';
import './models/Version.js'; // Register Mongoose model
import generateRouter from './routes/generate.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Routes
app.use('/api', generateRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Connect to DB and start server
async function start() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`\n  🚀 Ryze AI Server running on http://localhost:${PORT}`);
    console.log(`  📡 API endpoint: http://localhost:${PORT}/api/generate`);
    console.log(`  🔑 LLM Provider: ${process.env.LLM_PROVIDER || 'gemini'}`);
    console.log(`  ${process.env.LLM_API_KEY && process.env.LLM_API_KEY !== 'your-api-key-here' ? '✅ API key configured' : '⚠️  No API key — running in demo mode'}\n`);
  });
}

start();
