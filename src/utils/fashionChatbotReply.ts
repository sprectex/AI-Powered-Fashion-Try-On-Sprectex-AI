import { findLamsahRow, recommendLamsahSize, type LamsahSizeRow } from "../data/lamsahSizeChart";

export type ChatCatalogProduct = {
  id: string | number;
  title: string;
  price: string | number;
  category: string;
  description?: string;
  image?: string;
};

export type FashionFollowUp = { label: string; prompt: string };

export type FashionBotResponse = {
  text: string;
  highlights?: ChatCatalogProduct[];
  followUps?: FashionFollowUp[];
};

/** Occasion shortcuts — shown only in the chat “Suggested searches” row (not repeated under replies). */
export const OCCASION_CHIPS: FashionFollowUp[] = [
  { label: "Wedding — Traditional", prompt: "traditional wear for wedding under 500" },
  { label: "Wedding — Reception (Traditional)", prompt: "traditional wear for wedding reception under 500" },
  { label: "Birthday — Party", prompt: "party wear for birthday celebration under 400" },
  { label: "Everyday — Casual", prompt: "casual wear for everyday daily wear under 350" },
  { label: "Office — Formal", prompt: "formal wear for office meetings and work under 450" },
  { label: "Graduation — Formal", prompt: "formal wear for convocation and graduation ceremony under 500" },
];

function botResponse(
  text: string,
  highlights?: ChatCatalogProduct[],
  followUps?: FashionFollowUp[]
): FashionBotResponse {
  const o: FashionBotResponse = { text };
  if (highlights?.length) o.highlights = highlights;
  if (followUps?.length) o.followUps = followUps;
  return o;
}

function norm(s: string): string {
  return s.trim().toLowerCase();
}

/** Common typos and normalizations before intent matching. */
function normalizeChatQuery(raw: string): string {
  return raw
    .replace(/\bweeding\b/gi, "wedding")
    .replace(/\bweding\b/gi, "wedding");
}

