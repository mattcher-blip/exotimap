import { isLocale, type Locale } from "@/lib/i18n";

export const maxDuration = 60;

const LANGUAGE: Record<Locale, string> = {
  de: "German",
  en: "English",
  pt: "Portuguese",
  es: "Spanish",
  fr: "French",
  it: "Italian",
};

export type IdentifyHit = {
  scientificName: string;
  commonName?: string;
  confidence?: number;
};

type IdentifyResponse = {
  hit: IdentifyHit;
  alternatives: IdentifyHit[];
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function confidenceOf(value: unknown) {
  const num = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(num)) return undefined;
  return Math.min(1, Math.max(0, num));
}

function hitOf(value: unknown): IdentifyHit | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const scientificName = clip(row.scientificName ?? row.scientific_name ?? row.name, 120);
  if (!scientificName) return null;
  const commonName = clip(row.commonName ?? row.common_name ?? row.vernacular, 120) || undefined;
  return { scientificName, commonName, confidence: confidenceOf(row.confidence ?? row.score) };
}

function parsePayload(raw: string): IdentifyResponse | null {
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const hit =
      hitOf(data.hit) ??
      hitOf(data.result) ??
      hitOf(data.best) ??
      hitOf(data);
    if (!hit) return null;
    const list = Array.isArray(data.alternatives) ? data.alternatives : Array.isArray(data.results) ? data.results : [];
    const alternatives = list
      .map(hitOf)
      .filter((item): item is IdentifyHit => Boolean(item))
      .filter((item) => item.scientificName.toLowerCase() !== hit.scientificName.toLowerCase())
      .slice(0, 3);
    return { hit, alternatives };
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return Response.json({ error: "no-key" }, { status: 503 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  const localeRaw = typeof form?.get("locale") === "string" ? (form.get("locale") as string) : "de";
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "de";

  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return Response.json({ error: "bad-image" }, { status: 400 });
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return Response.json({ error: "bad-image" }, { status: 413 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const dataUrl = `data:${file.type || "image/jpeg"};base64,${bytes.toString("base64")}`;
  const language = LANGUAGE[locale];
  const model = process.env.OPENAI_VISION_MODEL?.trim() || "gpt-6.2-sol";

  const prompt = [
    "You are a botanical identifier for a plant reference app.",
    "Identify the plant in the image. If several species are plausible, rank them.",
    `Write commonName in ${language}; keep scientificName as the accepted Latin binomial or the best-known genus if the species is uncertain.`,
    "confidence is a number between 0 and 1 for the top suggestion.",
    'Respond with JSON only: {"scientificName":"...","commonName":"...","confidence":0.0,"alternatives":[{"scientificName":"...","commonName":"...","confidence":0.0}]}',
    "Do not invent certainty: if the image shows no identifiable plant, return the single best guess with low confidence.",
  ].join(" ");

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        max_completion_tokens: 700,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: dataUrl, detail: "low" } },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!response.ok) {
      const detail = (await response.text().catch(() => "")).replace(/sk-[A-Za-z0-9_-]+/g, "sk-…").slice(0, 280);
      return Response.json({ error: "provider", detail }, { status: 502 });
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content ?? "";
    const payload = parsePayload(content);
    if (!payload) {
      return Response.json({ error: "parse" }, { status: 502 });
    }
    return Response.json(payload);
  } catch {
    return Response.json({ error: "provider" }, { status: 502 });
  }
}
