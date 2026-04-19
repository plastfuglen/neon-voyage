import { FIELD_TYPES, getFieldCoordinates } from "../constants.js";

export default function GameBoard({ board, players, currentPlayer }) {
  const boardSize = 440;

  return (
    <div className="relative mx-auto" style={{ width: boardSize, height: boardSize, maxWidth: "100%" }}>
      <div className="absolute inset-0 rounded-3xl border border-cyan-500/20" style={{
        background: "radial-gradient(circle at center, rgba(0,240,255,0.05) 0%, transparent 70%)",
        boxShadow: "inset 0 0 60px rgba(0,240,255,0.1)",
      }} />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center">
          <div className="text-6xl mb-2 opacity-20" style={{ textShadow: "0 0 30px #00F0FF" }}>◆</div>
          <div className="text-xs tracking-[0.3em] text-cyan-400/40" style={{ fontFamily: "'Orbitron', sans-serif" }}>
            NEON VOYAGE
          </div>
        </div>
      </div>

      {board.map((fieldType, idx) => {
        const coords = getFieldCoordinates(idx, boardSize - 60);
        const field = FIELD_TYPES[fieldType];
        const playersHere = players.filter((p) => p.pos === idx);

        return (
          <div
            key={idx}
            className="absolute flex flex-col items-center justify-center rounded-lg transition-all"
            style={{
              left: coords.x,
              top: coords.y,
              width: 48,
              height: 48,
              background: `linear-gradient(135deg, ${field.color}30 0%, ${field.color}10 100%)`,
              border: `1px solid ${field.color}80`,
              boxShadow: `0 0 12px ${field.color}40, inset 0 0 8px ${field.color}20`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div className="text-xl leading-none" style={{ color: field.color, textShadow: `0 0 6px ${field.color}` }}>
              {field.icon}
            </div>
            <div className="text-[7px] tracking-wider mt-0.5 font-bold" style={{ color: field.color, opacity: 0.8 }}>
              {idx === 0 ? "START" : field.label.slice(0, 5)}
            </div>
            {playersHere.length > 0 && (
              <div className="absolute -bottom-2 flex gap-0.5">
                {playersHere.map((p) => (
                  <div
                    key={p.id}
                    className="w-3 h-3 rounded-full border border-white/50 transition-all"
                    style={{
                      background: p.color.hex,
                      boxShadow: p.color.glow,
                      transform: p.id === players[currentPlayer].id ? "scale(1.3)" : "scale(1)",
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
