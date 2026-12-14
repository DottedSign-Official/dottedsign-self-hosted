import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_TASK_FILE,
  GET_TASK_FILE_FAL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ getTaskFile: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_TASK_FILE);
const getState = () => ({
  sign: { taskUuid: "uuid-1", task_id: "t1", envelope_id: null, code: null },
});

describe("Redux-saga sign/getTaskFile", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should call the api with merged state/data fields and dispatch nothing on the happy path", async () => {
    signApi.getTaskFile.mockResolvedValue({ data: { url: "https://x" } });

    const dispatched = await runWorkerSaga(
      worker,
      {
        data: {
          isMobile: false,
          filename: "a.pdf",
          envelopeName: null,
          taskId: "t1",
        },
      },
      { getState },
    );

    expect(signApi.getTaskFile).toHaveBeenCalledWith({
      isMobile: false,
      work_id: "uuid-1",
      envelope_id: undefined,
      task_id: "t1",
      filename: "a.pdf",
      envelopeName: null,
      code: null,
    });
    expect(dispatched).toEqual([]);
  });

  it("should toast task_not_accessible and dispatch GET_TASK_FILE_FAL for a 403036 error", async () => {
    signApi.getTaskFile.mockResolvedValue({
      error_code: 403036,
      error_message: "not accessible",
    });

    const dispatched = await runWorkerSaga(
      worker,
      {
        data: {
          isMobile: false,
          filename: "a.pdf",
          envelopeName: null,
          taskId: "t1",
        },
      },
      { getState },
    );

    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: { isWarning: true, text: "task_not_accessible" },
      },
      { type: GET_TASK_FILE_FAL },
    ]);
  });

  it("should dispatch GET_TASK_FILE_FAL when the api throws", async () => {
    signApi.getTaskFile.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      {
        data: {
          isMobile: false,
          filename: "a.pdf",
          envelopeName: null,
          taskId: "t1",
        },
      },
      { getState },
    );

    expect(dispatched).toEqual([{ type: GET_TASK_FILE_FAL }]);
  });
});
