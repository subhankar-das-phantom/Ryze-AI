# Ryze AI — Deterministic UI Generator

An AI-powered, multi-agent system that converts natural-language UI intent into deterministic React code with live preview. Built with a Planner → Generator → Explainer pipeline architecture.

## ✨ Key Features

- **Deterministic Output** — Fixed component library; AI selects, composes, and configures, but never creates new components.
- **Schema-Driven Preview** — Preview rendering is driven by the planner's JSON schema, not by evaluating AI-generated code. This guarantees safety and determinism.
- **Multi-Agent Pipeline** — Three explicit agent steps: Planner (intent → JSON), Generator (JSON → code), Explainer (decisions → English).
- **Incremental Edits** — Modifications output only deltas; unchanged components are preserved.
- **Version History & Rollback** — Every generation is versioned; rollback to any previous state with one click.
- **Validation & Safety** — Component whitelist enforcement, prompt injection protection, code validation.

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────────────────────────────────┐
│  User Chat  │────▸│  Express Backend (port 3001)             │
│  (React)    │     │                                         │
│             │◂────│  POST /api/generate                     │
└─────────────┘     │  ┌─────────┐ ┌───────────┐ ┌─────────┐ │
                    │  │ Planner │→│ Generator │→│Explainer│ │
                    │  │ Agent   │ │ Agent     │ │ Agent   │ │
                    │  └─────────┘ └───────────┘ └─────────┘ │
                    │         ↓                               │
                    │  ┌──────────────┐  ┌──────────────────┐ │
                    │  │  Validation  │  │ Version History  │ │
                    │  └──────────────┘  └──────────────────┘ │
                    └─────────────────────────────────────────┘
```

## 🧩 Component Library (Fixed & Locked)

| Component | Props | Description |
|-----------|-------|-------------|
| `Navbar` | title, links[], sticky | Top navigation bar |
| `Sidebar` | items[], collapsed, activeItem | Vertical nav sidebar |
| `Card` | title, children, footer, variant | Content container |
| `Button` | label, variant, size, onClick, disabled | Clickable button |
| `Input` | label, placeholder, type, value, onChange, error | Text input field |
| `Table` | columns[], rows[], striped | Data table |
| `Modal` | title, isOpen, onClose, children | Overlay dialog |
| `Chart` | type, data[], title, height | Bar/line/pie chart |

**The AI may ONLY**: select components, compose layouts, set props, provide content.  
**PROHIBITED**: Inline styles, AI-generated CSS, Tailwind, external libraries, new components.

## 🤖 Agent Design & Prompt Templates

All prompts are in `server/src/agents/prompts.js` — a single file for full visibility.

### Planner Agent
- **Input**: User intent + current UI state (if modifying)
- **Output**: Strict JSON — `{ layout, components[] }` or `{ layout, changes[] }`
- **Changes** must use explicit types: `add`, `remove`, `modify`
- Generator is forbidden from touching components not in `changes[]`

### Generator Agent
- **Input**: Planner JSON + previous code (if modifying)
- **Output**: A single React component (`export default function GeneratedUI()`)
- No `ReactDOM`, no full app bootstrap, no external imports

### Explainer Agent
- **Input**: Planner output
- **Output**: Plain English explanation of what was built/changed and why

## 🛡️ Determinism Strategy

1. **Component registry** (`client/src/components/ui/registry.js`) is the single source of truth
2. **Planner validates** against the component whitelist before generation
3. **Generator validates** output for inline styles, external imports, unknown components
4. **LivePreview is schema-driven** — renders from `plannerOutput.components[]` using the registry, never eval's AI code
5. **Prompt templates enforce** constraints at the AI instruction level

## 🔐 Safety & Validation

- **Prompt sanitization**: Strips injection keywords (`ignore`, `override`, `system prompt`, `developer instruction`, etc.)
- **Planner validation**: Only whitelisted component names and valid change types (`add`/`remove`/`modify`)
- **Code validation**: Rejects inline styles, `ReactDOM`, external imports, Tailwind utility classes
- **Props filtering**: LivePreview only passes allowed props to components

## 🚀 Setup & Running

### Prerequisites
- Node.js 18+
- An LLM API key (Google Gemini recommended; app works in demo mode without one)

### Quick Start

```bash
# Install all dependencies
cd client && npm install && cd ../server && npm install && cd ..

# Start both servers (from root)
# Terminal 1 — Backend
cd server && node src/index.js

# Terminal 2 — Frontend
cd client && npm run dev
```

### Configuration

Create `server/.env`:
```
LLM_API_KEY=your-gemini-api-key
LLM_PROVIDER=gemini          # or 'openai'
LLM_MODEL=gemini-2.0-flash   # or 'gpt-4o-mini'
PORT=3001
```

If no API key is set, the app runs in **demo mode** with realistic mock responses.

## 📁 Project Structure

```
├── client/                    # React + Vite frontend
│   └── src/
│       ├── components/
│       │   ├── ui/            # Fixed component library (8 components)
│       │   │   ├── registry.js # Component whitelist & registry
│       │   │   ├── Navbar.jsx + .css
│       │   │   ├── Sidebar.jsx + .css
│       │   │   ├── Card.jsx + .css
│       │   │   ├── Button.jsx + .css
│       │   │   ├── Input.jsx + .css
│       │   │   ├── Table.jsx + .css
│       │   │   ├── Modal.jsx + .css
│       │   │   └── Chart.jsx + .css
│       │   ├── ChatPanel.jsx      # User intent input & chat
│       │   ├── CodeEditor.jsx     # Generated code display
│       │   ├── LivePreview.jsx    # Schema-driven renderer
│       │   └── VersionHistory.jsx # Rollback UI
│       ├── hooks/
│       │   └── useGenerator.js    # API client & state
│       └── App.jsx                # Main layout
├── server/                    # Node.js + Express backend
│   └── src/
│       ├── agents/
│       │   ├── prompts.js     # All prompt templates
│       │   ├── planner.js     # Intent → JSON plan
│       │   ├── generator.js   # Plan → React code
│       │   └── explainer.js   # Decisions → English
│       ├── routes/
│       │   └── generate.js    # API orchestration
│       ├── validation.js      # Safety & whitelist
│       ├── versionHistory.js  # In-memory versioning
│       ├── llm.js             # LLM API client
│       └── index.js           # Server entry
└── README.md
```

## ⚠️ Known Limitations

- **In-memory storage**: Version history is lost on server restart (no database persistence)
- **Single-user**: No authentication or multi-tenancy
- **Mock mode**: Demo mode returns a fixed dashboard response regardless of prompt
- **No code editing sync**: Editing code in the editor doesn't update the schema-driven preview (code is display-only)
- **Limited layout types**: Currently supports single-column, two-column, sidebar-layout, and dashboard

## 🔮 Improvements With More Time

- **Persistent storage** with SQLite or PostgreSQL for version history
- **Streaming responses** for real-time generation feedback
- **Code ↔ Preview sync** — parse edited code back to schema for live preview updates
- **Component composition** — allow nesting components (Card inside Modal, etc.)
- **Custom themes** — preset color/typography themes without breaking determinism
- **Export** — download generated project as a standalone React app
- **Collaborative editing** — multiple users working on the same UI
- **A/B comparison view** — side-by-side diff of versions
