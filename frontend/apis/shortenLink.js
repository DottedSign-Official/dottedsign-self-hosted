const { URL } = require("url");

function toSitePath(target_url) {
  const url = new URL(target_url);
  if (!["http:", "https:"].includes(url.protocol)) {
    return "/404";
  }
  const path = url.pathname + url.search + url.hash;
  return `/${path.replace(/^[/\\]+/, "")}`;
}

function shortenLink({ data: paramsData }) {
  return fetch(`${process.env.BACKEND_HOST}/api/v1/shorten_link/${paramsData}`)
    .then((resp) => resp.json())
    .then((data) => {
      const {
        data: { target_url },
      } = data;
      return toSitePath(target_url);
    })
    .catch((error) => {
      console.warn(error);
      return "/404";
    });
}

module.exports = shortenLink;
