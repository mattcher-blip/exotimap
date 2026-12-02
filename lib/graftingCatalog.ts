import type { Locale } from "@/lib/i18n";

export type GraftLevel = "easy" | "medium" | "demanding";
export type GraftText = Record<Locale, string>;

export type GraftImage = {
  src: string;
  alt: GraftText;
  credit?: string;
  fit: "cover" | "contain";
};

export type GraftStep = {
  title: GraftText;
  text: GraftText;
  image?: number;
};

export type GraftMethod = {
  id: string;
  name: GraftText;
  lead: GraftText;
  accent: GraftText;
  summary: GraftText;
  why: GraftText;
  point: GraftText;
  pitfalls: GraftText;
  detail: GraftText;
  season: GraftText;
  plants: GraftText;
  level: GraftLevel;
  aliases: string[];
  keywords: string[];
  images: GraftImage[];
  tools: GraftText[];
  steps: GraftStep[];
  aftercare: GraftText[];
  related: string[];
};

export type GraftTerm = {
  id: string;
  term: GraftText;
  short: GraftText;
  summary: GraftText;
  detail: GraftText;
  tools: GraftText[];
  steps: GraftStep[];
  aftercare: GraftText[];
  related: string[];
  aliases: string[];
};

export type GraftHit = {
  id: string;
  kind: "method" | "term" | "principles";
  title: string;
  summary: string;
  why?: string;
  point?: string;
  pitfalls?: string;
  detail: string;
  level?: GraftLevel;
  season?: string;
  plants?: string;
  images: { src: string; alt: string; credit?: string; fit: "cover" | "contain" }[];
  tools: string[];
  steps: { title: string; text: string; image?: { src: string; alt: string; fit: "cover" | "contain" } }[];
  aftercare: string[];
  related: { id: string; kind: "method" | "term"; label: string }[];
};

export { GRAFT_METHODS } from "@/lib/graftingMethods";

