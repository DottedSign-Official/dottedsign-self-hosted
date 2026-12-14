import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga, respondTo } from "../testUtils";
import {
  FETCH_DRAFT,
  GET_SIGN_TASK_STOP,
} from "../../../../constants/signTypes";
import { REVERT_DRAFT } from "../../../../constants/createTypes";
import {
  OPEN_COVER,
  OPEN_TOAST,
  CLOSE_TOAST,
} from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ getSignTask: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ push: jest.fn() }));

const worker = getWorker(eventListeners, FETCH_DRAFT);
const getState = () => ({ sign: { taskUuid: null } });

describe("Redux-saga sign/fetchDraft", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch REVERT_DRAFT and GET_SIGN_TASK_STOP when the task is a ready draft", async () => {
    signApi.getSignTask.mockResolvedValue({
      data: { status: "draft", xfdf_ready: true, task_id: "t1" },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      { getState },
    );

    expect(dispatched).toEqual([
      {
        type: REVERT_DRAFT,
        data: { status: "draft", xfdf_ready: true, task_id: "t1" },
      },
      { type: GET_SIGN_TASK_STOP },
    ]);
  });

  it("should open the fileNotReady cover when the draft file is not ready", async () => {
    signApi.getSignTask.mockResolvedValue({
      data: { status: "draft", xfdf_ready: false },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      { getState },
    );

    expect(dispatched).toEqual([
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.fileNotReady },
      },
    ]);
  });

  it("should toast notDraft and redirect to /tasks when the task is not a draft", async () => {
    signApi.getSignTask.mockResolvedValue({ data: { status: "completed" } });
    const { push } = require("next/router");

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      {
        getState,
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.notDraft },
    ]);
    expect(push).toHaveBeenCalledWith("/tasks");
  });

  it("should toast fetchDraftFal when the api throws", async () => {
    signApi.getSignTask.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.fetchDraftFal },
    ]);
  });
});
