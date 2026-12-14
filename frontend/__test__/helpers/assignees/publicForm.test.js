import { isFormSigner } from "../../../helpers/assignees/publicForm";

describe("isFormSigner", () => {
  it("should return true when signer_type is form_signer", () => {
    expect(isFormSigner({ signer_type: "form_signer" })).toBe(true);
  });

  it("should return false for other signer types", () => {
    expect(isFormSigner({ signer_type: "normal_signer" })).toBe(false);
  });
});
