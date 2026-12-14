import signPanel from "../../../redux/reducers/signPanel";
import {
  SAVE_SIGN_SUC,
  SAVE_SIGN_GUEST_SUC,
} from "../../../constants/signTypes";
import {
  SET_MOBILE_PANEL_URL,
  SET_MOBILE_PANEL_URL_SUC,
  SET_MOBILE_PANEL_URL_FAL,
  SET_PANEL_STATE,
  PANEL_STAGE,
} from "../../../constants/signPanelTypes";

describe("signPanel reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = signPanel(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.qrcodeURL).toBeNull();
    expect(state.state).toBe(PANEL_STAGE.SIGN_BROAD);
  });

  it("should set isLoading true on SET_MOBILE_PANEL_URL", () => {
    expect(signPanel(undefined, { type: SET_MOBILE_PANEL_URL }).isLoading).toBe(
      true,
    );
  });

  it("should set qrcodeURL and stop loading on SET_MOBILE_PANEL_URL_SUC", () => {
    const state = signPanel(undefined, {
      type: SET_MOBILE_PANEL_URL_SUC,
      payload: { qrcodeURL: "http://qr" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.qrcodeURL).toBe("http://qr");
  });

  it("should set isLoading false on SET_MOBILE_PANEL_URL_FAL", () => {
    expect(
      signPanel(undefined, { type: SET_MOBILE_PANEL_URL_FAL }).isLoading,
    ).toBe(false);
  });

  it("should set state from action.data on SET_PANEL_STATE", () => {
    const state = signPanel(undefined, {
      type: SET_PANEL_STATE,
      data: PANEL_STAGE.SIGNATURE,
    });
    expect(state.state).toBe(PANEL_STAGE.SIGNATURE);
  });

  it("should set remoteSignatureId on SAVE_SIGN_SUC", () => {
    const state = signPanel(undefined, {
      type: SAVE_SIGN_SUC,
      payload: { id: "sig-1" },
    });
    expect(state.remoteSignatureId).toBe("sig-1");
  });

  it("should set remoteGuestSignature on SAVE_SIGN_GUEST_SUC", () => {
    const state = signPanel(undefined, {
      type: SAVE_SIGN_GUEST_SUC,
      payload: { guestSignature: "guest-1" },
    });
    expect(state.remoteGuestSignature).toBe("guest-1");
  });
});
