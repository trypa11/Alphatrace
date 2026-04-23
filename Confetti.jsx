/* Confetti burst — React component for reward celebrations */
function Confetti({ active = true, count = 80 }) {
  const pieces = React.useMemo(() => {
    const colors = ['#FF8A5B', '#58B4D1', '#FFC947', '#F4ABC4', '#7FC29B', '#B8B5FF'];
    return Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      duration: 2.2 + Math.random() * 1.8,
      color: colors[i % colors.length],
      rotate: Math.random() * 360,
      size: 8 + Math.random() * 12,
      shape: Math.random() > 0.6 ? 'circle' : 'rect',
    }));
  }, [count]);

  if (!active) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <div
          key={i}
          className="piece"
          style={{
            left: p.left + 'vw',
            background: p.color,
            width: p.size,
            height: p.size * (p.shape === 'circle' ? 1 : 1.4),
            borderRadius: p.shape === 'circle' ? '50%' : '3px',
            animationDelay: p.delay + 's',
            animationDuration: p.duration + 's',
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

window.Confetti = Confetti;
