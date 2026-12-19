export const formatViews = (value = 0) => {
  const number = Number(value || 0);

  if (number >= 1_000_000_000) {
    return `${(number / 1_000_000_000).toFixed(1)}B views`;
  }

  if (number >= 1_000_000) {
    return `${(number / 1_000_000).toFixed(1)}M views`;
  }

  if (number >= 1_000) {
    return `${(number / 1_000).toFixed(1)}K views`;
  }

  return `${number} views`;
};

export const formatDate = (date) => {
  const timestamp = new Date(date).getTime();
  if (!date || !Number.isFinite(timestamp)) {
    return "Recently";
  }

  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
    Math.ceil((timestamp - Date.now()) / 86400000),
    "day"
  );
};

export const absoluteDate = (date) => {
  if (!date || !Number.isFinite(new Date(date).getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(date));
};
