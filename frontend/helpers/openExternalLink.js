const openExternalLink = (link) => {
  if (typeof link !== "string" || !link.trim()) {
    return;
  }
  let url;
  try {
    url = new URL(link);
  } catch {
    return;
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    return;
  }
  window.open(url.href, "_blank", "noopener,noreferrer");
};

export default openExternalLink;
