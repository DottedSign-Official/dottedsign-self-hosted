import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, respondTo, runWorkerSaga } from "../testUtils";
import { SET_USER, PUT_USER_LANGUAGE } from "../../../../constants/authTypes";
import {
  CLOSE_MODAL,
  CLOSE_TOAST,
  OPEN_TOAST,
} from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as authApi from "../../../../apis/auth";
jest.mock("../../../../apis/auth", () => ({
  putUser: jest.fn(),
}));
jest.mock("../../../../apis/member", () => ({}));
const worker = getWorker(eventListeners, PUT_USER_LANGUAGE);
describe("Redux-saga auth/putUserLanguage", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch SET_USER when putUser succeeds", async () => {
    authApi.putUser.mockResolvedValue({
      data: {
        lang: "zh",
      },
    });
    const dispatched = await runWorkerSaga(worker, {
      user: {
        lang: "zh",
      },
    });
    expect(authApi.putUser).toHaveBeenCalledWith({
      lang: "zh",
    });
    expect(dispatched).toEqual([
      {
        type: SET_USER,
        payload: {
          user: {
            lang: "zh",
          },
        },
      },
    ]);
  });
  it("should dispatch failed toast when putUser response has no data", async () => {
    authApi.putUser.mockResolvedValue({
      data: null,
    });
    const dispatched = await runWorkerSaga(
      worker,
      {
        user: {
          lang: "zh",
        },
      },
      {
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );
    expect(dispatched).toEqual([
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.accountUpdateFal,
      },
    ]);
  });
});
