import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CladogramExplorer } from "@/components/CladogramExplorer";
import {
  commonName,
  resolveTaxonQuery,
  taxonImage,
  type UiLang,
} from "@/lib/cladogramData";
import { familyOf } from "@/lib/originRegion";
import { shareFruitImageUrl } from "@/lib/fruitMemoryPool";

const SITE = "https://www.exotimap.com";
const DEFAULT_TITLE = "Kladogramm";
const DEFAULT_DESCRIPTION =
  "Interaktives Beispielkladogramm von den Landpflanzen bis zur Familie der Myrtengewächse (Myrtaceae). Verschieben, zoomen und Knoten nachlesen.";
const DEFAULT_OG = `${SITE}/api/og?type=home&title=Kladogramm&lang=de`;

function pickLang(raw: string | string[] | undefined): UiLang {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.toLowerCase() ?? "de";
  if (value === "en" || value === "es" || value === "fr" || value === "it" || value === "pt") {
    return value;
  }
  return "de";
}

function firstParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0]?.trim() || "";
  return value?.trim() || "";
}

function absoluteAssetUrl(url: string) {
  if (!url) return "";
  if (url.startsWith("https://") || url.startsWith("http://")) return url;
  if (url.startsWith("/")) return `${SITE}${url}`;
  return url;
}

function taxonOgUrl(opts: {
  name: string;
  common: string;
  family?: string;
  lang: UiLang;
  image?: string;
}) {
  const params = new URLSearchParams({
    type: "taxon",
    lang: opts.lang,
    name: opts.name,
  });
  if (opts.common) params.set("common", opts.common);
  if (opts.family) params.set("family", opts.family);
  if (opts.image) params.set("image", opts.image);
  return `${SITE}/api/og?${params.toString()}`;
}

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const taxonQuery = firstParam(params.taxon);
  const lang = pickLang(params.lang);

  if (!taxonQuery) {
    return {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      openGraph: {
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        url: `${SITE}/kladogramm`,
        siteName: "exotimap",
        type: "website",
        images: [{ url: DEFAULT_OG, width: 1200, height: 630, alt: DEFAULT_TITLE }],
      },
      twitter: {
        card: "summary_large_image",
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        images: [DEFAULT_OG],
      },
    };
  }

  const { taxon } = resolveTaxonQuery(taxonQuery);
  if (!taxon) {
    const ogImage = taxonOgUrl({ name: taxonQuery, common: taxonQuery, lang });
    return {
      title: `${taxonQuery} · ${DEFAULT_TITLE}`,
      description: DEFAULT_DESCRIPTION,
      openGraph: {
        title: `${taxonQuery} · exotimap`,
        description: DEFAULT_DESCRIPTION,
        url: `${SITE}/kladogramm?taxon=${encodeURIComponent(taxonQuery)}`,
        siteName: "exotimap",
        type: "website",
        images: [{ url: ogImage, width: 1200, height: 630, alt: taxonQuery }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${taxonQuery} · exotimap`,
        description: DEFAULT_DESCRIPTION,
        images: [ogImage],
      },
    };
  }

  const common = commonName(taxon, lang);
  const family = familyOf(taxon)?.name;
  const fruitPhoto = absoluteAssetUrl(shareFruitImageUrl(taxon.name, [taxonImage(taxon)]));
  const ogImage = taxonOgUrl({
    name: taxon.name,
    common: common !== taxon.name ? common : "",
    family,
    lang,
    image: fruitPhoto || undefined,
  });
  const title = common !== taxon.name ? `${common} (${taxon.name})` : taxon.name;
  const description = taxon.summary?.trim() || DEFAULT_DESCRIPTION;
  const pageUrl = `${SITE}/kladogramm?taxon=${encodeURIComponent(taxon.name)}&lang=${lang}`;

  return {
    title: `${title} · ${DEFAULT_TITLE}`,
    description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "exotimap",
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

/** Signals intentional request-time metadata (taxon query) under Cache Components. */
async function DynamicMetadataMarker() {
  await connection();
  return null;
}

export default function KladogrammPage() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicMetadataMarker />
      </Suspense>
      <CladogramExplorer />
    </>
  );
}
