export default function Tag({ children, color }) {
  return (
    <span className="text-xs px-2 py-1 rounded border" style={{
      background: `${color}15`,
      borderColor: `${color}50`,
      color,
    }}>
      {children}
    </span>
  );
}
