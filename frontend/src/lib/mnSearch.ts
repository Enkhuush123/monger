const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "j",
  з: "z",
  и: "i",
  й: "i",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  ө: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ү: "u",
  ф: "f",
  х: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sh",
  ъ: "",
  ы: "i",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

function normalizeLatinSpelling(text: string): string {
  let s = text.toLowerCase();
  s = s.replaceAll("kh", "h");
  s = s.replaceAll("zh", "j");
  s = s.replaceAll("ph", "f");
  s = s.replaceAll("w", "v");
  s = s.replaceAll("q", "k");
  s = s.replaceAll("x", "h");
  s = s.replace(/c(?!h)/g, "k");
  s = s.replace(/y(?![aeiou])/g, "i");
  return s;
}

export function toMnCanonical(text: string): string {
  if (!text) return "";
  const lowered = text.toLowerCase();
  let transliterated = "";
  for (const ch of lowered) {
    transliterated += ch in CYRILLIC_TO_LATIN ? CYRILLIC_TO_LATIN[ch] : ch;
  }
  const normalized = normalizeLatinSpelling(transliterated);
  return normalized.replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}

export function toMnLoose(text: string): string {
  const canonical = toMnCanonical(text);
  if (!canonical) return "";
  return canonical.replace(/(.)\1+/g, "$1");
}

function queryVariants(token: string): string[] {
  const raw = (token || "").trim().toLowerCase();
  if (!raw) return [];

  const variants = new Set<string>();
  const candidates = [raw];

  if (raw.includes("v") || raw.includes("w")) {
    candidates.push(raw.replaceAll("v", "u").replaceAll("w", "u"));
  }
  if (/c(?!h)/.test(raw)) {
    candidates.push(raw.replace(/c(?!h)/g, "ts"));
    candidates.push(raw.replace(/c(?!h)/g, "ch"));
    candidates.push(raw.replace(/c(?!h)/g, "s"));
  }
  if (raw.includes("k") && !raw.includes("kh")) {
    candidates.push(raw.replaceAll("k", "h"));
  }

  for (const cand of candidates) {
    const cForm = toMnCanonical(cand);
    const lForm = toMnLoose(cand);
    if (cForm) {
      variants.add(cForm);
      variants.add(cForm.replace(/\s+/g, ""));
    }
    if (lForm) {
      variants.add(lForm);
      variants.add(lForm.replace(/\s+/g, ""));
    }
  }

  return Array.from(variants).filter(Boolean);
}

export function matchesMnQuery(
  fields: (string | null | undefined)[],
  query: string
): boolean {
  const q = (query || "").trim();
  if (!q) return true;

  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const joined = fields.filter(Boolean).join(" ");
  const rawLower = joined.toLowerCase();
  const canonical = toMnCanonical(joined);
  const loose = canonical.replace(/(.)\1+/g, "$1");
  const nospace = loose.replace(/\s+/g, "");
  const nospaceSoft = nospace.replace(/ng/g, "n");

  return tokens.every((tok) => {
    const rawTok = tok.toLowerCase();
    if (rawTok && rawLower.includes(rawTok)) return true;
    const vars = queryVariants(tok);
    return vars.some(
      (v) =>
        canonical.includes(v) ||
        loose.includes(v) ||
        nospace.includes(v) ||
        nospaceSoft.includes(v)
    );
  });
}
