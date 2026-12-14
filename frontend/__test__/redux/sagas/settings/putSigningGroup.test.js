import eventListeners from "../../../../redux/sagas/settings";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_SIGNING_GROUP,
  PUT_SIGNING_GROUP_SUC,
  PUT_SIGNING_GROUP_FAL,
  SET_SIGNING_GROUP_CURRENT_PAGE,
  GET_SIGNING_GROUP,
} from "../../../../constants/settingsTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toast from "../../../../constants/toast";
import * as settingsApi from "../../../../apis/settings";
import { getApiSigners } from "../../../../helpers/signingGroup";
jest.mock("../../../../apis/settings", () => ({
  putSigningGroup: jest.fn(),
}));
jest.mock("../../../../helpers/signingGroup", () => ({
  getApiSigners: jest.fn(),
}));
const worker = getWorker(eventListeners, PUT_SIGNING_GROUP);
const validStages = [
  {
    name: "stage1",
    email: "a@test.com",
  },
];
const apiStages = [
  {
    name: "stage1",
    stage_setting: {},
  },
];
beforeEach(() => {
  jest.clearAllMocks();
  getApiSigners.mockReturnValue(apiStages);
});
const runPutSigningGroupSaga = async (data, apiResponse) => {
  settingsApi.putSigningGroup.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  return runWorkerSaga(worker, {
    data,
  });
};
describe("Redux-saga settings/putSigningGroup", () => {
  it("should put PUT_SIGNING_GROUP_FAL and invalidName toast when name is missing", async () => {
    const [putFailed, putToast] = await runPutSigningGroupSaga({
      name: "",
      stages: validStages,
    });
    expect(putFailed).toEqual({
      type: PUT_SIGNING_GROUP_FAL,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.invalidName,
    });
    expect(settingsApi.putSigningGroup).not.toBeCalled();
  });
  it("should call putSigningGroup api without converting stages when stages are absent", async () => {
    await runPutSigningGroupSaga(
      {
        name: "group",
      },
      {
        data: {},
      },
    );
    expect(getApiSigners).not.toBeCalled();
    expect(settingsApi.putSigningGroup).toBeCalledWith({
      name: "group",
    });
  });
  it("should put PUT_SIGNING_GROUP_FAL and invalidSigner toast when a stage is invalid", async () => {
    const [putFailed, putToast] = await runPutSigningGroupSaga({
      name: "group",
      stages: [
        {
          name: "",
          email: "",
        },
      ],
    });
    expect(putFailed).toEqual({
      type: PUT_SIGNING_GROUP_FAL,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.invalidSigner,
    });
    expect(settingsApi.putSigningGroup).not.toBeCalled();
  });
  it("should call putSigningGroup api with converted stages when stages are present and valid", async () => {
    await runPutSigningGroupSaga(
      {
        name: "group",
        stages: validStages,
      },
      {
        data: {},
      },
    );
    expect(getApiSigners).toBeCalledWith(validStages);
    expect(settingsApi.putSigningGroup).toBeCalledWith({
      name: "group",
      stages: apiStages,
    });
  });
  it("should put success actions and refresh the list when api succeeds", async () => {
    const response = {
      data: {
        id: 1,
      },
    };
    const dispatched = await runPutSigningGroupSaga(
      {
        name: "group",
        stages: validStages,
      },
      response,
    );
    expect(dispatched).toEqual([
      {
        type: PUT_SIGNING_GROUP_SUC,
        payload: response.data,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toast.putSigningGroupSuc,
      },
      {
        type: SET_SIGNING_GROUP_CURRENT_PAGE,
        payload: 1,
      },
      {
        type: GET_SIGNING_GROUP,
        data: {
          page: 1,
        },
      },
    ]);
  });
  it("should call onCloseCache when provided and api succeeds", async () => {
    const onCloseCache = jest.fn();
    await runPutSigningGroupSaga(
      {
        name: "group",
        stages: validStages,
        onCloseCache,
      },
      {
        data: {},
      },
    );
    expect(onCloseCache).toBeCalled();
  });
  it("should put emailFormatError toast when api returns error_code 400220", async () => {
    const [, putToast] = await runPutSigningGroupSaga(
      {
        name: "group",
        stages: validStages,
      },
      {
        error_code: 400220,
      },
    );
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.emailFormatError,
    });
  });
  it("should put invalidDomain toast when api returns error_code 400201", async () => {
    const [, putToast] = await runPutSigningGroupSaga(
      {
        name: "group",
        stages: validStages,
      },
      {
        error_code: 400201,
      },
    );
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.invalidDomain,
    });
  });
  it("should put commonError toast when api returns an unmapped error_code", async () => {
    const [, putToast] = await runPutSigningGroupSaga(
      {
        name: "group",
        stages: validStages,
      },
      {
        error_code: 999999,
      },
    );
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
  it("should put PUT_SIGNING_GROUP_FAL and commonError toast when api throws", async () => {
    settingsApi.putSigningGroup.mockImplementation(() =>
      Promise.reject(new Error("network error")),
    );
    const dispatched = await runWorkerSaga(worker, {
      data: {
        name: "group",
        stages: validStages,
      },
    });
    expect(dispatched[0]).toEqual({
      type: PUT_SIGNING_GROUP_FAL,
    });
    expect(dispatched[1]).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
});
