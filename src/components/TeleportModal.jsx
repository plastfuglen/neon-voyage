import { FIELD_TYPES } from "../constants.js";

export default function TeleportModal({ board, currentPos, onSelect, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md" style={{ background: "rgba(5,8,31,0.85)" }}>
      <div className="max-w-lg w-full rounded-3xl p-6 border" style={{
        background: "linear-gradient(135deg, #1a0b3d 0%, #0F1640 100%)",
        borderColor: "#B84EFF",
        boxShadow: "0 0 60px rgba(184,78,255,0.3)",
      }}>
        <h2 className="text-xl font-black mb-4 tracking-wider" style={{
          fontFamily: "'Orbitron', sans-serif",
          color: "#B84EFF",
        }}>
          ↯ VELG DESTINASJON
        </h2>
        <div className="grid grid-cols-8 gap-1 mb-4 max-h-64 overflow-y-auto">
          {board.map((type, i) => {
            const field = FIELD_TYPES[type];
            const isCurrent = i === currentPos;
            return (
              <button
                key={i}
                onClick={() => !isCurrent && onSelect(i)}
                disabled={isCurrent}
                className="aspect-square rounded flex items-center justify-center text-sm disabled:opacity-30 hover:scale-110 transition-transform"
                style={{
                  background: `${field.color}20`,
                  border: `1px solid ${field.color}60`,
                  color: field.color,
                }}
                title={field.label}
              >
                {field.icon}
              </button>
            );
          })}
        </div>
        <button
          onClick={onClose}
          className="w-full py-2 rounded-lg text-sm border border-white/20 hover:bg-white/5"
        >
          Avbryt
        </button>
      </div>
    </div>
  );
}
