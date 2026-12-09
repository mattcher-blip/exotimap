import { ImageResponse } from "next/og";

const SIZE = { width: 1200, height: 630 };

function pickLang(raw: string | null) {
  const value = (raw ?? "de").toLowerCase();
  if (value === "en" || value === "es" || value === "fr" || value === "it" || value === "pt") {
    return value;
  }
  return "de";
}

async function loadPhotoDataUrl(raw: string | null) {
  const url = raw?.trim();
  if (!url || (!url.startsWith("https://") && !url.startsWith("http://") && !url.startsWith("/"))) {
    return null;
  }
  try {
    const absolute =
      url.startsWith("/") && typeof process.env.VERCEL_URL === "string" && process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}${url}`
        : url.startsWith("/")
          ? `https://www.exotimap.com${url}`
          : url;
    const response = await fetch(absolute, {
      headers: { Accept: "image/*" },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return null;
    const contentType = response.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) return null;
    const buffer = await response.arrayBuffer();
    if (!buffer.byteLength) return null;
    const base64 = Buffer.from(buffer).toString("base64");
    return `data:${contentType};base64,${base64}`;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "home";
  const lang = pickLang(searchParams.get("lang"));
  const titleParam = searchParams.get("title")?.trim();
  const name = searchParams.get("name")?.trim() || "";
  const family = searchParams.get("family")?.trim() || "";
  const common = searchParams.get("common")?.trim() || "";
  const imageParam = searchParams.get("image")?.trim() || "";

  let eyebrow = "exotimap";
  let title = "Botanischer Atlas";
  let subtitle = "Kladogramm · Lexikon · Fruit Memory";
  let accent = "exotimap.com";

  if (type === "memory") {
    eyebrow = "Fruit Memory";
    title = titleParam || (lang === "en" ? "Botany game" : "Botanik-Spiel");
    subtitle =
      lang === "en"
        ? "Match tropical fruits · Classic & kinship duel"
        : "Frucht-Paare finden · Klassik & Verwandtschafts-Duell";
    accent = "exotimap.com/memory";
  } else if (type === "taxon" && (name || common)) {
    eyebrow = family || "Taxon";
    title = common || name;
    subtitle = name && common && name !== common ? name : name || common;
    accent = "exotimap.com";
  } else if (type === "home") {
    title = titleParam || "exotimap";
    subtitle =
      lang === "en"
        ? "Cladogram of land plants & Myrtaceae"
        : "Kladogramm der Landpflanzen und Myrtengewächse";
  }

  const photo =
    type === "taxon" && imageParam ? await loadPhotoDataUrl(imageParam) : null;

  if (photo) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            background: "#0c1410",
            color: "#f3efe4",
            fontFamily: "Georgia, serif",
          }}
        >
          <div
            style={{
              display: "flex",
              flex: 1,
              width: "100%",
              overflow: "hidden",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              padding: "22px 36px 28px",
              background: "linear-gradient(180deg, #15241c 0%, #0c1410 100%)",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 18,
                letterSpacing: 3,
                textTransform: "uppercase",
                color: "#d4a574",
                fontWeight: 700,
              }}
            >
              {eyebrow}
            </div>
            <div style={{ display: "flex", fontSize: 36, fontWeight: 700, lineHeight: 1.15 }}>
              {title}
            </div>
            <div style={{ display: "flex", fontSize: 22, color: "#b7c4b8", fontStyle: "italic" }}>
              {subtitle}
            </div>
          </div>
        </div>
      ),
      { ...SIZE },
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(145deg, #0c1410 0%, #15241c 48%, #1c3026 100%)",
          color: "#f3efe4",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 28,
            border: "1px solid rgba(212,165,116,0.4)",
            borderRadius: 28,
            display: "flex",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#d4a574",
              fontWeight: 700,
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 28 ? 54 : 68,
              fontWeight: 700,
              lineHeight: 1.1,
              maxWidth: 980,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              color: "#b7c4b8",
              maxWidth: 920,
              fontStyle: type === "taxon" ? "italic" : "normal",
            }}
          >
            {subtitle}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            color: "#d4a574",
            fontSize: 26,
            fontWeight: 600,
          }}
        >
          <span>♣</span>
          <span>{accent}</span>
        </div>
      </div>
    ),
    { ...SIZE },
  );
}
