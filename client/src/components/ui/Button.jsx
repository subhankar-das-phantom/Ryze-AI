import './Button.css';

export default function Button({ label = 'Button', variant = 'primary', size = 'md', onClick, disabled = false }) {
  return (
    <button
      className={`ui-button ${variant} ${size}`}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}
