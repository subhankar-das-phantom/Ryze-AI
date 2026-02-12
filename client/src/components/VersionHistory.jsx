import { useState } from 'react';
import './VersionHistory.css';

export default function VersionHistory({ history, currentVersionId, onRollback }) {
  const [isOpen, setIsOpen] = useState(true);

  const formatTime = (timestamp) => {
    const d = new Date(timestamp);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const truncatePrompt = (prompt, maxLen = 40) => {
    if (!prompt) return '';
    // Strip rollback prefix for display
    const cleaned = prompt.replace(/^\[Rollback to v\d+\]\s*/, '');
    return cleaned.length > maxLen ? cleaned.slice(0, maxLen) + '...' : cleaned;
  };

  return (
    <div className="version-history">
      <div className="version-history__header" onClick={() => setIsOpen(!isOpen)}>
        <span className="version-history__title">
          Version History ({history.length})
        </span>
        <span className={`version-history__toggle${isOpen ? ' open' : ''}`}>▾</span>
      </div>
      {isOpen && (
        history.length === 0 ? (
          <div className="version-history__empty">No versions yet</div>
        ) : (
          <div className="version-history__list">
            {history.map(v => (
              <div
                key={v.id}
                className={`version-history__item${v.id === currentVersionId ? ' active' : ''}`}
                title={v.prompt}
              >
                <span className="version-history__item-id">v{v.id}</span>
                <span className="version-history__item-prompt">{truncatePrompt(v.prompt)}</span>
                <span className="version-history__item-time">{formatTime(v.timestamp)}</span>
                {v.id !== currentVersionId ? (
                  <button
                    className="version-history__restore-btn"
                    onClick={(e) => { e.stopPropagation(); onRollback(v.id); }}
                  >
                    Restore
                  </button>
                ) : (
                  <span className="version-history__current-badge">✓</span>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
