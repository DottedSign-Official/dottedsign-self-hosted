import eventListeners from "../../../../redux/sagas/settings";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_SIGNING_GROUP,
  GET_SIGNING_GROUP_SUC,
  GET_SIGNING_GROUP_FAL,
} from "../../../../constants/settingsTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toast from "../../../../constants/toast";
import * as settingsApi from "../../../../apis/settings";
jest.mock("../../../../apis/settings", () => ({
  getSigningGroup: jest.fn(),
}));
const worker = getWorker(eventListeners, GET_SIGNING_GROUP);
const payload = {
  data: {
    page: 1,
  },
};
const runGetSigningGroupSaga = async (apiResponse) => {
  settingsApi.getSigningGroup.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  return runWorkerSaga(worker, payload);
};
describe("Redux-saga settings/getSigningGroup", () => {
  it("should call getSigningGroup api with the payload data", async () => {
    await runGetSigningGroupSaga({
      data: {},
    });
    expect(settingsApi.getSigningGroup).toBeCalledWith(payload.data);
  });
  it("should put GET_SIGNING_GROUP_SUC with normalized combinations on success", async () => {
    const response = {
      data: {
        combinations: [
          {
            id: 1,
            details: [
              {
                stage_id: 10,
                name: "a",
              },
              {
                stage_id: 11,
                name: "b",
              },
            ],
          },
        ],
      },
    };
    const [putSuccess] = await runGetSigningGroupSaga(response);
    expect(putSuccess).toEqual({
      type: GET_SIGNING_GROUP_SUC,
      payload: {
        ...response.data,
        combinations: [
          {
            id: 1,
            details: [
              {
                stage_id: 10,
                name: "a",
                key: 0,
                uid: 10,
              },
              {
                stage_id: 11,
                name: "b",
                key: 1,
                uid: 11,
              },
            ],
          },
        ],
      },
    });
  });
  it("should put GET_SIGNING_GROUP_SUC with empty combinations when response has none", async () => {
    const response = {
      data: {},
    };
    const [putSuccess] = await runGetSigningGroupSaga(response);
    expect(putSuccess).toEqual({
      type: GET_SIGNING_GROUP_SUC,
      payload: {
        combinations: [],
      },
    });
  });
  it("should put GET_SIGNING_GROUP_FAL and open common error toast when api returns error_code", async () => {
    const [putFailed, putToast] = await runGetSigningGroupSaga({
      error_code: 400002,
    });
    expect(putFailed).toEqual({
      type: GET_SIGNING_GROUP_FAL,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
  it("should put GET_SIGNING_GROUP_FAL and open common error toast when api throws", async () => {
    settingsApi.getSigningGroup.mockImplementation(() =>
      Promise.reject(new Error("network error")),
    );
    const dispatched = await runWorkerSaga(worker, payload);
    expect(dispatched[0]).toEqual({
      type: GET_SIGNING_GROUP_FAL,
    });
    expect(dispatched[1]).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
});
