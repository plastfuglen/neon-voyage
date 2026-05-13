const TYPE_STYLES = {
  danger:  { border: 'border-[#ff3366]/40', bg: 'bg-[#ff3366]/8',  badge: 'bg-[#ff3366]/20 text-[#ff3366]', label: 'Kritisk' },
  warning: { border: 'border-[#ff9500]/40', bg: 'bg-[#ff9500]/8',  badge: 'bg-[#ff9500]/20 text-[#ff9500]', label: 'Advarsel' },
  info:    { border: 'border-[#00d4ff]/40', bg: 'bg-[#00d4ff]/8',  badge: 'bg-[#00d4ff]/20 text-[#00d4ff]', label: 'Info' },
  success: { border: 'border-[#00ff88]/40', bg: 'bg-[#00ff88]/8',  badge: 'bg-[#00ff88]/20 text-[#00ff88]', label: 'Positivt' },
};

export default function TipsPanel({ tips }) {
  if (!tips || !tips.length) return null;

  const ordered = [
    ...tips.filter(t => t.type === 'danger'),
    ...tips.filter(t => t.type === 'warning'),
    ...tips.filter(t => t.type === 'info'),
    ...tips.filter(t => t.type === 'success'),
  ];

  return (
    <div className="space-y-3">
      {ordered.map((tip, i) => {
        const s = TYPE_STYLES[tip.type] || TYPE_STYLES.info;
        return (
          <div
            key={i}
            className={`rounded-xl border ${s.border} ${s.bg} p-4`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl leading-none mt-0.5 shrink-0">{tip.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${s.badge}`}>
                    {s.label}
                  </span>
                  <h3 className="text-sm font-semibold text-white">{tip.title}</h3>
                </div>
                <p className="text-sm text-white/70 mb-2 leading-relaxed">{tip.text}</p>
                <div className="flex items-start gap-2">
                  <span className="text-[#00d4ff] text-xs shrink-0 mt-0.5">→</span>
                  <p className="text-xs text-[#00d4ff] leading-relaxed">{tip.action}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
