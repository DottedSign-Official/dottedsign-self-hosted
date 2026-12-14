const { serialize } = require("cookie");
const Tokens = require("csrf");

const tokens = new Tokens();

const COOKIE_KEY = "_csrf";
const COOKIE_OPTIONS = {
  path: "/",
  expires: new Date(Date.now() + 60000 * 1000),
  maxAge: 60000,
  httpOnly: true,
  sameSite: "strict",
};
const IGNORED_METHODS = { GET: true, HEAD: true, OPTIONS: true };

const setSecretCookie = (res, secret) => {
  const data = serialize(COOKIE_KEY, secret, COOKIE_OPTIONS);
  const prev = res.getHeader("set-cookie") || [];
  const header = Array.isArray(prev) ? prev.concat(data) : [prev, data];
  res.setHeader("set-cookie", header);
};

const getValueFromRequest = (req) =>
  (req.body && req.body._csrf) ||
  (req.query && req.query._csrf) ||
  req.headers["csrf-token"] ||
  req.headers["xsrf-token"] ||
  req.headers["x-csrf-token"] ||
  req.headers["x-xsrf-token"];

const getCSRFMiddleware = () => {
  return (req, res, next) => {
    let secret = req.cookies && req.cookies[COOKIE_KEY];
    let token;

    req.csrfToken = () => {
      if (!token) {
        token = tokens.create(secret);
      }
      return token;
    };

    if (!secret) {
      secret = tokens.secretSync();
      setSecretCookie(res, secret);
    }

    if (
      !IGNORED_METHODS[req.method] &&
      !tokens.verify(secret, getValueFromRequest(req))
    ) {
      const err = new Error("invalid csrf token");
      err.status = 403;
      err.code = "EBADCSRFTOKEN";
      next(err);
      return;
    }

    next();
  };
};

module.exports = getCSRFMiddleware;
