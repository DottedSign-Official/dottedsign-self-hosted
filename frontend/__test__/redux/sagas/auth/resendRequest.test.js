import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, runWorkerSaga } from "../testUtils";
import { RESEND_REQUEST } from "../../../../constants/authTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as authApi from "../../../../apis/auth";
jest.mock("../../../../apis/auth", () => ({
  resendRequest: jest.fn(),
}));
jest.mock("../../../../apis/member", () => ({}));
const worker = getWorker(eventListeners, RESEND_REQUEST);
describe("Redux-saga auth/resendRequest", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch success toast when resendRequest succeeds", async () => {
    authApi.resendRequest.mockResolvedValue({
      data: {
        ok: true,
      },
    });
    const dispatched = await runWorkerSaga(worker);
    expect(authApi.resendRequest).toHaveBeenCalled();
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.sendRequestSuc,
      },
    ]);
  });
  it("should dispatch failed toast when resendRequest response has no data", async () => {
    authApi.resendRequest.mockResolvedValue({
      data: null,
    });
    const dispatched = await runWorkerSaga(worker);
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.sendRequestFal,
      },
    ]);
  });
  it("should dispatch failed toast when resendRequest api throws", async () => {
    authApi.resendRequest.mockRejectedValue(new Error("network error"));
    const dispatched = await runWorkerSaga(worker);
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.sendRequestFal,
      },
    ]);
  });
});
