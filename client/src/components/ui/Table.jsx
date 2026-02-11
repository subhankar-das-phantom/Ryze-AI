import './Table.css';

export default function Table({ columns = [], rows = [], striped = false }) {
  return (
    <div className="ui-table-wrapper">
      <table className={`ui-table${striped ? ' striped' : ''}`}>
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i}>{typeof col === 'string' ? col : col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri}>
              {columns.map((col, ci) => {
                const key = typeof col === 'string' ? col : col.key;
                return <td key={ci}>{row[key] ?? row[ci] ?? ''}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
