import { useState, useRef, useEffect, useCallback } from 'react';
import './ChatPanel.css';

export default function ChatPanel({ messages, loading, warnings, onSend }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const autoResize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSend(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-panel__header">
        <span className="chat-panel__logo">Ryze AI</span>
        <span className="chat-panel__badge">Deterministic UI</span>
      </div>

      <div className="chat-panel__messages">
        {messages.length === 0 && (
          <div className="chat-message assistant">
            Describe the UI you want to build. I'll plan it, generate the code, and explain my decisions. Try: "Create a dashboard with a navbar and stats cards"
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`chat-message ${msg.role}${msg.content.startsWith('Error:') ? ' error' : ''}`}
          >
            {msg.content}
          </div>
        ))}
        {loading && (
          <div className="chat-panel__loading">
            <div className="chat-panel__loading-dots">
              <span className="chat-panel__loading-dot" />
              <span className="chat-panel__loading-dot" />
              <span className="chat-panel__loading-dot" />
            </div>
            Running agent pipeline...
          </div>
        )}
        {warnings.length > 0 && (
          <div className="chat-panel__warnings">
            ⚠️ Validation warnings:
            <ul>
              {warnings.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-panel__input-area" onSubmit={handleSubmit}>
        <div className="chat-panel__input-wrapper">
          <textarea
            ref={textareaRef}
            className="chat-panel__input"
            placeholder="Describe your UI..."
            value={input}
            onChange={e => { setInput(e.target.value); autoResize(); }}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={loading}
          />
          <button className="chat-panel__send" type="submit" disabled={loading || !input.trim()}>
            {loading ? '···' : '↑'}
          </button>
        </div>
      </form>
    </div>
  );
}
