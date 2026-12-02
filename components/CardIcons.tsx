export function OriginIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 text-forest" aria-hidden="true">
      <path d="M24 40 V18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M24 34c-8 0-12-6-12-12 6 1 10 4 12 8 2-4 6-7 12-8 0 6-4 12-12 12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="14" r="2" fill="currentColor" />
    </svg>
  );
}

export function BranchIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 text-forest" aria-hidden="true">
      <path
        d="M10 24 H20 V12 H34 M20 24 V36 H34"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="24" r="2.2" fill="currentColor" />
      <circle cx="34" cy="12" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="34" cy="36" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function KinshipIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 text-forest" aria-hidden="true">
      <path d="M24 38 V16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M24 30c-2.2-4.2-6.2-6.4-11-6.8 2.4 4.6 6 7 11 8.2 5-1.2 8.6-3.6 11-8.2-4.8.4-8.8 2.6-11 6.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 22c-1.4-3-4-4.6-7.2-5 1.6 3.2 4 4.8 7.2 5.6 3.2-.8 5.6-2.4 7.2-5.6-3.2.4-5.8 2-7.2 5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
