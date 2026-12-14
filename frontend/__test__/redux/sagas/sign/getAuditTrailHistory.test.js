import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_AUDIT_TRAIL_HISTORY,
  GET_AUDIT_TRAIL_HISTORY_SUC,
  GET_AUDIT_TRAIL_HISTORY_FAL,
} from "../../../../constants/signTypes";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ getAuditTrailHistory: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_AUDIT_TRAIL_HISTORY);

describe("Redux-saga sign/getAuditTrailHistory", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch GET_AUDIT_TRAIL_HISTORY_SUC with the response data on the happy path", async () => {
    signApi.getAuditTrailHistory.mockResolvedValue({ data: [{ id: 1 }] });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([
      { type: GET_AUDIT_TRAIL_HISTORY_SUC, payload: [{ id: 1 }] },
    ]);
  });

  it("should dispatch GET_AUDIT_TRAIL_HISTORY_FAL when the api returns an error", async () => {
    signApi.getAuditTrailHistory.mockResolvedValue({
      error_code: 500,
      error_message: "server error",
    });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([{ type: GET_AUDIT_TRAIL_HISTORY_FAL }]);
  });

  it("should dispatch GET_AUDIT_TRAIL_HISTORY_FAL when the api throws", async () => {
    signApi.getAuditTrailHistory.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([{ type: GET_AUDIT_TRAIL_HISTORY_FAL }]);
  });
});
