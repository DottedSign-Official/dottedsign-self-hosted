import eventListeners from "../../../../redux/sagas/settings";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_SHARE_SIGNING_GROUP,
  POST_SHARE_SIGNING_GROUP_SUC,
  POST_SHARE_SIGNING_GROUP_FAL,
  GET_SIGNING_GROUP,
} from "../../../../constants/settingsTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toast from "../../../../constants/toast";
import * as settingsApi from "../../../../apis/settings";
jest.mock("../../../../apis/settings", () => ({
  postShareSigningGroup: jest.fn(),
}));
const worker = getWorker(eventListeners, POST_SHARE_SIGNING_GROUP);
const payload = {
  data: {
    combination_id: 1,
    users: ["a@test.com"],
  },
};
const runPostShareSigningGroupSaga = async (apiResponse) => {
  settingsApi.postShareSigningGroup.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  return runWorkerSaga(worker, payload);
};
describe("Redux-saga settings/postShareSigningGroup", () => {
  it("should call postShareSigningGroup api with the payload data", async () => {
    await runPostShareSigningGroupSaga({
      data: {},
    });
    expect(settingsApi.postShareSigningGroup).toBeCalledWith(payload.data);
  });
  it("should put success actions and refresh the list when api succeeds", async () => {
    const response = {
      data: {
        id: 1,
      },
    };
    const dispatched = await runPostShareSigningGroupSaga(response);
    expect(dispatched).toEqual([
      {
        type: POST_SHARE_SIGNING_GROUP_SUC,
        payload: response.data,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toast.postShareSigningGroupSuc,
      },
      {
        type: GET_SIGNING_GROUP,
        data: {
          page: 1,
        },
      },
    ]);
  });
  it("should put POST_SHARE_SIGNING_GROUP_FAL and commonError toast when api returns error_code", async () => {
    const [putFailed, putToast] = await runPostShareSigningGroupSaga({
      error_code: 400002,
    });
    expect(putFailed).toEqual({
      type: POST_SHARE_SIGNING_GROUP_FAL,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
  it("should put POST_SHARE_SIGNING_GROUP_FAL and commonError toast when api throws", async () => {
    settingsApi.postShareSigningGroup.mockImplementation(() =>
      Promise.reject(new Error("network error")),
    );
    const dispatched = await runWorkerSaga(worker, payload);
    expect(dispatched[0]).toEqual({
      type: POST_SHARE_SIGNING_GROUP_FAL,
    });
    expect(dispatched[1]).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
});
