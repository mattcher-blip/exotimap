"use client";

import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import type { LegalBlock } from "@/lib/i18n";

function RichText({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s,)]+|www\.[^\s,)]+|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i);
  return (
    <>
      {parts.map((part, index) => {
        if (/^https?:\/\//i.test(part)) {
          return (
            <a key={index} className="text-forest underline-offset-4 hover:underline" href={part}>
              {part.replace(/^https?:\/\//, "")}
            </a>
          );
        }
        if (/^www\./i.test(part)) {
          return (
            <a key={index} className="text-forest underline-offset-4 hover:underline" href={`https://${part}`}>
              {part}
            </a>
          );
        }
        if (part.includes("@")) {
          return (
            <a key={index} className="text-forest underline-offset-4 hover:underline" href={`mailto:${part}`}>
              {part}
            </a>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function Blocks({ blocks }: { blocks: LegalBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (block.kind === "h2") {
          return (
            <h2 key={index} className="mt-10 text-2xl font-semibold tracking-tight text-ink">
              {block.text}
            </h2>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={index} className="mt-3 list-disc space-y-1 pl-5">
              {block.items.map((item) => (
                <li key={item}>
                  <RichText text={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className={index === 0 ? "mt-6 text-base leading-relaxed text-ink" : "mt-3 text-base leading-relaxed"}>
            <RichText text={block.text} />
          </p>
        );
      })}
    </>
  );
}

export function LegalArticle({ kind }: { kind: "impressum" | "privacy" }) {
  const { t } = usePrefs();
  const title = kind === "impressum" ? t.legal.impressumTitle : t.legal.privacyTitle;
  const blocks = kind === "impressum" ? t.legal.impressum : t.legal.privacy;
  return (
    <PageShell>
      <article className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-6 sm:py-24">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">{t.legal.kicker}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{title}</h1>
        <Blocks blocks={blocks} />
        {kind === "impressum" ? <p className="mt-12 text-sm text-muted">{t.legal.updated}</p> : null}
      </article>
    </PageShell>
  );
}
