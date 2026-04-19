export default function MessageLog({ messages }) {
  return (
    <div className="backdrop-blur-sm rounded-2xl p-5 border border-cyan-500/20" style={{
      background: "rgba(15, 22, 64, 0.6)",
    }}>
      <div className="text-xs tracking-widest text-cyan-300/70 mb-3" style={{ fontFamily: "'Orbitron', sans-serif" }}>
        LOGG
      </div>
      <div className="space-y-1.5 max-h-72 overflow-y-auto pr-2 text-xs">
        {messages.map((m, i) => (
          <div key={m.time} className="text-white/70 pb-1.5 border-b border-white/5" style={{ opacity: 1 - i * 0.04 }}>
            {m.text}
          </div>
        ))}
        {messages.length === 0 && <div className="text-white/30 italic">Ingen hendelser enda...</div>}
      </div>
    </div>
  );
}
