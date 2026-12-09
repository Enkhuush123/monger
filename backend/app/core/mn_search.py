import re
from typing import List, Optional, Set

CYRILLIC_TO_LATIN = {
    "а": "a",
    "б": "b",
    "в": "v",
    "г": "g",
    "д": "d",
    "е": "e",
    "ё": "yo",
    "ж": "j",
    "з": "z",
    "и": "i",
    "й": "i",
    "к": "k",
    "л": "l",
    "м": "m",
    "н": "n",
    "о": "o",
    "ө": "o",
    "п": "p",
    "р": "r",
    "с": "s",
    "т": "t",
    "у": "u",
    "ү": "u",
    "ф": "f",
    "х": "h",
    "ц": "ts",
    "ч": "ch",
    "ш": "sh",
    "щ": "sh",
    "ъ": "",
    "ы": "i",
    "ь": "",
    "э": "e",
    "ю": "yu",
    "я": "ya",
}


def _normalize_latin_spelling(text: str) -> str:
    s = text.lower()
    s = s.replace("kh", "h")
    s = s.replace("zh", "j")
    s = s.replace("ph", "f")
    s = s.replace("w", "v")
    s = s.replace("q", "k")
    s = s.replace("x", "h")
    s = re.sub(r"c(?!h)", "k", s)
    s = re.sub(r"y(?![aeiou])", "i", s)
    return s


def to_mn_canonical(text: str) -> str:
    if not text:
        return ""
    lowered = text.lower()
    transliterated = "".join(CYRILLIC_TO_LATIN.get(ch, ch) for ch in lowered)
    normalized = _normalize_latin_spelling(transliterated)
    cleaned = re.sub(r"[^a-z0-9]+", " ", normalized)
    return re.sub(r"\s+", " ", cleaned).strip()


def to_mn_loose(text: str) -> str:
    canonical = to_mn_canonical(text)
    if not canonical:
        return ""
    return re.sub(r"(.)\1+", r"\1", canonical)


def _collapse_repeats(s: str) -> str:
    return re.sub(r"(.)\1+", r"\1", s)


def _query_variants(token: str) -> List[str]:
    raw = (token or "").strip().lower()
    if not raw:
        return []

    variants: Set[str] = set()
    candidates = [raw]

    if "v" in raw or "w" in raw:
        candidates.append(raw.replace("v", "u").replace("w", "u"))

    if re.search(r"c(?!h)", raw):
        candidates.append(re.sub(r"c(?!h)", "ts", raw))
        candidates.append(re.sub(r"c(?!h)", "ch", raw))
        candidates.append(re.sub(r"c(?!h)", "s", raw))

    if "k" in raw and "kh" not in raw:
        candidates.append(raw.replace("k", "h"))

    for cand in candidates:
        c_form = to_mn_canonical(cand)
        l_form = to_mn_loose(cand)
        if c_form:
            variants.add(c_form)
            variants.add(c_form.replace(" ", ""))
        if l_form:
            variants.add(l_form)
            variants.add(l_form.replace(" ", ""))

    return [v for v in variants if v]


def _field_forms(fields: List[Optional[str]]) -> tuple[str, str, str, str, str]:
    joined = " ".join(f for f in fields if f)
    raw_lower = joined.lower()
    canonical = to_mn_canonical(joined)
    loose = _collapse_repeats(canonical)
    nospace = loose.replace(" ", "")
    nospace_soft = re.sub(r"ng", "n", nospace)
    return raw_lower, canonical, loose, nospace, nospace_soft


def _token_matches_forms(raw_tok: str, tok_variants: List[str], forms: tuple[str, str, str, str, str]) -> bool:
    raw_lower, canonical, loose, nospace, nospace_soft = forms
    if raw_tok and raw_tok in raw_lower:
        return True
    for var in tok_variants:
        if var in canonical or var in loose or var in nospace or var in nospace_soft:
            return True
    return False


def matches_mn_query(fields: List[Optional[str]], query: str) -> bool:
    q = (query or "").strip()
    if not q:
        return True

    tokens = [t for t in re.split(r"\s+", q) if t]
    if not tokens:
        return True

    forms = _field_forms(fields)
    for tok in tokens:
        raw_tok = tok.lower()
        variants = _query_variants(tok)
        if not _token_matches_forms(raw_tok, variants, forms):
            return False
    return True


def score_mn_query(
    primary_fields: List[Optional[str]],
    secondary_fields: List[Optional[str]],
    query: str,
) -> int:
    q = (query or "").strip()
    if not q:
        return 1

    all_fields = [*primary_fields, *secondary_fields]
    if not matches_mn_query(all_fields, q):
        return 0

    primary_forms = _field_forms(primary_fields)
    secondary_forms = _field_forms(secondary_fields)
    tokens = [t for t in re.split(r"\s+", q) if t]

    score = 1
    phrase_variants = _query_variants(q)
    if _token_matches_forms(q.lower(), phrase_variants, primary_forms):
        score += 20
    elif _token_matches_forms(q.lower(), phrase_variants, secondary_forms):
        score += 6

    for tok in tokens:
        raw_tok = tok.lower()
        variants = _query_variants(tok)
        if _token_matches_forms(raw_tok, variants, primary_forms):
            score += 10
        elif _token_matches_forms(raw_tok, variants, secondary_forms):
            score += 3

    return score
