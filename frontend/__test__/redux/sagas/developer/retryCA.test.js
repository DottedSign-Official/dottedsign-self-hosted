import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  RETRY_CA,
  RETRY_CA_SUC,
  RETRY_CA_FAL,
} from "../../../../constants/developerTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
jest.mock("../../../../apis/developer", () => ({
  retryCA: jest.fn(),
}));
describe("Redux-saga developer/retryCA", () => {
  const worker = getWorker(eventListeners, RETRY_CA);
  beforeEach(() => {
    developerApi.retryCA.mockClear();
  });
  it("should call retryCA api with sign_task_id built from payload.", async () => {
    developerApi.retryCA.mockResolvedValue({
      data: {},
    });
    await runWorkerSaga(worker, {
      payload: "task-1",
    });
    expect(developerApi.retryCA).toHaveBeenCalledWith({
      sign_task_id: "task-1",
    });
  });
  it("should dispatch RETRY_CA_SUC and success toast when api returns data.", async () => {
    developerApi.retryCA.mockResolvedValue({
      data: {},
    });
    const dispatched = await runWorkerSaga(worker, {
      payload: "task-1",
    });
    expect(dispatched).toEqual([
      {
        type: RETRY_CA_SUC,
      },
      {
        type: OPEN_TOAST,
        data: {
          text: "retry_ca_suc",
          isWarning: false,
        },
      },
    ]);
  });
  it("should dispatch RETRY_CA_FAL and failure toast when api returns no data.", async () => {
    developerApi.retryCA.mockResolvedValue(undefined);
    const dispatched = await runWorkerSaga(worker, {
      payload: "task-1",
    });
    expect(dispatched).toEqual([
      {
        type: RETRY_CA_FAL,
      },
      {
        type: OPEN_TOAST,
        data: {
          text: "retry_ca_failed",
          isWarning: true,
        },
      },
    ]);
  });
  it("should dispatch RETRY_CA_FAL and failure toast when api throws.", async () => {
    developerApi.retryCA.mockRejectedValue(new Error("network error"));
    const dispatched = await runWorkerSaga(worker, {
      payload: "task-1",
    });
    expect(dispatched).toEqual([
      {
        type: RETRY_CA_FAL,
      },
      {
        type: OPEN_TOAST,
        data: {
          text: "retry_ca_failed",
          isWarning: true,
        },
      },
    ]);
  });
});
