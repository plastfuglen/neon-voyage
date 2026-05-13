import { DAY_NAMES } from '../analysis.js';

// --- Utility ---
function movingAverage(values, window = 5) {
  return values.map((_, i) => {
    const half = Math.floor(window / 2);
    const start = Math.max(0, i - half);
    const end = Math.min(values.length - 1, i + half);
    const slice = values.slice(start, end + 1);
    return slice.reduce((s, v) => s + v, 0) / slice.length;
  });
}

const RESULT_COLOR = { win: '#00ff88', loss: '#ff3366', draw: '#ffd700' };

// --- Line Chart (accuracy / rating trend) ---
export function LineChart({ data, yMin, yMax, color = '#00d4ff', label = '', showDots = true }) {
  if (!data || data.length < 2) return (
    <div className="flex items-center justify-center h-32 text-white/30 text-sm">
      Ikke nok data
    </div>
  );

  const W = 600, H = 180;
  const pad = { top: 16, right: 16, bottom: 28, left: 42 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  const values = data.map(d => d.value);
  const lo = yMin ?? Math.max(0, Math.min(...values) - 5);
  const hi = yMax ?? Math.min(100, Math.max(...values) + 5);

  const sx = (i) => (i / (data.length - 1)) * cw;
  const sy = (v) => ch - ((v - lo) / (hi - lo)) * ch;

  const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${sx(i)},${sy(d.value)}`).join(' ');

  const maValues = movingAverage(values, Math.min(7, Math.max(3, Math.floor(data.length / 4))));
  const maPath = maValues.map((v, i) => `${i === 0 ? 'M' : 'L'}${sx(i)},${sy(v)}`).join(' ');

  const gridLines = [lo, lo + (hi - lo) / 4, lo + (hi - lo) / 2, lo + (hi - lo) * 3 / 4, hi].map(v => Math.round(v));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="xMidYMid meet">
      <g transform={`translate(${pad.left},${pad.top})`}>
        {/* Grid */}
        {gridLines.map(v => (
          <g key={v}>
            <line x1={0} y1={sy(v)} x2={cw} y2={sy(v)} stroke="rgba(255,255,255,0.07)" strokeWidth={1} />
            <text x={-6} y={sy(v)} textAnchor="end" fill="rgba(255,255,255,0.4)" fontSize={10} dominantBaseline="middle">
              {v}{label}
            </text>
          </g>
        ))}
        {/* Area fill */}
        <path
          d={`${path} L${sx(data.length - 1)},${ch} L0,${ch} Z`}
          fill={color} fillOpacity={0.06}
        />
        {/* Moving average */}
        <path d={maPath} fill="none" stroke={color} strokeWidth={2.5} strokeOpacity={0.5} strokeLinecap="round" strokeLinejoin="round" />
        {/* Raw line */}
        <path d={path} fill="none" stroke={color} strokeWidth={1.2} strokeOpacity={0.35} strokeLinecap="round" strokeLinejoin="round" />
        {/* Dots */}
        {showDots && data.map((d, i) => (
          <circle key={i} cx={sx(i)} cy={sy(d.value)} r={3}
            fill={d.result ? RESULT_COLOR[d.result] : color}
            opacity={0.85}
          />
        ))}
        {/* X axis labels (first, middle, last) */}
        {[0, Math.floor(data.length / 2), data.length - 1].map(i => (
          data[i] ? (
            <text key={i} x={sx(i)} y={ch + 16} textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize={9}>
              {data[i].date?.slice(5)}
            </text>
          ) : null
        ))}
      </g>
    </svg>
  );
}

// --- Color Bar (win/draw/loss split) ---
export function WinBar({ wins, draws, losses }) {
  const total = wins + draws + losses;
  if (!total) return null;
  const wp = (wins / total) * 100;
  const dp = (draws / total) * 100;
  const lp = (losses / total) * 100;
  return (
    <div className="w-full h-3 rounded-full overflow-hidden flex">
      <div style={{ width: `${wp}%`, background: '#00ff88' }} title={`${wins} seire`} />
      <div style={{ width: `${dp}%`, background: '#ffd700' }} title={`${draws} remiser`} />
      <div style={{ width: `${lp}%`, background: '#ff3366' }} title={`${losses} tap`} />
    </div>
  );
}

// --- Time of day heatmap ---
export function TimeHeatmap({ data }) {
  if (!data || !data.length) return null;

  const maxTotal = Math.max(...data.map(h => h.total));

  const cells = Array.from({ length: 24 }, (_, h) => {
    const found = data.find(d => d.hour === h);
    return { hour: h, ...(found || { total: 0, winRate: null, avgAccuracy: null }) };
  });

  const getColor = (h) => {
    if (!h.total) return 'rgba(255,255,255,0.04)';
    if (h.winRate === null) return 'rgba(255,255,255,0.1)';
    const r = h.winRate;
    if (r >= 0.6) return 'rgba(0,255,136,0.7)';
    if (r >= 0.5) return 'rgba(0,255,136,0.35)';
    if (r >= 0.4) return 'rgba(255,215,0,0.35)';
    if (r >= 0.3) return 'rgba(255,124,0,0.45)';
    return 'rgba(255,51,102,0.5)';
  };

  return (
    <div>
      <div className="grid grid-cols-12 gap-1">
        {cells.map(h => (
          <div key={h.hour} className="group relative">
            <div
              className="h-8 rounded cursor-default transition-all duration-150 hover:scale-110"
              style={{
                background: getColor(h),
                border: '1px solid rgba(255,255,255,0.08)',
                opacity: h.total ? 0.4 + (h.total / maxTotal) * 0.6 : 0.3,
              }}
            />
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-10 hidden group-hover:block pointer-events-none">
              <div className="bg-[#1a1a2e] border border-white/20 rounded px-2 py-1 text-xs text-white whitespace-nowrap shadow-lg">
                <div className="font-bold text-[#00d4ff]">{h.hour}:00</div>
                {h.total ? (
                  <>
                    <div>{h.total} partier</div>
                    {h.winRate !== null && <div>{(h.winRate * 100).toFixed(0)}% vinnrate</div>}
                    {h.avgAccuracy !== null && <div>{h.avgAccuracy.toFixed(1)}% nøyaktighet</div>}
                  </>
                ) : <div className="text-white/40">Ingen partier</div>}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-12 gap-1 mt-1">
        {cells.map(h => (
          <div key={h.hour} className="text-center text-[9px] text-white/30">
            {h.hour}
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-3 mt-3 text-xs text-white/50 flex-wrap">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: 'rgba(0,255,136,0.7)' }} /> &gt;60% seier
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: 'rgba(255,215,0,0.35)' }} /> 40–50%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: 'rgba(255,51,102,0.5)' }} /> &lt;30%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: 'rgba(255,255,255,0.04)' }} /> Ingen data
        </span>
      </div>
    </div>
  );
}

// --- Day of week bars ---
export function DayOfWeekChart({ data }) {
  if (!data || !data.length) return null;
  const maxTotal = Math.max(...data.map(d => d.total));

  const all = Array.from({ length: 7 }, (_, i) => {
    const found = data.find(d => d.day === i);
    return found || { day: i, total: 0, wins: 0, losses: 0, draws: 0, winRate: null };
  });

  return (
    <div className="flex items-end gap-2 h-28">
      {all.map(d => {
        const h = d.total ? (d.total / maxTotal) * 88 : 4;
        const wr = d.winRate;
        const barColor = wr === null ? 'rgba(255,255,255,0.15)'
          : wr >= 0.55 ? '#00ff88'
          : wr >= 0.45 ? '#00d4ff'
          : wr >= 0.35 ? '#ffd700'
          : '#ff3366';
        return (
          <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
            <div className="text-[9px] text-white/40 font-mono">
              {d.total || ''}
            </div>
            <div
              className="w-full rounded-t transition-all duration-300"
              style={{ height: `${h}px`, background: barColor, opacity: d.total ? 0.75 : 0.2 }}
            />
            <div className="text-[10px] text-white/50">{DAY_NAMES[d.day]}</div>
          </div>
        );
      })}
    </div>
  );
}

// --- Mini sparkline ---
export function Sparkline({ values, color = '#00d4ff' }) {
  if (!values || values.length < 2) return null;
  const W = 80, H = 24;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const range = hi - lo || 1;
  const sx = (i) => (i / (values.length - 1)) * W;
  const sy = (v) => H - ((v - lo) / range) * H;
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${sx(i)},${sy(v)}`).join(' ');
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <path d={path} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// --- Progress comparison bars ---
export function CompareBar({ label, last10, prev10, formatValue, higherIsBetter = true }) {
  if (last10 === null || last10 === undefined) return null;
  const max = Math.max(last10, prev10 ?? 0, 1);
  const better = prev10 !== null ? (higherIsBetter ? last10 > prev10 : last10 < prev10) : null;
  const color = better === null ? '#00d4ff' : better ? '#00ff88' : '#ff3366';

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-white/60">
        <span>{label}</span>
        <span style={{ color }}>
          {formatValue(last10)}
          {prev10 !== null && prev10 !== undefined && (
            <span className="text-white/30 ml-1">
              (var {formatValue(prev10)})
            </span>
          )}
        </span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${(last10 / max) * 100}%`, background: color }}
        />
      </div>
      {prev10 !== null && prev10 !== undefined && (
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{ width: `${(prev10 / max) * 100}%`, background: 'rgba(255,255,255,0.2)' }}
          />
        </div>
      )}
    </div>
  );
}
