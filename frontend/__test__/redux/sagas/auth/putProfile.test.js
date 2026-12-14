import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_PROFILE,
  PUT_PROFILE_SUC,
  PUT_PROFILE_FAL,
  GET_PROFILE,
} from "../../../../constants/authTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as authApi from "../../../../apis/auth";
jest.mock("../../../../apis/auth", () => ({
  putProfile: jest.fn(),
}));
jest.mock("../../../../apis/member", () => ({}));
const worker = getWorker(eventListeners, PUT_PROFILE);
const profile = {
  company: "Kdan",
};
describe("Redux-saga auth/putProfile", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch success actions and refetch profile when putProfile succeeds", async () => {
    authApi.putProfile.mockResolvedValue({
      data: {
        ok: true,
      },
    });
    const dispatched = await runWorkerSaga(worker, {
      profile,
    });
    expect(authApi.putProfile).toHaveBeenCalledWith(profile);
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.profileUpdateSuc,
      },
      {
        type: PUT_PROFILE_SUC,
      },
      {
        type: GET_PROFILE,
      },
    ]);
  });
  it("should dispatch failed actions when putProfile api throws", async () => {
    authApi.putProfile.mockRejectedValue(new Error("network error"));
    const dispatched = await runWorkerSaga(worker, {
      profile,
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.profileUpdateFal,
      },
      {
        type: PUT_PROFILE_FAL,
      },
    ]);
  });
});
