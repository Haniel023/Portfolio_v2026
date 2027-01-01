/** A crayon whose tip sits at 0,0, so it can be moved straight onto a stroke. */
export default function Crayon({ innerRef, color }: { innerRef: React.Ref<HTMLDivElement>; color?: string }) {
  return (
    <div ref={innerRef} className="crayon" style={{ color }}>
      <svg viewBox="0 0 40 170" width="40" height="170">
        <path d="M20 2L30 26H10z" fill="currentColor" />
        <path d="M8 26h24v132a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="currentColor" />
        <path d="M8 44h24v98H8z" fill="var(--card)" opacity=".82" />
        <path d="M8 52h24M8 134h24" stroke="currentColor" strokeWidth="4" />
        <path d="M14 76q6-7 12 0t-12 12t12 14" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    </div>
  );
}
