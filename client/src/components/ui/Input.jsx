import './Input.css';

export default function Input({ label = '', placeholder = '', type = 'text', value = '', onChange, error = '' }) {
  return (
    <div className="ui-input-wrapper">
      {label && <label className="ui-input-label">{label}</label>}
      <input
        className={`ui-input${error ? ' error' : ''}`}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        readOnly={!onChange}
      />
      {error && <span className="ui-input-error">{error}</span>}
    </div>
  );
}
