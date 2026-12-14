import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_DOWNLOAD_FILE,
  GET_TASK_FILE,
} from "../../../../constants/signTypes";

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_DOWNLOAD_FILE);

describe("Redux-saga sign/getDownloadFile", () => {
  it("should re-dispatch GET_TASK_FILE with the same data", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: { taskId: "t1" },
    });

    expect(dispatched).toEqual([
      { type: GET_TASK_FILE, data: { taskId: "t1" } },
    ]);
  });
});
