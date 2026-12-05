/**
 * Code-drawn line-art marks for the homepage brand values — no uploads needed.
 * Cycles through the set by index, so it works for any number of values.
 */
const MARKS = [
  // flame
  <path
    key="flame"
    d="M20 4c2 5-3 7-3 12a5 5 0 0 0 10 .3c0-2-1-3-1-3 3 2 5 5 5 9a10 10 0 1 1-20 0c0-8 7-11 9-18Z"
  />,
  // glass
  <g key="glass">
    <path d="M8 6h24l-9 13v14M8 6l9 13" />
    <path d="M15 33h10" />
  </g>,
  // plate
  <g key="plate">
    <circle cx="20" cy="20" r="14" />
    <circle cx="20" cy="20" r="7" />
  </g>,
  // spark / star
  <path
    key="spark"
    d="M20 4v10M20 26v10M4 20h10M26 20h10M9 9l6 6M25 25l6 6M31 9l-6 6M15 25l-6 6"
  />,
];

export function ValueMark({
  index,
  className = "",
}: {
  index: number;
  className?: string;
}) {
  const mark = MARKS[index % MARKS.length];
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {mark}
    </svg>
  );
}
