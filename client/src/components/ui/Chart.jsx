import './Chart.css';

const COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#ef4444', '#10b981', '#ec4899', '#8b5cf6', '#f97316'];

function BarChart({ data, height }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="ui-chart__container" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="ui-chart__bar-group">
          <div
            className="ui-chart__bar"
            style={{
              height: `${(d.value / max) * 100}%`,
              backgroundColor: COLORS[i % COLORS.length],
            }}
            title={`${d.label}: ${d.value}`}
          />
          <span className="ui-chart__bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function LineChart({ data, height }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const w = 100;
  const h = height || 200;
  const points = data.map((d, i) => ({
    x: data.length > 1 ? (i / (data.length - 1)) * w : w / 2,
    y: h - (d.value / max) * (h - 20) - 10,
  }));
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="ui-chart__line-container">
      <svg className="ui-chart__line-svg" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ height }}>
        <path className="ui-chart__line-path" d={pathD} />
        {points.map((p, i) => (
          <circle key={i} className="ui-chart__line-dot" cx={p.x} cy={p.y} r="3">
            <title>{`${data[i].label}: ${data[i].value}`}</title>
          </circle>
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {data.map((d, i) => (
          <span key={i} className="ui-chart__bar-label">{d.label}</span>
        ))}
      </div>
    </div>
  );
}

function PieChart({ data, height }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (height || 160) / 2 - 10;
  const cx = r + 10;
  const cy = r + 10;
  let cumAngle = 0;

  const slices = data.map((d, i) => {
    const angle = (d.value / total) * 360;
    const startAngle = cumAngle;
    cumAngle += angle;
    const endAngle = cumAngle;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    const largeArc = angle > 180 ? 1 : 0;

    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);

    const pathD = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

    return (
      <path key={i} d={pathD} fill={COLORS[i % COLORS.length]}>
        <title>{`${d.label}: ${d.value}`}</title>
      </path>
    );
  });

  const size = (r + 10) * 2;

  return (
    <div className="ui-chart__pie-container">
      <svg className="ui-chart__pie-svg" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices}
      </svg>
      <div className="ui-chart__pie-legend">
        {data.map((d, i) => (
          <div key={i} className="ui-chart__pie-legend-item">
            <span className="ui-chart__pie-legend-dot" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
            {d.label} ({d.value})
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Chart({ type = 'bar', data = [], title = '', height = 200 }) {
  return (
    <div className="ui-chart">
      {title && <div className="ui-chart__title">{title}</div>}
      {type === 'bar' && <BarChart data={data} height={height} />}
      {type === 'line' && <LineChart data={data} height={height} />}
      {type === 'pie' && <PieChart data={data} height={height} />}
    </div>
  );
}
