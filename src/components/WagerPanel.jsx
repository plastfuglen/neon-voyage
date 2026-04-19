import { WAGER_MODES } from "../constants.js";

export default function WagerPanel({ wager, setWager, wagerMode, setWagerMode, playerMoney }) {
  return (
    <div className="mb-3 p-3 rounded-lg border border-yellow-500/20" style={{ background: "rgba(255,212,71,0.04)" }}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs tracking-widest text-yellow-300/80" style={{ fontFamily: "'Orbitron', sans-serif" }}>
          ⚡ SATSING (valgfritt)
        </div>
        <div className="flex items-center gap-1 text-xs">
          <span className="text-white/60 mr-1">Innsats:</span>
          <button
            onClick={() => {
              const next = Math.max(0, wager - 50);
              setWager(next);
              if (next === 0) setWagerMode(null);
            }}
            className="w-6 h-6 rounded bg-white/10 hover:bg-white/20"
          >−</button>
          <span className="font-bold w-14 text-center" style={{
            fontFamily: "'IBM Plex Mono', monospace",
            color: "#FFD447",
          }}>{wager}</span>
          <button
            onClick={() => setWager(Math.min(playerMoney, wager + 50))}
            className="w-6 h-6 rounded bg-white/10 hover:bg-white/20"
          >+</button>
        </div>
      </div>

      {wager > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(WAGER_MODES).map(([key, mode]) => {
            const profit = Math.floor(wager * mode.multiplier) - wager;
            const isSelected = wagerMode === key;
            return (
              <button
                key={key}
                onClick={() => setWagerMode(key)}
                className="p-2 rounded-lg border text-left transition-all hover:scale-[1.02]"
                style={{
                  background: isSelected ? `${mode.color}25` : `${mode.color}08`,
                  borderColor: isSelected ? mode.color : `${mode.color}40`,
                  boxShadow: isSelected ? `0 0 15px ${mode.color}40` : "none",
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs" style={{ color: mode.color, fontFamily: "'Orbitron', sans-serif" }}>
                    {mode.label.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-white/50">{mode.chance}</span>
                </div>
                <div className="text-[10px] text-white/60 mb-1">{mode.desc}</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-[10px] text-white/50">Gevinst:</span>
                  <span className="font-bold text-sm" style={{ color: "#FFD447", fontFamily: "'IBM Plex Mono', monospace" }}>
                    +{profit}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="text-[11px] text-white/50 text-center py-1">
          Øk innsats for å satse. Velg risikonivå: høyere risiko = større gevinst.
        </div>
      )}

      {wager > 0 && !wagerMode && (
        <div className="text-[11px] text-pink-300/80 text-center mt-2">
          Velg et risikonivå før du kaster →
        </div>
      )}
    </div>
  );
}
