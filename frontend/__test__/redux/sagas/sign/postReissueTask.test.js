import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import { POST_REISSUETASK } from "../../../../constants/signTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/sign", () => ({ postReissueTask: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ push: jest.fn() }));

const worker = getWorker(eventListeners, POST_REISSUETASK);

describe("Redux-saga sign/postReissueTask", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should toast success and redirect using code when present", async () => {
    signApi.postReissueTask.mockResolvedValue({});
    const { push } = require("next/router");

    const dispatched = await runWorkerSaga(worker, {
      data: { code: "c1", sign_task_id: "t1" },
    });

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.postReissueTaskSuc },
    ]);
    expect(push).toHaveBeenCalledWith("/task?code=c1");
  });

  it("should redirect using sign_task_id when code is absent", async () => {
    signApi.postReissueTask.mockResolvedValue({});
    const { push } = require("next/router");

    await runWorkerSaga(worker, { data: { sign_task_id: "t1" } });

    expect(push).toHaveBeenCalledWith("/task?taskId=t1");
  });

  it("should toast failure and redirect to /tasks when the api returns an error_code", async () => {
    signApi.postReissueTask.mockResolvedValue({ error_code: 400001 });
    const { push } = require("next/router");

    const dispatched = await runWorkerSaga(worker, {
      data: { sign_task_id: "t1" },
    });

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.postReissueTaskFal },
    ]);
    expect(push).toHaveBeenCalledWith("/tasks");
  });
});
