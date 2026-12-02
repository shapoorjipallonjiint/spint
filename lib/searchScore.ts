// Site search ranking, shared by the website search and the CMS search palette. Runs in the browser over the small
// index from /api/search-index (or /api/admin/search-index), so results update instantly while typing.
// The scoring rules are the ones the old /api/search route used, unchanged:
// - text is lowercased, accents and punctuation removed, split into words; English and Arabic are both matched
// - a field scores 180 for an exact match, 150 when it contains the whole query, otherwise word by word
//   (exact 1, prefix / contained 0.94, near prefix 0.88, plural / root 0.82, 1 typo 0.78, 2 typos 0.64)
// - an entry scores its best field x that field's weight
// - minimum score: 100 for one short word (<= 4 letters), 85 for one longer word, 90 for several words, and at least
//   75% of the query words must match

export type SearchType = "page" | "project" | "service" | "news" | "section";

// matchable text + its weight
export type SearchField = [text: string, weight: number];

export type SearchEntry = {
    type: SearchType;
    title: string;
    title_ar?: string;
    // website path in its English form (LangLink / searchHref add /ar), or the CMS path in the admin index
    href: string;
    fields: SearchField[];
    // admin index only: hidden on the website
    isHidden?: boolean;
};

const MIN_MULTI_TOKEN_MATCH_COVERAGE = 0.75;
const MIN_SCORE_SINGLE_TOKEN_SHORT = 100;
const MIN_SCORE_SINGLE_TOKEN = 85;
const MIN_SCORE_MULTI_TOKEN = 90;

export const normalizeText = (value: unknown) =>
    String(value ?? "")
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();

const tokenize = (value: string) => value.split(" ").filter(Boolean);

const isScoreEligible = (queryTokens: string[], score: number) => {
    if (!queryTokens.length) return false;
    if (queryTokens.length === 1) {
        return queryTokens[0].length <= 4 ? score >= MIN_SCORE_SINGLE_TOKEN_SHORT : score >= MIN_SCORE_SINGLE_TOKEN;
    }
    return score >= MIN_SCORE_MULTI_TOKEN;
};

const levenshteinDistance = (a: string, b: string) => {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;

    const prev = Array.from({ length: b.length + 1 }, (_, i) => i);

    for (let i = 1; i <= a.length; i += 1) {
        let diagonal = prev[0];
        prev[0] = i;

        for (let j = 1; j <= b.length; j += 1) {
            const upper = prev[j];
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + cost);
            diagonal = upper;
        }
    }

    return prev[b.length];
};

const tokenSimilarity = (queryToken: string, candidateToken: string) => {
    if (!queryToken || !candidateToken) return 0;
    if (queryToken === candidateToken) return 1;
    if (candidateToken.startsWith(queryToken) || candidateToken.includes(queryToken)) return 0.94;
    // query word contains the field word (e.g. "hospitals" -> "hospital"); the field word must be nearly as long,
    // otherwise filler words like "a" / "at" inside "damac" matched almost every project
    if (
        queryToken.length >= 4 &&
        candidateToken.length >= 4 &&
        queryToken.length - candidateToken.length <= 2 &&
        queryToken.includes(candidateToken)
    ) return 0.82;
    if (queryToken.length >= 4 && candidateToken.length > queryToken.length) {
        const candidatePrefix = candidateToken.slice(0, queryToken.length);
        const prefixDistance = levenshteinDistance(queryToken, candidatePrefix);
        if (prefixDistance <= 1) return 0.88;
    }

    const maxEdits = queryToken.length >= 8 ? 2 : queryToken.length >= 5 ? 1 : 0;
    if (maxEdits === 0 || Math.abs(queryToken.length - candidateToken.length) > maxEdits) return 0;

    const distance = levenshteinDistance(queryToken, candidateToken);
    if (distance > maxEdits) return 0;

    return distance === 1 ? 0.78 : 0.64;
};

// a field already run through normalizeText, with its words
type PreparedField = { text: string; tokens: string[]; weight: number };
export type PreparedEntry = SearchEntry & { prepared: PreparedField[] };

const scoreField = (query: string, queryTokens: string[], field: PreparedField) => {
    const normalizedField = field.text;
    if (!query || !normalizedField) return 0;

    if (normalizedField === query) return 180;
    if (normalizedField.includes(query)) return 150;

    const fieldTokens = field.tokens;
    if (!queryTokens.length || !fieldTokens.length) return 0;

    let matchedTokens = 0;
    let score = 0;

    for (const queryToken of queryTokens) {
        let bestTokenScore = 0;

        for (const fieldToken of fieldTokens) {
            bestTokenScore = Math.max(bestTokenScore, tokenSimilarity(queryToken, fieldToken));
            if (bestTokenScore === 1) break;
        }

        if (bestTokenScore > 0) {
            matchedTokens += 1;
            score += bestTokenScore;
        }
    }

    const coverage = matchedTokens / queryTokens.length;
    if (queryTokens.length > 1 && coverage < MIN_MULTI_TOKEN_MATCH_COVERAGE) return 0;
    if (queryTokens.length === 1 && coverage === 0) return 0;

    const orderBonus = queryTokens.every((token) => normalizedField.includes(token)) ? 12 : 0;
    return Math.round(coverage * 100 + score * 20 + orderBonus);
};

// normalize every field once when the index loads, not on every keystroke
export const prepareEntries = (entries: SearchEntry[]): PreparedEntry[] =>
    entries.map((entry) => ({
        ...entry,
        prepared: entry.fields
            .map(([value, weight]) => {
                const text = normalizeText(value);
                return { text, tokens: tokenize(text), weight };
            })
            .filter((field) => field.text),
    }));

export const MAX_SEARCH_RESULTS = 20;

// best matches first; ties keep the index order (projects, press releases, services, pages)
export const searchEntries = (entries: PreparedEntry[], rawQuery: string, limit = MAX_SEARCH_RESULTS): PreparedEntry[] => {
    const query = normalizeText(rawQuery);
    if (!query) return [];
    const queryTokens = tokenize(query);

    const scored: { score: number; index: number; entry: PreparedEntry }[] = [];
    entries.forEach((entry, index) => {
        const score = entry.prepared.reduce((best, field) => Math.max(best, scoreField(query, queryTokens, field) * field.weight), 0);
        if (isScoreEligible(queryTokens, score)) scored.push({ score, index, entry });
    });

    return scored
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .slice(0, limit)
        .map((item) => item.entry);
};
