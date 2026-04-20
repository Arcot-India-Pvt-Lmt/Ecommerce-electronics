function toTitleCase(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function normalizePromoText(value = "") {
  const raw = String(value || "").replace(/\*/g, "").trim();
  if (!raw) return "";

  if (/^-\d+%$/i.test(raw)) {
    return `${raw.slice(1)} off`;
  }

  if (/^\d+%$/i.test(raw)) {
    return `${raw} off`;
  }

  if (/^\d+%\s*off$/i.test(raw)) {
    return raw.replace(/off/i, "off").toLowerCase();
  }

  if (/^upto\s+/i.test(raw)) {
    return raw.replace(/^upto/i, "Up to");
  }

  const lower = raw.toLowerCase();
  const simpleBadgeValues = ["best seller", "popular", "top rated", "hot", "premium", "professional"];

  if (simpleBadgeValues.includes(lower)) {
    return toTitleCase(lower);
  }

  return raw.replace(/\s+/g, " ");
}
