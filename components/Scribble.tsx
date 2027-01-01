/** Crayon shading that stretches to fill its parent. */
export default function Scribble({ color, turns = 9 }: { color: string; turns?: number }) {
  const points = Array.from({ length: turns * 2 + 1 }, (_, i) => {
    const wonk = ((i * 37) % 11) - 5;
    return `${((i / (turns * 2)) * 96 + 2).toFixed(1)} ${i % 2 ? 9 + wonk : 91 + wonk}`;
  });
  return (
    <svg className="scribble" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M${points.join("L")}`} stroke={color} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
