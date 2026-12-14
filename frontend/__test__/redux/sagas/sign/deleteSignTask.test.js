import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  DELETE_SIGN_TASK,
  DELETE_SIGN_TASK_SUC,
  DELETE_SIGN_TASK_FAL,
  GET_TASKS,
} from "../../../../constants/signTypes";
import {
  CLOSE_MODAL,
  OPEN_COVER,
  OPEN_TOAST,
} from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ deleteSignTask: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ pathname: "/tasks" }));

const router = require("next/router");

describe("Redux-saga sign/deleteSignTask", () => {
  const worker = getWorker(eventListeners, DELETE_SIGN_TASK);

  beforeEach(() => {
    jest.clearAllMocks();
    router.pathname = "/tasks";
  });

  it("should dispatch success actions and open taskDeleted cover on the /task page", async () => {
    router.pathname = "/task";
    signApi.deleteSignTask.mockResolvedValue({});

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: DELETE_SIGN_TASK_SUC, payload: { isSigningDone: true } },
      { type: GET_TASKS },
      { type: OPEN_TOAST, payload: toastStatus.taskDeleteSuc },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.taskDeleted },
      },
    ]);
  });

  it("should dispatch taskDeleteProhibited toast when error_code is 4028", async () => {
    signApi.deleteSignTask.mockResolvedValue({ error_code: 4028 });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([
      { type: DELETE_SIGN_TASK_FAL },
      { type: OPEN_TOAST, payload: toastStatus.taskDeleteProhibited },
    ]);
  });

  it("should dispatch taskDeleteFal toast when the api throws", async () => {
    signApi.deleteSignTask.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([
      { type: DELETE_SIGN_TASK_FAL },
      { type: OPEN_TOAST, payload: toastStatus.taskDeleteFal },
    ]);
  });
});
