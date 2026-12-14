import eventListeners from "../../../../redux/sagas/settings";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_SIGNING_GROUP,
  POST_SIGNING_GROUP_SUC,
  POST_SIGNING_GROUP_FAL,
  GET_SIGNING_GROUP,
} from "../../../../constants/settingsTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toast from "../../../../constants/toast";
import * as settingsApi from "../../../../apis/settings";
import { getApiSigners } from "../../../../helpers/signingGroup";
jest.mock("../../../../apis/settings", () => ({
  postSigningGroup: jest.fn(),
}));
jest.mock("../../../../helpers/signingGroup", () => ({
  getApiSigners: jest.fn(),
}));
const worker = getWorker(eventListeners, POST_SIGNING_GROUP);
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
const basePayload = {
  data: {
    name: "group name",
    stages: validStages,
  },
};
beforeEach(() => {
  jest.clearAllMocks();
  getApiSigners.mockReturnValue(apiStages);
});
const runPostSigningGroupSaga = async (data, apiResponse) => {
  settingsApi.postSigningGroup.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  return runWorkerSaga(worker, {
    data,
  });
};
describe("Redux-saga settings/postSigningGroup", () => {
  it("should put POST_SIGNING_GROUP_FAL and invalidName toast when name is missing", async () => {
    const [putFailed, putToast] = await runPostSigningGroupSaga({
      name: "",
      stages: validStages,
    });
    expect(putFailed).toEqual({
      type: POST_SIGNING_GROUP_FAL,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.invalidName,
    });
    expect(settingsApi.postSigningGroup).not.toBeCalled();
  });
  it("should put POST_SIGNING_GROUP_FAL and invalidSigner toast when a stage is invalid", async () => {
    const [putFailed, putToast] = await runPostSigningGroupSaga({
      name: "group",
      stages: [
        {
          name: "",
          email: "",
        },
      ],
    });
    expect(putFailed).toEqual({
      type: POST_SIGNING_GROUP_FAL,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.invalidSigner,
    });
    expect(settingsApi.postSigningGroup).not.toBeCalled();
  });
  it("should call postSigningGroup api with converted stages when input is valid", async () => {
    await runPostSigningGroupSaga(basePayload.data, {
      data: {},
    });
    expect(getApiSigners).toBeCalledWith(validStages);
    expect(settingsApi.postSigningGroup).toBeCalledWith({
      name: "group name",
      stages: apiStages,
    });
  });
  it("should put success actions and refresh the list when api succeeds", async () => {
    const response = {
      data: {
        id: 1,
      },
    };
    const dispatched = await runPostSigningGroupSaga(
      basePayload.data,
      response,
    );
    expect(dispatched).toEqual([
      {
        type: POST_SIGNING_GROUP_SUC,
        payload: response.data,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toast.postSigningGroupSuc,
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
    await runPostSigningGroupSaga(
      {
        ...basePayload.data,
        onCloseCache,
      },
      {
        data: {},
      },
    );
    expect(onCloseCache).toBeCalled();
  });
  it("should put emailDomainError toast when api returns error_code 400201", async () => {
    const [putFailed, putToast] = await runPostSigningGroupSaga(
      basePayload.data,
      {
        error_code: 400201,
      },
    );
    expect(putFailed).toEqual({
      type: POST_SIGNING_GROUP_FAL,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.emailDomainError,
    });
  });
  it("should put emailFormatError toast when api returns error_code 400220", async () => {
    const [, putToast] = await runPostSigningGroupSaga(basePayload.data, {
      error_code: 400220,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.emailFormatError,
    });
  });
  it("should put invalidInputError toast when api returns error_code 400417", async () => {
    const [, putToast] = await runPostSigningGroupSaga(basePayload.data, {
      error_code: 400417,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.invalidInputError,
    });
  });
  it("should put authenticationConflict toast when error_code 400428 with editor source", async () => {
    const [, putToast] = await runPostSigningGroupSaga(basePayload.data, {
      error_code: 400428,
      error_source: "editor",
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.authenticationConflict,
    });
  });
  it("should put authenticationNotAllowed toast when error_code 400428 without editor source", async () => {
    const [, putToast] = await runPostSigningGroupSaga(basePayload.data, {
      error_code: 400428,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.authenticationNotAllowed,
    });
  });
  it("should put commonError toast when api returns an unmapped error_code", async () => {
    const [, putToast] = await runPostSigningGroupSaga(basePayload.data, {
      error_code: 999999,
    });
    expect(putToast).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
  it("should put POST_SIGNING_GROUP_FAL and commonError toast when api throws", async () => {
    settingsApi.postSigningGroup.mockImplementation(() =>
      Promise.reject(new Error("network error")),
    );
    const dispatched = await runWorkerSaga(worker, {
      data: basePayload.data,
    });
    expect(dispatched[0]).toEqual({
      type: POST_SIGNING_GROUP_FAL,
    });
    expect(dispatched[1]).toEqual({
      type: OPEN_TOAST,
      payload: toast.commonError,
    });
  });
});
