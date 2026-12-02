export function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <span className="mx-0.5 inline rounded-md bg-gold-soft px-1.5 py-0.5 font-medium text-forest ring-1 ring-inset ring-gold/35">
      [PLATZHALTER: {children}]
    </span>
  );
}
