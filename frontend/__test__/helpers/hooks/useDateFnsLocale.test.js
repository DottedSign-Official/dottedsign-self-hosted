import { renderHook } from "@testing-library/react";
import { enUS, zhTW, ja } from "date-fns/locale";
import useDateFnsLocale from "../../../helpers/hooks/useDateFnsLocale";

const mockUseTranslation = jest.fn();
jest.mock("next-i18next", () => ({
  useTranslation: () => mockUseTranslation(),
}));

describe("useDateFnsLocale", () => {
  it("should return the matching locale for a supported hyphenated language code", () => {
    mockUseTranslation.mockReturnValue({ i18n: { language: "zh-tw" } });
    const { result } = renderHook(() => useDateFnsLocale());
    expect(result.current.currentLocale).toBe(zhTW);
  });

  it("should return the matching locale for a supported plain language code", () => {
    mockUseTranslation.mockReturnValue({ i18n: { language: "ja" } });
    const { result } = renderHook(() => useDateFnsLocale());
    expect(result.current.currentLocale).toBe(ja);
  });

  it("should fall back to enUS for an unsupported language", () => {
    mockUseTranslation.mockReturnValue({ i18n: { language: "xx" } });
    const { result } = renderHook(() => useDateFnsLocale());
    expect(result.current.currentLocale).toBe(enUS);
  });
});
