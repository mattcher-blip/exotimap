"use client";

import { usePrefs } from "@/components/Preferences";

export function HeroArt() {
  const { t } = usePrefs();
  const h = t.home;
  return (
    <svg viewBox="0 0 600 640" className="h-auto w-full" role="img" aria-label={h.heroLabel}>
      <rect width="600" height="640" rx="28" fill="var(--paper)" stroke="var(--line)" />
      <text x="36" y="46" fill="var(--muted)" fontSize="12" letterSpacing="1.8">
        {h.past}
      </text>
      <text x="564" y="46" fill="var(--muted)" fontSize="12" letterSpacing="1.2" textAnchor="end">
        {h.today}
      </text>
      <line x1="36" y1="62" x2="564" y2="62" stroke="var(--line)" />

      <g fill="none" stroke="var(--forest)" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <path d="M72 312 H156" />
        <path d="M156 128 V520" />
        <path d="M156 148 H236" />
        <path d="M236 108 V188" />
        <path d="M236 108 H332" />
        <path d="M236 148 H332" />
        <path d="M236 188 H332" />
        <path d="M156 468 H250" />
        <path d="M310 352 V560" />
        <path d="M250 468 H310" />
        <path d="M310 352 H430" />
        <path d="M310 520 H400" />
        <path d="M456 468 V600" />
        <path d="M400 520 H456" />
        <path d="M456 468 H520" />
        <path d="M456 560 H520" />
        <path d="M520 600 H548" />
      </g>

      <path
        d="M72 312 H156 V468 H310 V520 H456 V600 H548"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <g fill="var(--paper)" stroke="var(--forest)" strokeWidth="1.6">
        <circle cx="72" cy="312" r="5.5" />
        <circle cx="332" cy="108" r="4" />
        <circle cx="332" cy="148" r="4" />
        <circle cx="332" cy="188" r="4" />
        <circle cx="430" cy="352" r="4.5" />
        <circle cx="520" cy="468" r="4" />
        <circle cx="520" cy="560" r="4.5" />
      </g>
      <circle cx="548" cy="600" r="6" fill="var(--gold)" stroke="var(--forest)" strokeWidth="1.4" />

      <g fill="var(--ink)" fontFamily="var(--font-sans), ui-sans-serif, sans-serif" fontWeight="600">
        <text x="172" y="338" fontSize="16">
          {h.land}
        </text>
        <text x="164" y="132" fontSize="15">
          {h.moss}
        </text>
        <text x="164" y="450" fontSize="15">
          {h.vascular}
        </text>
        <text x="442" y="346" fontSize="15">
          {h.ferns}
        </text>
        <text x="318" y="504" fontSize="15">
          {h.seeds}
        </text>
        <text x="468" y="452" fontSize="14">
          {h.gymno}
        </text>
        <text x="470" y="534" fontSize="15" fill="var(--gold)">
          Myrtaceae
        </text>
        <text x="470" y="628" fontSize="16" fill="var(--gold)">
          Myrteae
        </text>
      </g>

      <path
        d="M556 586c8-10 15-8 18-16-8 8-12 10-18 16Z"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
