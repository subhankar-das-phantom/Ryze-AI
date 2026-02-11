import dotenv from 'dotenv';
dotenv.config();

/**
 * LLM Client — wraps API calls to Google Gemini or OpenAI-compatible APIs.
 * Configured via environment variables: LLM_API_KEY, LLM_PROVIDER, LLM_MODEL
 */

const API_KEY = process.env.LLM_API_KEY || '';
const PROVIDER = process.env.LLM_PROVIDER || 'gemini'; // 'gemini' or 'openai'
const MODEL = process.env.LLM_MODEL || 'gemini-2.0-flash';

/**
 * Call the LLM with a system prompt and user prompt.
 * @param {string} systemPrompt - System instructions
 * @param {string} userPrompt - User message
 * @param {object} options - { temperature, maxTokens, jsonMode }
 * @returns {Promise<string>} - Raw text response
 */
export async function callLLM(systemPrompt, userPrompt, options = {}) {
  const { temperature = 0.2, maxTokens = 4096, jsonMode = false } = options;

  if (!API_KEY || API_KEY === 'your-api-key-here') {
    return getMockResponse(systemPrompt, userPrompt, jsonMode);
  }

  if (PROVIDER === 'gemini') {
    return callGemini(systemPrompt, userPrompt, { temperature, maxTokens, jsonMode });
  }

  return callOpenAI(systemPrompt, userPrompt, { temperature, maxTokens, jsonMode });
}

// ── Gemini API ──

async function callGemini(systemPrompt, userPrompt, { temperature, maxTokens, jsonMode }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

  const body = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: [{ parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${err}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return text.trim();
}

// ── OpenAI-compatible API ──

async function callOpenAI(systemPrompt, userPrompt, { temperature, maxTokens, jsonMode }) {
  const baseUrl = process.env.LLM_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.LLM_MODEL || 'gpt-4o-mini';

  const body = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature,
    max_tokens: maxTokens,
    ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
  };

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${err}`);
  }

  const data = await res.json();
  return (data.choices?.[0]?.message?.content || '').trim();
}

// ── Mock responses for demo mode (no API key) ──

function getMockResponse(systemPrompt, _userPrompt, jsonMode) {
  // Detect which agent is calling based on system prompt content
  if (systemPrompt.includes('UI Planner Agent')) {
    return JSON.stringify({
      layout: 'dashboard',
      components: [
        {
          id: 'navbar-1',
          type: 'Navbar',
          props: { title: 'Dashboard', links: [{ label: 'Home', href: '#' }, { label: 'Reports', href: '#' }, { label: 'Settings', href: '#' }], sticky: true },
          slot: 'header',
        },
        {
          id: 'sidebar-1',
          type: 'Sidebar',
          props: { items: [{ label: 'Overview', id: 'overview' }, { label: 'Analytics', id: 'analytics' }, { label: 'Users', id: 'users' }], activeItem: 'overview' },
          slot: 'sidebar',
        },
        {
          id: 'card-1',
          type: 'Card',
          props: { title: 'Total Users', children: '12,459', footer: '+12% from last month', variant: 'elevated' },
          slot: 'main',
        },
        {
          id: 'card-2',
          type: 'Card',
          props: { title: 'Revenue', children: '$48,290', footer: '+8% from last month', variant: 'elevated' },
          slot: 'main',
        },
        {
          id: 'chart-1',
          type: 'Chart',
          props: { type: 'bar', title: 'Monthly Revenue', data: [{ label: 'Jan', value: 30 }, { label: 'Feb', value: 45 }, { label: 'Mar', value: 38 }, { label: 'Apr', value: 52 }, { label: 'May', value: 48 }, { label: 'Jun', value: 61 }], height: 200 },
          slot: 'main',
        },
        {
          id: 'table-1',
          type: 'Table',
          props: {
            columns: [{ label: 'Name', key: 'name' }, { label: 'Email', key: 'email' }, { label: 'Status', key: 'status' }],
            rows: [
              { name: 'Alice Johnson', email: 'alice@example.com', status: 'Active' },
              { name: 'Bob Smith', email: 'bob@example.com', status: 'Pending' },
              { name: 'Carol White', email: 'carol@example.com', status: 'Active' },
            ],
            striped: true,
          },
          slot: 'main',
        },
      ],
    });
  }

  if (systemPrompt.includes('UI Code Generator Agent')) {
    return `import React from 'react';
import Navbar from './components/ui/Navbar';
import Sidebar from './components/ui/Sidebar';
import Card from './components/ui/Card';
import Chart from './components/ui/Chart';
import Table from './components/ui/Table';

export default function GeneratedUI() {
  return (
    <div className="generated-layout">
      <Navbar
        title="Dashboard"
        links={[
          { label: 'Home', href: '#' },
          { label: 'Reports', href: '#' },
          { label: 'Settings', href: '#' }
        ]}
        sticky={true}
      />
      <div className="generated-body">
        <Sidebar
          items={[
            { label: 'Overview', id: 'overview' },
            { label: 'Analytics', id: 'analytics' },
            { label: 'Users', id: 'users' }
          ]}
          activeItem="overview"
        />
        <main className="generated-main">
          <div className="generated-grid">
            <Card title="Total Users" footer="+12% from last month" variant="elevated">
              12,459
            </Card>
            <Card title="Revenue" footer="+8% from last month" variant="elevated">
              $48,290
            </Card>
          </div>
          <Chart
            type="bar"
            title="Monthly Revenue"
            data={[
              { label: 'Jan', value: 30 },
              { label: 'Feb', value: 45 },
              { label: 'Mar', value: 38 },
              { label: 'Apr', value: 52 },
              { label: 'May', value: 48 },
              { label: 'Jun', value: 61 }
            ]}
            height={200}
          />
          <Table
            columns={[
              { label: 'Name', key: 'name' },
              { label: 'Email', key: 'email' },
              { label: 'Status', key: 'status' }
            ]}
            rows={[
              { name: 'Alice Johnson', email: 'alice@example.com', status: 'Active' },
              { name: 'Bob Smith', email: 'bob@example.com', status: 'Pending' },
              { name: 'Carol White', email: 'carol@example.com', status: 'Active' }
            ]}
            striped={true}
          />
        </main>
      </div>
    </div>
  );
}`;
  }

  if (systemPrompt.includes('UI Explainer Agent')) {
    return 'I created a dashboard layout with a sticky navigation bar at the top for easy access to different sections. A sidebar on the left provides quick navigation between Overview, Analytics, and Users. Two elevated cards display key metrics (Total Users and Revenue) with trend indicators. A bar chart visualizes monthly revenue data, and a striped table shows recent user information for quick scanning.';
  }

  return 'Mock response — configure LLM_API_KEY in .env to use a real AI model.';
}