function parsePrice(p: string | number): number {
  const n = Number(String(p).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function parseMeasurements(message: string): { chest: number; waist: number; hips: number } | null {
  const m = message;
  const inchHint = /\b(inch|inches|")\b/i.test(m);
  const cmHint = /\bcm\b/i.test(m);

  const chestM = m.match(/(?:chest|bust)\s*[:=]?\s*(\d+(?:\.\d+)?)/i);
  const waistM = m.match(/waist\s*[:=]?\s*(\d+(?:\.\d+)?)/i);
  const hipM = m.match(/hips?\s*[:=]?\s*(\d+(?:\.\d+)?)/i);

  if (chestM && waistM && hipM) {
    let c = parseFloat(chestM[1]);
    let w = parseFloat(waistM[1]);
    let h = parseFloat(hipM[1]);
    const treatInch = inchHint || (!cmHint && c < 70 && w < 60 && h < 75);
    if (treatInch) {
      c *= 2.54;
      w *= 2.54;
      h *= 2.54;
    }
    return { chest: c, waist: w, hips: h };
  }

  const triple = m.match(
    /(\d+(?:\.\d+)?)\s*[,;/]\s*(\d+(?:\.\d+)?)\s*[,;/]\s*(\d+(?:\.\d+)?)/
  );
  if (triple) {
    let c = parseFloat(triple[1]);
    let w = parseFloat(triple[2]);
    let h = parseFloat(triple[3]);
    const treatInch = inchHint || (!cmHint && c < 70 && w < 60 && h < 75);
    if (treatInch) {
      c *= 2.54;
      w *= 2.54;
      h *= 2.54;
    }
    return { chest: c, waist: w, hips: h };
  }

  const tripleSpace = m.match(/\b(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\b/);
  if (tripleSpace) {
    let c = parseFloat(tripleSpace[1]);
    let w = parseFloat(tripleSpace[2]);
    let h = parseFloat(tripleSpace[3]);
    const treatInch = inchHint || (!cmHint && c < 70 && w < 60 && h < 75);
    if (treatInch) {
      c *= 2.54;
      w *= 2.54;
      h *= 2.54;
    }
    return { chest: c, waist: w, hips: h };
  }

  return null;
}

function cmPairToInchRange(lo: number, hi: number): string {
  const a = (lo / 2.54).toFixed(1);
  const b = (hi / 2.54).toFixed(1);
  return `${a}–${b} in`;
}

function formatLamsahRowReply(row: LamsahSizeRow): string {
  const [cLo, cHi] = row.chest;
  const [wLo, wHi] = row.waist;
  const [hLo, hHi] = row.hips;
  return (
    `Size ${row.size} (Lamsah chart)\n` +
    `Chest ${cLo}–${cHi} cm (${cmPairToInchRange(cLo, cHi)}); waist ${wLo}–${wHi} cm (${cmPairToInchRange(wLo, wHi)}); hips ${hLo}–${hHi} cm (${cmPairToInchRange(hLo, hHi)}).\n` +
    `Bust at fullest point, waist at natural crease, hips at fullest. Open the [Lamsah Mirror size chart](/assets/sizeguide.png).`
  );
}

/** e.g. "medium", "size M", "for medium measurements" → M */
function matchLetterSizeBand(m: string): string | null {
  const s = m.replace(/\s+/g, " ");
  if (/\b2\s*xl\b|\b2xl\b|\bxxl\b|\bdouble\s*xl\b/i.test(s)) return "2XL";
  if (/\bxs\b|extra[-\s]?small\b/i.test(s)) return "XS";
  if (/\bsmall\b|(?:^|\s)size\s*s(?:\s|$)/i.test(s) || /^s$/i.test(s.trim())) return "S";
  if (/\bmedium\b|\bmed\.?\b|(?:^|\s)size\s*m(?:\s|$)|^m$/i.test(s.trim())) return "M";
  if (/\blarge\b|(?:^|\s)size\s*l(?:\s|$)|^l$/i.test(s.trim())) return "L";
  if (/\bxl\b|extra[-\s]?large\b/i.test(s)) return "XL";
  return null;
}

/** User gave at least one labeled body measurement but not all three (e.g. "chest 21" only). */
function hasIncompleteLabeledMeasures(message: string): boolean {
  const hasChest = /(?:chest|bust)\s*[:=]?\s*\d+(?:\.\d+)?/i.test(message);
  const hasWaist = /waist\s*[:=]?\s*\d+(?:\.\d+)?/i.test(message);
  const hasHip = /hips?\s*[:=]?\s*\d+(?:\.\d+)?/i.test(message);
  const n = [hasChest, hasWaist, hasHip].filter(Boolean).length;
  return n > 0 && n < 3;
}

function findProducts(products: ChatCatalogProduct[], predicate: (p: ChatCatalogProduct) => boolean, limit = 6) {
  return products.filter(predicate).slice(0, limit);
}

function safeNormField(v: unknown): string {
  return norm(String(v ?? ""));
}

function findByTitleHint(products: ChatCatalogProduct[], hint: string): ChatCatalogProduct | undefined {
  const q = norm(hint).replace(/^compare\s+/, "");
  if (q.length < 2) return undefined;
  const scored = products
    .map((p) => {
      const t = safeNormField(p.title);
      let score = 0;
      if (t.includes(q)) score += 10;
      for (const word of q.split(/\s+/).filter((w) => w.length > 2)) {
        if (t.includes(word)) score += 3;
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored[0]?.p;
}

/** Words too generic to use as product search tokens (many appear in descriptions). */
const PRODUCT_SEARCH_STOP = new Set([
  "under",
  "below",
  "show",
  "find",
  "need",
  "want",
  "wear",
  "for",
  "the",
  "and",
  "with",
  "from",
  "that",
  "this",
  "your",
  "you",
  "are",
  "was",
  "what",
  "when",
  "where",
  "which",
  "how",
  "why",
  "can",
  "could",
  "would",
  "should",
  "have",
  "has",
  "had",
  "get",
  "got",
  "give",
  "just",
  "like",
  "about",
  "after",
  "before",
  "more",
  "some",
  "than",
  "then",
  "very",
  "also",
  "here",
  "both",
  "each",
  "few",
  "other",
  "only",
  "same",
  "too",
  "any",
  "all",
  "our",
  "me",
  "my",
  "they",
  "them",
  "their",
  "medium",
  "measurements",
  "measurement",
  "measuring",
  "size",
  "sizes",
  "fit",
  "fits",
  "chart",
  "body",
]);

/**
 * When a catalogue category is already inferred from the message, these tokens need not appear
 * in product copy (e.g. "office wear" → FORMAL WEAR though descriptions say "commutes" not "office").
 */
const IMPLIED_TERMS_FOR_CATEGORY: Record<string, Set<string>> = {
  "FORMAL WEAR": new Set([
    "office",
    "workplace",
    "corporate",
    "professional",
    "workwear",
    "formal",
    "blazer",
    "tux",
    "suit",
    "convocation",
    "graduation",
    "ceremony",
    "ceremonies",
    "meeting",
    "meetings",
    "conference",
    "commute",
    "commutes",
  ]),
  "CASUAL WEAR": new Set(["casual", "everyday", "daily", "routine"]),
  "PARTY WEAR": new Set(["party", "birthday"]),
  "TRADITIONAL WEAR": new Set([
    "wedding",
    "bridal",
    "reception",
    "walima",
    "mehndi",
    "traditional",
    "ethnic",
    "kurti",
    "lehnga",
    "lehenga",
    "shalwar",
    "gown",
    "dress",
    "anarkali",
  ]),
};

/** Inferred catalogue row category from user wording (same rules as product matching). */
export function detectCatalogCategory(message: string): string | null {
  const m = norm(message);
  if (!m) return null;
  if (/\bconvocation\b|\bgraduation\s*(ceremony)?\b/.test(m)) return "FORMAL WEAR";
  if (/\boffice\b|\bworkwear\b|\bwork\s+wear\b|\bmeetings?\b|\bconference\b|\bcorporate\b|\b9\s*to\s*5\b/.test(m))
    return "FORMAL WEAR";
  if (/\bdaily\b|\beveryday\b|\broutine\b|\bcasual\s*day\b/.test(m)) return "CASUAL WEAR";
  if (/\bbirthday\b|\bbirth\s*day\b/.test(m)) return "PARTY WEAR";
  if (/\bwedding\b|\bbridal\b|\breception\b|\bwalima\b|\bmehndi\b/.test(m)) return "TRADITIONAL WEAR";
  if (/\bparty\b/.test(m)) return "PARTY WEAR";
  if (/\bcasual\b/.test(m)) return "CASUAL WEAR";
  if (/\btraditional\b|\bethnic\b|\bkurti\b|\blehnga\b|\blehenga\b|\bshalwar\b|\bgown\b|\bdress\b|\banarkali\b/.test(m))
    return "TRADITIONAL WEAR";
  if (/\bformal\b|\bblazer\b|\btux\b|\bsuit\b/.test(m)) return "FORMAL WEAR";
  return null;
}

const BROWSE_CATEGORY_ORDER = ["FORMAL WEAR", "TRADITIONAL WEAR", "CASUAL WEAR", "PARTY WEAR"] as const;

const BROWSE_LINK_LABEL: Record<(typeof BROWSE_CATEGORY_ORDER)[number], string> = {
  "FORMAL WEAR": "Formal wear",
  "TRADITIONAL WEAR": "Traditional wear",
  "CASUAL WEAR": "Casual wear",
  "PARTY WEAR": "Party wear",
};

export function searchUrlForCategory(category: string): string {
  return `/search?${new URLSearchParams({ category }).toString()}`;
}

/** Markdown fragment: four category links to Search. */
function markdownCategoryBrowseLinks(): string {
  return BROWSE_CATEGORY_ORDER.map(
    (c) => `[${BROWSE_LINK_LABEL[c]}](${searchUrlForCategory(c)})`
  ).join(" · ");
}

function listMatches(products: ChatCatalogProduct[], msg: string): ChatCatalogProduct[] {
  const m = norm(msg);
  const capMatch = m.match(/(?:under|below|less than|<)\s*\$?\s*(\d+)/);
  const maxPrice = capMatch ? parseInt(capMatch[1], 10) : null;

  const cat = detectCatalogCategory(msg);

  const words = m
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^\d+$/.test(w) && !PRODUCT_SEARCH_STOP.has(w));

  const implied = cat ? IMPLIED_TERMS_FOR_CATEGORY[cat] : undefined;
  const effectiveWords =
    implied && implied.size > 0 ? words.filter((w) => !implied.has(w)) : words;

  const hasFilter = cat !== null || maxPrice !== null || words.length > 0;

  if (!hasFilter) {
    return [];
  }

  return findProducts(
    products,
    (p) => {
      if (maxPrice !== null && parsePrice(p.price) > maxPrice) return false;
      if (cat && safeNormField(p.category) !== norm(cat)) return false;
      const hay = `${safeNormField(p.title)} ${safeNormField(p.description)} ${safeNormField(p.category)}`;
      if (effectiveWords.length === 0) return true;
      return effectiveWords.some((w) => hay.includes(w));
    },
    8
  );
}

export function getFashionBotResponse(
  userMessage: string,
  products: ChatCatalogProduct[]
): FashionBotResponse {
  const catalog = Array.isArray(products) ? products : [];
  const query = normalizeChatQuery(userMessage);
  const m = norm(query);
  if (!m) {
    return botResponse(
      `Use the suggestions above, or describe the occasion, budget (e.g. under $300), and any fit notes. I only answer from our catalogue. Browse: ${markdownCategoryBrowseLinks()}.`
    );
  }

  if (/^(hi|hello|hey|salam|assalam)\b/.test(m)) {
    return botResponse(
      `Hello. I’m the Lamsah stylist: catalogue-based recommendations and sizing only. Choose a suggestion or type your occasion, budget, and preferences. Shop by category: ${markdownCategoryBrowseLinks()}.`
    );
  }

  if (m.includes("size chart") || (m.includes("how") && m.includes("measure"))) {
    return botResponse(
      "Measure bust at the fullest point, waist at the natural crease, and hips at the fullest. Full ranges: [Lamsah Mirror size chart](/assets/sizeguide.png). You may also send three numbers (cm or inches): chest, waist, hips."
    );
  }

  const measures = parseMeasurements(query);

  if (!measures && hasIncompleteLabeledMeasures(query)) {
    return botResponse(
      "Please send all three: chest (bust), waist, and hips — cm or inches. Example: 90, 76, 98 or chest 90, waist 76, hips 98. Diagram: [Lamsah Mirror size chart](/assets/sizeguide.png)."
    );
  }

  const letterBand = matchLetterSizeBand(m);
  if (letterBand) {
    const row = findLamsahRow(letterBand);
    if (row) return botResponse(formatLamsahRowReply(row));
  }

  if (
    measures &&
    (m.includes("size") ||
      m.includes("fit") ||
      m.includes("chest") ||
      m.includes("bust") ||
      m.includes("waist") ||
      m.includes("hip") ||
      /\d+\s*[,;/]\s*\d+/.test(query) ||
      /\b\d+(?:\.\d+)?\s+\d+(?:\.\d+)?\s+\d+(?:\.\d+)?\b/.test(query))
  ) {
    const { exact, closest, closestTotalDist } = recommendLamsahSize(measures);
    if (exact) {
      return botResponse(
        `Best chart match: size ${exact}. Confirm on the [Lamsah Mirror size chart](/assets/sizeguide.png) before purchase. Try-on is indicative only; measurements take priority.`
      );
    }
    if (closestTotalDist < 8) {
      return botResponse(
        `Closest band: ${closest}. Your measurements span ranges; choose the larger size for ease, then verify on the [size chart](/assets/sizeguide.png).`
      );
    }
    return botResponse(
      `Approximate reference: ${closest}. Recheck all three measurements against the [size chart](/assets/sizeguide.png); bands are inclusive.`
    );
  }

  if (m.includes("try on") || m.includes("try-on") || m.includes("virtual")) {
    return botResponse(
      "Use a full-length, front-facing photo in even light and a plain background. Open [Virtual Studio](/virtual-studio), upload, then select the garment. Results are approximate; use the [size chart](/assets/sizeguide.png) for final fit."
    );
  }

  if (m.includes("compare")) {
    const cleaned = query.replace(/compare/gi, " ");
    const parts = cleaned.split(/\b(?:and|vs|versus|with)\b/i).map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const a = findByTitleHint(catalog, parts[0]!);
      const b = findByTitleHint(catalog, parts[1]!);
      if (a && b) {
        const same = a.category === b.category;
        return botResponse(
          `Compared below.${same ? "" : ` Categories: ${a.category} / ${b.category}.`} Open either card for Quick Try-on. Policies and stock are on the product page, not in chat.`,
          [a, b]
        );
      }
    }
    return botResponse(
      "Name two items from the catalogue (e.g. “Compare [title A] and [title B]”). Matching uses product titles."
    );
  }

  if (m.includes("shipping") || m.includes("return")) {
    return botResponse(
      "Shipping and return terms are listed at checkout and on each product page; I don’t quote policy text here."
    );
  }

  const matches = listMatches(catalog, query);
  if (matches.length > 0) {
    const n = matches.length;
    const browse = `${markdownCategoryBrowseLinks()} · [Shop](/shop)`;
    const intro =
      n === 1
        ? `One option matches your criteria. Open the card for Quick Try-on.\n\nBrowse more: ${browse}.`
        : `${n} options below. Open a card to try on.\n\nMore: ${browse}. Adjust budget or keywords in your next message.`;
    return botResponse(intro, matches);
  }

  if (m.includes("help") || m.includes("what can you")) {
    return botResponse(
      `I recommend pieces from our catalogue by occasion and budget, map body measurements to the Lamsah chart, compare two products by name, and outline virtual try-on. Use the suggestion chips or type a specific request. Categories: ${markdownCategoryBrowseLinks()}.`
    );
  }

  if (
    /\b(measurement|measurements|bust|waist|hip|chest)\b/.test(m) &&
    !measures &&
    !hasIncompleteLabeledMeasures(query)
  ) {
    return botResponse(
      "Send chest, waist, and hips in one line (e.g. 90, 76, 98), or ask for a letter size (e.g. medium). Chart: [Lamsah Mirror size chart](/assets/sizeguide.png)."
    );
  }

  const hinted = detectCatalogCategory(query);
  const hintLine =
    hinted && BROWSE_LINK_LABEL[hinted as (typeof BROWSE_CATEGORY_ORDER)[number]]
      ? ` For ${BROWSE_LINK_LABEL[hinted as (typeof BROWSE_CATEGORY_ORDER)[number]]}, open [this Search filter](${searchUrlForCategory(hinted)}).`
      : "";
  return botResponse(
    `No matching pieces for that exact filter.${hintLine} Try a different budget or keyword, or browse by category: ${markdownCategoryBrowseLinks()}.`
  );
}

export function getFashionBotReply(userMessage: string, products: ChatCatalogProduct[]): string {
  return getFashionBotResponse(userMessage, products).text;
}
