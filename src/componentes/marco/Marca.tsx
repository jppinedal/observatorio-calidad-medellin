/** Isotipo: un trazo de pulso sobre un cuadro carmín. */
export function Isotipo() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <rect width="40" height="40" rx="8" fill="var(--carmin)" />
      <path
        d="M6 22h7l3-9 6 17 4-12 2 4h6"
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
