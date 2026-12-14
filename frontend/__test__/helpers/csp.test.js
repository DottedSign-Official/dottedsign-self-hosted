jest.mock("uuid", () => ({
  v4: () => "11111111-1111-1111-1111-111111111111",
}));
jest.mock("next/config", () => () => ({
  publicRuntimeConfig: { NODE_ENV: "dev" },
}));

import { getCspNonce, getCsp } from "../../helpers/csp";

describe("getCspNonce", () => {
  it("should return a base64 encoding of a uuid v4 value", () => {
    expect(getCspNonce()).toBe(
      Buffer.from("11111111-1111-1111-1111-111111111111").toString("base64"),
    );
  });
});

describe("getCsp", () => {
  it("should include the nonce in script-src and script-src-elem", () => {
    const csp = getCsp("abc123");
    expect(csp).toContain("script-src 'self' 'nonce-abc123'");
    expect(csp).toContain("script-src-elem 'self' 'nonce-abc123'");
  });

  it("should use unsafe-eval for script-src in dev mode", () => {
    const csp = getCsp("abc123");
    expect(csp).toContain("'unsafe-eval'");
  });

  it("should disallow form-action and require self for base-uri", () => {
    const csp = getCsp("abc123");
    expect(csp).toContain("form-action 'none'");
    expect(csp).toContain("base-uri 'self'");
  });

  it("should use unsafe-inline instead of unsafe-eval outside of dev mode", () => {
    jest.resetModules();
    jest.doMock("next/config", () => () => ({
      publicRuntimeConfig: { NODE_ENV: "production" },
    }));

    const { getCsp: getCspProd } = require("../../helpers/csp");
    const csp = getCspProd("xyz");

    expect(csp).toContain("'unsafe-inline'");
    expect(csp).not.toContain("'unsafe-eval'");
  });
});
