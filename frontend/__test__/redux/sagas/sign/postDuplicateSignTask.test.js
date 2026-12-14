import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import { POST_DUPLLICATE_SIGN_TASK } from "../../../../constants/signTypes";
import { CLOSE_MODAL, OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/sign", () => ({
  postDuplicateSignTask: jest.fn(),
  postDuplicateEnvelope: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ push: jest.fn() }));

const worker = getWorker(eventListeners, POST_DUPLLICATE_SIGN_TASK);

describe("Redux-saga sign/postDuplicateSignTask", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should duplicate a task and redirect to assign-fields", async () => {
    signApi.postDuplicateSignTask.mockResolvedValue({
      data: { task_id: "t2" },
    });
    const { push } = require("next/router");

    const dispatched = await runWorkerSaga(worker, {
      data: { taskId: "t1" },
    });

    expect(signApi.postDuplicateSignTask).toHaveBeenCalledWith({
      sign_task_id: "t1",
    });
    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: OPEN_TOAST, payload: toastStatus.postDuplicateSignTaskSuc },
    ]);
    expect(push).toHaveBeenCalledWith("/create-task/assign-fields?taskId=t2");
  });

  it("should duplicate an envelope and redirect accordingly", async () => {
    signApi.postDuplicateEnvelope.mockResolvedValue({
      data: { envelope_id: "e2" },
    });
    const { push } = require("next/router");

    await runWorkerSaga(worker, { data: { envelopeId: "e1" } });

    expect(signApi.postDuplicateEnvelope).toHaveBeenCalledWith({
      envelope_id: "e1",
    });
    expect(push).toHaveBeenCalledWith(
      "/create-envelope/assign-fields?envelopeId=e2",
    );
  });

  it("should toast failure when the api returns an error_code", async () => {
    signApi.postDuplicateSignTask.mockResolvedValue({ error_code: 400001 });

    const dispatched = await runWorkerSaga(worker, {
      data: { taskId: "t1" },
    });

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.postDuplicateSignTaskFal },
    ]);
  });
});
