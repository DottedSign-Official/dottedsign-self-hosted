import login from "../../../redux/reducers/login";
import {
  LOGIN,
  LOGIN_SUC,
  LOGIN_FAL,
  REGISTER,
  REGISTER_SUC,
  REGISTER_FAL,
  FORGET_PWD,
  FORGET_PWD_SUC,
  FORGET_PWD_FAL,
  RESET_PWD,
  RESET_PWD_SUC,
  RESET_PWD_FAL,
  SET_MODE,
} from "../../../constants/loginTypes";
import { LOGIN_STATE } from "../../../constants/constants";

describe("login reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = login(undefined, { type: "@@INIT" });
    expect(state.mode).toBe(LOGIN_STATE.ACCOUNT);
    expect(state.isLoading).toBe(false);
  });

  it.each([[LOGIN], [REGISTER], [FORGET_PWD], [RESET_PWD]])(
    "should set isLoading true on %s",
    (type) => {
      expect(login(undefined, { type }).isLoading).toBe(true);
    },
  );

  it.each([[LOGIN_FAL], [REGISTER_FAL], [FORGET_PWD_FAL], [RESET_PWD_FAL]])(
    "should set isLoading false on %s",
    (type) => {
      expect(login(undefined, { type }).isLoading).toBe(false);
    },
  );

  it("should set mode to LOGIN and stop loading on LOGIN_SUC", () => {
    const state = login(undefined, { type: LOGIN_SUC });
    expect(state.mode).toBe(LOGIN_STATE.LOGIN);
    expect(state.isLoading).toBe(false);
  });

  it("should set mode to FORGET_MAIL_SEND_SUC on FORGET_PWD_SUC", () => {
    const state = login(undefined, { type: FORGET_PWD_SUC });
    expect(state.mode).toBe(LOGIN_STATE.FORGET_MAIL_SEND_SUC);
  });

  it("should set mode to SIGNUP_SUC on REGISTER_SUC", () => {
    const state = login(undefined, { type: REGISTER_SUC });
    expect(state.mode).toBe(LOGIN_STATE.SIGNUP_SUC);
  });

  it("should set mode to RESET_PWD_SUC on RESET_PWD_SUC", () => {
    const state = login(undefined, { type: RESET_PWD_SUC });
    expect(state.mode).toBe(LOGIN_STATE.RESET_PWD_SUC);
  });

  it("should set mode from action.data on SET_MODE", () => {
    const state = login(undefined, { type: SET_MODE, data: "custom-mode" });
    expect(state.mode).toBe("custom-mode");
  });
});
