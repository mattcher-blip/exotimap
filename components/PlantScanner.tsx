"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PlantDetailModal } from "@/components/PlantDetailModal";
import { usePrefs } from "@/components/Preferences";
import { resolveTaxonQuery } from "@/lib/cladogramData";
// import { usePathname } from "next/navigation";
// import { requestScanFocus } from "@/lib/scanFocus";
import type { IdentifyHit } from "@/app/api/plant-identify/route";

type Stage = "pick" | "analyzing" | "result" | "error";
type InfoModal = { taxonId: string | null; title: string } | null;

const FLORASPOTTER_SEARCH = "https://www.floraspotter.com/app?search=";

export function PlantScanner({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale, t } = usePrefs();
  const router = useRouter();
  // const pathname = usePathname();
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);
  const [stage, setStage] = useState<Stage>("pick");
  const [preview, setPreview] = useState<string | null>(null);
  const [hits, setHits] = useState<IdentifyHit[]>([]);
  const [active, setActive] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<InfoModal>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !info) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, info, onClose]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (!open) return null;

  function reset() {
    requestRef.current += 1;
    setStage("pick");
    setHits([]);
    setActive(0);
    setError(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  }

  function close() {
    reset();
    onClose();
  }

  async function analyze(file: File) {
    const ticket = ++requestRef.current;
    const url = URL.createObjectURL(file);
    setPreview(url);
    setStage("analyzing");
    setError(null);
    try {
      const form = new FormData();
      form.set("image", file);
      form.set("locale", locale);
      const response = await fetch("/api/plant-identify", { method: "POST", body: form });
      const payload = (await response.json().catch(() => null)) as
        | { hit?: IdentifyHit; alternatives?: IdentifyHit[]; error?: string }
        | null;
      if (ticket !== requestRef.current) return;
      if (!response.ok || !payload?.hit?.scientificName) {
        setError(
          payload?.error === "no-key"
            ? t.lexicon.noKey
            : payload?.error === "bad-image"
              ? t.lexicon.error
              : `${t.lexicon.error}${payload && "detail" in payload && typeof payload.detail === "string" ? ` ${payload.detail}` : ""}`,
        );
        setStage("error");
        return;
      }
      setHits([payload.hit, ...(payload.alternatives ?? [])].slice(0, 4));
      setActive(0);
      setStage("result");
      /* Automatischer Sprung in die Globus-Ansicht und Pulsieren vorerst aus
      requestScanFocus(payload.hit.scientificName);
      if (!pathname.startsWith("/kladogramm")) router.push(`/kladogramm?lang=${locale}`);
      close();
      */
    } catch {
      if (ticket !== requestRef.current) return;
      setError(t.lexicon.error);
      setStage("error");
    }
  }

  function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void analyze(file);
  }

  const hit = hits[active];

  function openCladogram() {
    if (!hit) return;
    const name = encodeURIComponent(hit.scientificName);
    router.push(`/kladogramm?taxon=${name}&lang=${locale}`);
    close();
  }

  function openInfo() {
    if (!hit) return;
    const known = resolveTaxonQuery(hit.scientificName);
    setInfo(
      known.exact && known.taxon
        ? { taxonId: known.taxon.id, title: "" }
        : { taxonId: null, title: hit.scientificName },
    );
  }

  function openFloraSpotter() {
    if (!hit) return;
    window.open(`${FLORASPOTTER_SEARCH}${encodeURIComponent(hit.scientificName)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.scan.title}
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <div className="surface flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] border border-line shadow-2xl sm:rounded-[1.75rem]">
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-leaf uppercase">{t.scan.title}</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-balance text-ink">{t.scan.title}</h2>
          </div>
          <button
            type="button"
            onClick={close}
            className="shrink-0 rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-forest hover:border-forest"
          >
            {t.panel.close}
          </button>
        </div>

        <div className="overflow-y-auto px-5 pt-4 pb-6">
          {stage === "pick" ? (
            <>
              <p className="text-sm leading-relaxed text-muted">{t.scan.lead}</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => cameraRef.current?.click()}
                  className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl border border-line bg-cream px-4 py-5 text-sm font-semibold text-ink transition-colors hover:border-forest"
                >
                  <svg viewBox="0 0 24 24" className="h-8 w-8 text-leaf" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
                    <circle cx="12" cy="13.5" r="3.5" />
                  </svg>
                  {t.scan.camera}
                </button>
                <button
                  type="button"
                  onClick={() => uploadRef.current?.click()}
                  className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl border border-line bg-cream px-4 py-5 text-sm font-semibold text-ink transition-colors hover:border-forest"
                >
                  <svg viewBox="0 0 24 24" className="h-8 w-8 text-leaf" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 16V4m0 0-4 4m4-4 4 4" />
                    <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                  </svg>
                  {t.scan.upload}
                </button>
              </div>
            </>
          ) : null}

          {stage === "analyzing" ? (
            <div className="flex flex-col items-center gap-4 py-10 text-center">
              {preview ? (
                <img src={preview} alt="" className="max-h-56 rounded-3xl border-2 border-line object-cover" />
              ) : null}
              <p className="text-sm font-semibold text-forest">{t.lexicon.analyzing}</p>
              <div className="portrait-load w-40" aria-hidden="true">
                <span />
              </div>
            </div>
          ) : null}

          {stage === "error" ? (
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              {preview ? (
                <img src={preview} alt="" className="max-h-44 rounded-3xl border-2 border-line object-cover opacity-70" />
              ) : null}
              <p className="text-sm text-gold">{error}</p>
              <button
                type="button"
                onClick={reset}
                className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-forest-mid"
              >
                {t.scan.retake}
              </button>
            </div>
          ) : null}

          {stage === "result" && hit ? (
            <div className="flex flex-col gap-4">
              {preview ? (
                <img src={preview} alt={hit.scientificName} className="max-h-56 w-full rounded-3xl border-2 border-line object-cover" />
              ) : null}
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-leaf uppercase">{t.scan.title}</p>
                <h3 className="mt-1 text-2xl font-semibold tracking-tight text-ink italic">{hit.scientificName}</h3>
                {hit.commonName ? <p className="mt-1 text-sm text-muted">{hit.commonName}</p> : null}
                {typeof hit.confidence === "number" ? (
                  <p className="mt-2 text-xs font-semibold text-muted">
                    {t.scan.confidence}: {Math.round(hit.confidence * 100)} %
                  </p>
                ) : null}
              </div>

              {hits.length > 1 ? (
                <div>
                  <p className="text-xs font-semibold tracking-[0.12em] text-leaf uppercase">{t.scan.alternatives}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {hits.map((item, index) => (
                      <button
                        key={`${item.scientificName}-${index}`}
                        type="button"
                        onClick={() => setActive(index)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          index === active ? "border-forest bg-forest text-paper" : "border-line bg-cream text-forest hover:border-forest"
                        }`}
                      >
                        {item.scientificName}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={openCladogram}
                  className="rounded-full bg-forest px-4 py-3 text-sm font-semibold text-paper transition-colors hover:bg-forest-mid"
                >
                  {t.scan.openCladogram}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={openInfo}
                    className="rounded-full border border-line bg-cream px-4 py-3 text-sm font-semibold text-forest transition-colors hover:border-forest"
                  >
                    {t.scan.openInfo}
                  </button>
                  <button
                    type="button"
                    onClick={openFloraSpotter}
                    className="rounded-full border border-line bg-cream px-4 py-3 text-sm font-semibold text-forest transition-colors hover:border-forest"
                  >
                    {t.scan.openFloraSpotter}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-muted transition-colors hover:text-forest"
                >
                  {t.scan.retake}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        <input ref={uploadRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
      </div>

      {info ? (
        <PlantDetailModal
          taxonId={info.taxonId}
          title={info.taxonId ? undefined : info.title}
          onClose={() => setInfo(null)}
        />
      ) : null}
    </div>
  );
}
