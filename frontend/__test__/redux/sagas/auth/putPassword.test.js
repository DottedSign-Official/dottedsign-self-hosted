import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, respondTo, runWorkerSaga } from "../testUtils";
import {
  PUT_PASSWORD,
  PUT_PASSWORD_SUC,
  PUT_PASSWORD_FAL,
} from "../../../../constants/authTypes";
import {
  CLOSE_MODAL,
  CLOSE_TOAST,
  OPEN_MODAL,
  OPEN_TOAST,
} from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import { MODAL_TYPE } from "../../../../constants/constants";
import * as authApi from "../../../../apis/auth";
jest.mock("../../../../apis/auth", () => ({
  putPassword: jest.fn(),
}));
jest.mock("../../../../apis/member", () => ({}));
const worker = getWorker(eventListeners, PUT_PASSWORD);
const passwords = {
  old_password: "old",
  password: "new",
  password_confirmation: "new",
};
describe("Redux-saga auth/putPassword", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch success actions when putPassword succeeds", async () => {
    authApi.putPassword.mockResolvedValue({
      data: {
        ok: true,
      },
    });
    const dispatched = await runWorkerSaga(worker, {
      passwords,
    });
    expect(authApi.putPassword).toHaveBeenCalledWith(passwords);
    expect(dispatched).toEqual([
      {
        type: PUT_PASSWORD_SUC,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.updatePasswordSuc,
      },
    ]);
  });
  it("should dispatch generic failed toast when putPassword response has no data", async () => {
    authApi.putPassword.mockResolvedValue({
      data: null,
    });
    const dispatched = await runWorkerSaga(
      worker,
      {
        passwords,
      },
      {
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );
    expect(dispatched).toEqual([
      {
        type: PUT_PASSWORD_FAL,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.updatePasswordFal,
      },
      {
        type: OPEN_MODAL,
        payload: {
          modalType: MODAL_TYPE.accountChangePassword,
          modalData: {
            oldPassword: passwords.old_password,
            password: passwords.password,
            passwordConfirm: passwords.password_confirmation,
            errors: {},
          },
        },
      },
    ]);
  });
  it.each([
    [401209, "updatePasswordFalInconsistent"],
    [401210, "updatePasswordFalTheSame"],
    [401204, "updatePasswordFalWrong"],
  ])(
    "should dispatch matching toast for error_code %s",
    async (error_code, toastKey) => {
      authApi.putPassword.mockRejectedValue({
        error_code,
      });
      const dispatched = await runWorkerSaga(
        worker,
        {
          passwords,
        },
        {
          onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
        },
      );
      expect(dispatched).toEqual([
        {
          type: PUT_PASSWORD_FAL,
        },
        {
          type: CLOSE_MODAL,
        },
        {
          type: OPEN_TOAST,
          payload: toastStatus[toastKey],
        },
        {
          type: OPEN_MODAL,
          payload: {
            modalType: MODAL_TYPE.accountChangePassword,
            modalData: {
              oldPassword: passwords.old_password,
              password: passwords.password,
              passwordConfirm: passwords.password_confirmation,
              errors: expect.any(Object),
            },
          },
        },
      ]);
    },
  );
});
