export const MAX_PREFERENCES = 10;

export const sanitizePreferences = (preferences = []) => {
  if (!Array.isArray(preferences)) {
    return [];
  }

  const seen = new Set();
  const clean = [];

  for (const preference of preferences) {
    const value = String(preference || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 40);
    const key = value.toLowerCase();

    if (value.length >= 2 && !seen.has(key)) {
      seen.add(key);
      clean.push(value);
    }

    if (clean.length === MAX_PREFERENCES) {
      break;
    }
  }

  return clean;
};
