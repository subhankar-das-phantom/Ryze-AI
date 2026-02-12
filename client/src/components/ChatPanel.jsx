import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import './ChatPanel.css';

/**
 * Lightweight markdown renderer for chat messages.
 * Handles: **bold**, *italic*, `code`, and newlines.
 */
function renderMarkdown(text) {
  if (!text) return text;

  // Split into paragraphs by double newline
  const paragraphs = text.split(/\n{2,}/);

  return paragraphs.map((para, pi) => {
    // Process inline markdown
    const parts = [];
    const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)|(\n)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(para)) !== null) {
      // Push text before the match
      if (match.index > lastIndex) {
        parts.push(para.slice(lastIndex, match.index));
      }

      if (match[2]) {
        // **bold**
        parts.push(<strong key={`${pi}-${match.index}`}>{match[2]}</strong>);
      } else if (match[3]) {
        // *italic*
        parts.push(<em key={`${pi}-${match.index}`}>{match[3]}</em>);
      } else if (match[4]) {
        // `code`
        parts.push(<code key={`${pi}-${match.index}`} className="chat-inline-code">{match[4]}</code>);
      } else if (match[5]) {
        // newline
        parts.push(<br key={`${pi}-${match.index}`} />);
      }

      lastIndex = match.index + match[0].length;
    }

    // Push remaining text
    if (lastIndex < para.length) {
      parts.push(para.slice(lastIndex));
    }

    return <p key={pi} className="chat-paragraph">{parts}</p>;
  });
}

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
            {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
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
