import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_AUDIT_TRAIL,
  GET_AUDIT_TRAIL_FAL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ getAuditTrail: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_AUDIT_TRAIL);

describe("Redux-saga sign/getAuditTrail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should not dispatch anything on the happy path", async () => {
    signApi.getAuditTrail.mockResolvedValue({ data: [{ id: 1 }] });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([]);
  });

  it("should toast task_not_accessible and dispatch GET_AUDIT_TRAIL_FAL for a 403036 error", async () => {
    signApi.getAuditTrail.mockResolvedValue({
      error_code: 403036,
      error_message: "not accessible",
    });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: { isWarning: true, text: "task_not_accessible" },
      },
      { type: GET_AUDIT_TRAIL_FAL },
    ]);
  });

  it("should dispatch GET_AUDIT_TRAIL_FAL for other error codes without a toast", async () => {
    signApi.getAuditTrail.mockResolvedValue({
      error_code: 500,
      error_message: "server error",
    });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([{ type: GET_AUDIT_TRAIL_FAL }]);
  });

  it("should dispatch GET_AUDIT_TRAIL_FAL when the api throws", async () => {
    signApi.getAuditTrail.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([{ type: GET_AUDIT_TRAIL_FAL }]);
  });
});
