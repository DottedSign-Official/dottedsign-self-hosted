import eventListeners from "../../../../redux/sagas/settings";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  DEL_SIGNING_GROUP,
  DEL_SIGNING_GROUP_SUC,
  DEL_SIGNING_GROUP_FAL,
  GET_SIGNING_GROUP,
} from "../../../../constants/settingsTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toast from "../../../../constants/toast";
import * as settingsApi from "../../../../apis/settings";
jest.mock("../../../../apis/settings", () => ({
  delSigningGroup: jest.fn(),
}));
const worker = getWorker(eventListeners, DEL_SIGNING_GROUP);
const payload = {
  data: {
    combination_id: 1,
  },
};
const runDelSigningGroupSaga = async (apiResponse) => {
  settingsApi.delSigningGroup.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  return runWorkerSaga(worker, payload);
};
describe("Redux-saga settings/delSigningGroup", () => {
  it("should call delSigningGroup api with the payload data", async () => {
    await runDelSigningGroupSaga({
      data: {},
    });
    expect(settingsApi.delSigningGroup).toBeCalledWith(payload.data);
  });
  it("should put success actions and refresh the list when api succeeds", async () => {
    const response = {
      data: {
        id: 1,
      },
    };
    const dispatched = await runDelSigningGroupSaga(response);
    expect(dispatched).toEqual([
      {
        type: DEL_SIGNING_GROUP_SUC,
        payload: response.data,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toast.delSigningGroupSuc,
      },
      {
        type: GET_SIGNING_GROUP,
        data: {
          page: 1,
        },
      },
    ]);
  });
  it("should put DEL_SIGNING_GROUP_FAL and commonError toast when api returns error_code", async () => {
    const [putFailed, putToast] = await runDelSigningGroupSaga({
      error_code: 400002,
    });
    expect(putFailed).toEqual({
      type: DEL_SIGNING_GROUP_FAL,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
  it("should put DEL_SIGNING_GROUP_FAL and commonError toast when api throws", async () => {
    settingsApi.delSigningGroup.mockImplementation(() =>
      Promise.reject(new Error("network error")),
    );
    const dispatched = await runWorkerSaga(worker, payload);
    expect(dispatched[0]).toEqual({
      type: DEL_SIGNING_GROUP_FAL,
    });
    expect(dispatched[1]).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
});
