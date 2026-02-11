import './CodeEditor.css';

export default function CodeEditor({ code, onChange }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
  };

  return (
    <div className="code-editor">
      <div className="code-editor__header">
        <span className="code-editor__title">Generated Code</span>
        <div className="code-editor__actions">
          {code && (
            <button className="code-editor__btn" onClick={handleCopy}>
              Copy
            </button>
          )}
        </div>
      </div>
      {code ? (
        <textarea
          className="code-editor__textarea"
          value={code}
          onChange={e => onChange(e.target.value)}
          spellCheck={false}
        />
      ) : (
        <div className="code-editor__empty">
          Generated React code will appear here.<br />
          Send a prompt to get started.
        </div>
      )}
    </div>
  );
}
