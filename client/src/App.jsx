import { useState } from 'react';
import ChatPanel from './components/ChatPanel';
import CodeEditor from './components/CodeEditor';
import LivePreview from './components/LivePreview';
import VersionHistory from './components/VersionHistory';
import useGenerator from './hooks/useGenerator';
import './index.css';

export default function App() {
  const {
    code,
    setCode,
    plan,
    loading,
    messages,
    warnings,
    history,
    currentVersionId,
    generate,
    rollbackTo,
  } = useGenerator();

  const [activeTab, setActiveTab] = useState('preview');

  return (
    <div className="app">
      {/* LEFT PANEL — Chat + Version History */}
      <div className="app__left">
        <ChatPanel
          messages={messages}
          loading={loading}
          warnings={warnings}
          onSend={generate}
        />
        <VersionHistory
          history={history}
          currentVersionId={currentVersionId}
          onRollback={rollbackTo}
        />
      </div>

      {/* RIGHT PANEL — Code + Preview */}
      <div className="app__right">
        <div className="app__right-tabs">
          <button
            className={`app__right-tab${activeTab === 'preview' ? ' active' : ''}`}
            onClick={() => setActiveTab('preview')}
          >
            Preview
          </button>
          <button
            className={`app__right-tab${activeTab === 'code' ? ' active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            Code
          </button>
        </div>
        <div className="app__right-panels">
          <div className={`app__panel${activeTab === 'preview' ? ' active' : ''}`}>
            <LivePreview plan={plan} />
          </div>
          <div className={`app__panel${activeTab === 'code' ? ' active' : ''}`}>
            <CodeEditor code={code} onChange={setCode} />
          </div>
        </div>
      </div>
    </div>
  );
}
