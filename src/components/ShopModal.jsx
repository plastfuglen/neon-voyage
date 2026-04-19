import { BONUSES } from "../constants.js";

export default function ShopModal({ player, onBuy, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md" style={{ background: "rgba(5,8,31,0.85)" }}>
      <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-3xl p-6 border" style={{
        background: "linear-gradient(135deg, #1a0b3d 0%, #0F1640 100%)",
        borderColor: "#FF2E9A",
        boxShadow: "0 0 60px rgba(255,46,154,0.3)",
      }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-black tracking-wider" style={{
              fontFamily: "'Orbitron', sans-serif",
              color: "#FF2E9A",
              textShadow: "0 0 20px rgba(255,46,154,0.6)",
            }}>
              ★ BUTIKK
            </h2>
            <div className="text-xs text-white/60 mt-1">Kjøp bonuser for å styrke din reise</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/60">BALANSE</div>
            <div className="text-xl font-bold" style={{ color: "#FFD447", fontFamily: "'IBM Plex Mono', monospace" }}>
              {player.money}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {Object.entries(BONUSES).map(([key, bonus]) => {
            const canAfford = player.money >= bonus.cost;
            return (
              <button
                key={key}
                onClick={() => onBuy(key)}
                disabled={!canAfford}
                className="text-left p-4 rounded-xl border transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02]"
                style={{
                  background: `${bonus.color}10`,
                  borderColor: `${bonus.color}60`,
                  boxShadow: canAfford ? `0 0 20px ${bonus.color}20` : "none",
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="text-3xl" style={{ color: bonus.color, textShadow: `0 0 10px ${bonus.color}` }}>
                    {bonus.icon}
                  </div>
                  <div className="font-bold text-sm" style={{ color: "#FFD447", fontFamily: "'IBM Plex Mono', monospace" }}>
                    {bonus.cost}
                  </div>
                </div>
                <div className="font-bold text-sm mb-1" style={{ color: bonus.color }}>{bonus.name}</div>
                <div className="text-xs text-white/60">{bonus.desc}</div>
              </button>
            );
          })}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-lg font-bold tracking-wider transition-all hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, #FF2E9A 0%, #B8207A 100%)",
            fontFamily: "'Orbitron', sans-serif",
          }}
        >
          FORLAT BUTIKK
        </button>
      </div>
    </div>
  );
}
