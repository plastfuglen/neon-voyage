import { BOARD_SIZE } from "../constants.js";

export default function PlayersPanel({ players, currentPlayer, leader }) {
  return (
    <div className="backdrop-blur-sm rounded-2xl p-5 border border-cyan-500/20" style={{
      background: "rgba(15, 22, 64, 0.6)",
    }}>
      <div className="text-xs tracking-widest text-cyan-300/70 mb-3" style={{ fontFamily: "'Orbitron', sans-serif" }}>
        SPILLERE
      </div>
      <div className="space-y-2">
        {players.map((p) => {
          const isActive = p.id === currentPlayer;
          const isLeader = p.id === leader.id;
          const distance = p.laps * BOARD_SIZE + p.pos;
          return (
            <div
              key={p.id}
              className="p-3 rounded-lg transition-all"
              style={{
                background: isActive ? `${p.color.hex}15` : "rgba(255,255,255,0.03)",
                border: `1px solid ${isActive ? p.color.hex : "#ffffff15"}`,
                boxShadow: isActive ? p.color.glow : "none",
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color.hex, boxShadow: p.color.glow }} />
                  <span className="font-bold text-sm" style={{ color: p.color.hex }}>{p.name}</span>
                  {isLeader && <span className="text-[10px] tracking-wider text-yellow-400">◆ LEDER</span>}
                  {p.inPrison > 0 && <span className="text-[10px] text-orange-400">🔒</span>}
                </div>
                <span className="font-bold text-xs" style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  color: "#FFD447",
                }}>
                  {p.money}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-white/60">
                <span>Felt {p.pos}</span>
                <span>•</span>
                <span>{p.laps} runder</span>
                <span>•</span>
                <span>Avstand: {distance}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
