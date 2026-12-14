import { getLicenseExpiryInfo } from "../../helpers/licenseExpiry";

describe("getLicenseExpiryInfo", () => {
  it("should return null when expires_at is missing", () => {
    expect(getLicenseExpiryInfo({ starts_at: "2024-01-01" })).toBeNull();
  });

  it("should return null when expires_at cannot be parsed as a date", () => {
    expect(getLicenseExpiryInfo({ expires_at: "not-a-real-date" })).toBeNull();
  });

  it("should mark a date-only expiry within the warning window as warning", () => {
    const now = new Date(2024, 0, 10);
    const info = getLicenseExpiryInfo({ expires_at: "2024-01-17" }, now);

    expect(info.hintType).toBe("warning");
    expect(info.expires_at).toBe("2024-01-17");
  });

  it("should mark a date-only expiry beyond the warning window as no hint", () => {
    const now = new Date(2024, 0, 10);
    const info = getLicenseExpiryInfo({ expires_at: "2024-01-18" }, now);

    expect(info.hintType).toBeNull();
  });

  it("should mark a past date-only expiry as expired", () => {
    const now = new Date(2024, 0, 10);
    const info = getLicenseExpiryInfo({ expires_at: "2024-01-05" }, now);

    expect(info.hintType).toBe("expired");
  });

  it("should mark a date-only expiry that is today as warning", () => {
    const now = new Date(2024, 0, 10);
    const info = getLicenseExpiryInfo({ expires_at: "2024-01-10" }, now);

    expect(info.hintType).toBe("warning");
  });

  it("should keep a date-only starts_at unchanged and format an instant expires_at", () => {
    const now = new Date(2024, 0, 1);
    const info = getLicenseExpiryInfo(
      {
        starts_at: "2024-01-01",
        expires_at: "2024-06-15T10:00:00.000Z",
      },
      now,
    );

    expect(info.starts_at).toBe("2024-01-01");
    expect(info.hintType).toBeNull();
    expect(info.expires_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("should format an instant starts_at using moment", () => {
    const now = new Date(2024, 0, 1);
    const info = getLicenseExpiryInfo(
      {
        starts_at: "2024-01-01T10:00:00.000Z",
        expires_at: "2024-06-15T10:00:00.000Z",
      },
      now,
    );

    expect(info.starts_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("should mark an instant expiry far in the future as no hint and far in the past as expired", () => {
    const now = new Date(2024, 0, 1);
    const future = getLicenseExpiryInfo(
      { expires_at: "2024-06-15T00:00:00.000Z" },
      now,
    );
    const past = getLicenseExpiryInfo(
      { expires_at: "2023-01-01T00:00:00.000Z" },
      now,
    );

    expect(future.hintType).toBeNull();
    expect(past.hintType).toBe("expired");
  });
});
