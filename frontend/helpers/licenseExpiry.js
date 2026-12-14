import moment from "moment";
import { LICENSE_EXPIRY_WARNING_DAYS } from "../constants/licenseTypes";

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const parseDateOnlyMatch = (match) => {
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
};

const parseInstant = (dateStr) => {
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const parseExpiry = (dateStr) => {
  const match = DATE_ONLY_PATTERN.exec(dateStr);
  if (match) {
    return { isDateOnly: true, date: parseDateOnlyMatch(match) };
  }
  return { isDateOnly: false, date: parseInstant(dateStr) };
};

const toDisplayDate = (dateStr) => {
  if (!dateStr) {
    return dateStr;
  }
  const { isDateOnly, date } = parseExpiry(dateStr);
  if (!date) {
    return dateStr;
  }
  return isDateOnly ? dateStr : moment(date).format("YYYY-MM-DD");
};

export const getLicenseExpiryInfo = (licenseData, now = new Date()) => {
  const starts_at = licenseData?.starts_at;
  const expires_at = licenseData?.expires_at;

  if (!expires_at) {
    return null;
  }

  const { isDateOnly, date: expiryDate } = parseExpiry(expires_at);
  if (!expiryDate) {
    return null;
  }

  let daysRemaining;

  if (isDateOnly) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    daysRemaining = Math.round((expiryDate - today) / 86400000);
  } else {
    daysRemaining = Math.floor((expiryDate - now) / 86400000);
  }

  let hintType;

  if (daysRemaining < 0) {
    hintType = "expired";
  } else if (daysRemaining === 0) {
    hintType = "warning";
  } else if (daysRemaining <= LICENSE_EXPIRY_WARNING_DAYS) {
    hintType = "warning";
  } else {
    hintType = null;
  }

  return {
    starts_at: toDisplayDate(starts_at),
    expires_at: isDateOnly
      ? expires_at
      : moment(expiryDate).format("YYYY-MM-DD"),
    hintType,
  };
};
