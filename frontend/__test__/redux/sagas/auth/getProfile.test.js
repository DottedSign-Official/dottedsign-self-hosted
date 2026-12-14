import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_PROFILE,
  GET_PROFILE_SUC,
  GET_PROFILE_FAL,
} from "../../../../constants/authTypes";
import * as authApi from "../../../../apis/auth";
jest.mock("../../../../apis/auth", () => ({
  getProfile: jest.fn(),
}));
jest.mock("../../../../apis/member", () => ({}));
const worker = getWorker(eventListeners, GET_PROFILE);
describe("Redux-saga auth/getProfile", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch GET_PROFILE_SUC with response data when getProfile succeeds", async () => {
    authApi.getProfile.mockResolvedValue({
      data: {
        name: "Jay",
      },
    });
    const dispatched = await runWorkerSaga(worker);
    expect(authApi.getProfile).toHaveBeenCalled();
    expect(dispatched).toEqual([
      {
        type: GET_PROFILE_SUC,
        payload: {
          name: "Jay",
        },
      },
    ]);
  });
  it("should dispatch GET_PROFILE_FAL when getProfile api throws", async () => {
    authApi.getProfile.mockRejectedValue(new Error("network error"));
    const dispatched = await runWorkerSaga(worker);
    expect(dispatched).toEqual([
      {
        type: GET_PROFILE_FAL,
      },
    ]);
  });
});
