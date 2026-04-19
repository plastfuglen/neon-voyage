export default function Dice({ value, rolling, dim }) {
  const dots = {
    1: [[1, 1]],
    2: [[0, 0], [2, 2]],
    3: [[0, 0], [1, 1], [2, 2]],
    4: [[0, 0], [0, 2], [2, 0], [2, 2]],
    5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
    6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
  };
  const showDots = !rolling && value >= 1 && value <= 6;

  return (
    <div
      className={`relative w-14 h-14 rounded-xl ${rolling ? "animate-spin" : ""} transition-all`}
      style={{
        background: "linear-gradient(135deg, rgba(0,240,255,0.2) 0%, rgba(0,240,255,0.05) 100%)",
        border: `2px solid ${dim ? "#ffffff20" : "#00F0FF"}`,
        boxShadow: dim ? "none" : "0 0 20px rgba(0,240,255,0.4), inset 0 0 10px rgba(0,240,255,0.1)",
      }}
    >
      {rolling && (
        <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold" style={{ color: "#00F0FF", fontFamily: "'IBM Plex Mono', monospace" }}>
          {value}
        </div>
      )}
      {showDots && (
        <div className="absolute inset-2 grid grid-cols-3 grid-rows-3 gap-1">
          {dots[value].map(([r, c], i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full"
              style={{
                gridRow: r + 1,
                gridColumn: c + 1,
                background: "#00F0FF",
                boxShadow: "0 0 6px #00F0FF",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
