const Tokens = require("csrf");
const getCSRFMiddleware = require("../../../helpers/csrf/server");

const makeReq = ({ cookies = {}, method = "POST", ...rest } = {}) => ({
  cookies,
  method,
  body: {},
  query: {},
  headers: {},
  ...rest,
});

const makeRes = () => {
  const headers = {};
  return {
    getHeader: (key) => headers[key],
    setHeader: (key, value) => {
      headers[key] = value;
    },
    headers,
  };
};

describe("getCSRFMiddleware", () => {
  it("should issue a secret cookie with maxAge matching expires when no secret cookie exists", () => {
    const middleware = getCSRFMiddleware();
    const req = makeReq({ method: "GET" });
    const res = makeRes();
    const next = jest.fn();

    const before = Date.now();
    middleware(req, res, next);

    const setCookieHeader = res.getHeader("set-cookie");
    expect(setCookieHeader).toBeDefined();
    const cookieString = [].concat(setCookieHeader)[0];

    const maxAgeMatch = cookieString.match(/Max-Age=(\d+)/i);
    const expiresMatch = cookieString.match(/Expires=([^;]+)/i);
    expect(maxAgeMatch).not.toBeNull();
    expect(expiresMatch).not.toBeNull();

    const maxAgeSeconds = Number(maxAgeMatch[1]);
    const expiresMs = new Date(expiresMatch[1]).getTime();
    expect(Math.abs(expiresMs - before - maxAgeSeconds * 1000)).toBeLessThan(
      2000,
    );

    expect(next).toHaveBeenCalledWith();
  });

  it("should skip token verification for ignored methods and let req.csrfToken create a token", () => {
    const middleware = getCSRFMiddleware();
    const req = makeReq({ method: "GET" });
    const res = makeRes();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(typeof req.csrfToken()).toBe("string");
  });

  it("should call next with a 403 EBADCSRFTOKEN error when the token is missing on a mutating request", () => {
    const tokens = new Tokens();
    const secret = tokens.secretSync();
    const middleware = getCSRFMiddleware();
    const req = makeReq({ method: "POST", cookies: { _csrf: secret } });
    const res = makeRes();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ status: 403, code: "EBADCSRFTOKEN" }),
    );
  });

  it("should call next without an error when a valid token is provided for a mutating request", () => {
    const tokens = new Tokens();
    const secret = tokens.secretSync();
    const token = tokens.create(secret);
    const middleware = getCSRFMiddleware();
    const req = makeReq({
      method: "POST",
      cookies: { _csrf: secret },
      body: { _csrf: token },
    });
    const res = makeRes();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(res.getHeader("set-cookie")).toBeUndefined();
  });
});
