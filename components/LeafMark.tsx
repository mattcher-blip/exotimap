export function LeafMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M16 27.5c0 0-9.2-7.2-7.4-14.4C10.4 9.2 16 13 16 13s5.6-3.8 7.4.1C25.2 20.3 16 27.5 16 27.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M16 25.4V13.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M16 18.2c-2.6-1.3-4-2.9-5-4.4M16 20.4c2.5-1.5 3.9-3.2 4.9-4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  );
}
