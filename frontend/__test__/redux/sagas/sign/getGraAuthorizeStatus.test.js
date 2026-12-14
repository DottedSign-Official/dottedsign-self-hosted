import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_GRA_AUTHORIZE_STATUS,
  GET_GRA_AUTHORIZE_STATUS_SUC,
  GET_GRA_AUTHORIZE_STATUS_FAL,
} from "../../../../constants/signTypes";
import {
  ON_CHT_VERIFY_FAL,
  SET_SOCKET_STATUS_COMPLETE,
} from "../../../../constants/socketTypes";
import socketEvents from "../../../../constants/socketEvents";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({
  getGraAuthorizeStatus: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_GRA_AUTHORIZE_STATUS);

describe("Redux-saga sign/getGraAuthorizeStatus", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch GET_GRA_AUTHORIZE_STATUS_SUC and SET_SOCKET_STATUS_COMPLETE when cht verification succeeded", async () => {
    signApi.getGraAuthorizeStatus.mockResolvedValue({
      data: { status: socketEvents.cht_verified },
    });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([
      { type: GET_GRA_AUTHORIZE_STATUS_SUC },
      { type: SET_SOCKET_STATUS_COMPLETE, payload: "chtVerified" },
    ]);
  });

  it("should dispatch GET_GRA_AUTHORIZE_STATUS_SUC and ON_CHT_VERIFY_FAL when cht verification failed", async () => {
    signApi.getGraAuthorizeStatus.mockResolvedValue({
      data: { status: socketEvents.cht_verify_fal },
    });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([
      { type: GET_GRA_AUTHORIZE_STATUS_SUC },
      { type: ON_CHT_VERIFY_FAL },
    ]);
  });

  it("should dispatch GET_GRA_AUTHORIZE_STATUS_SUC and nothing else for other statuses", async () => {
    signApi.getGraAuthorizeStatus.mockResolvedValue({
      data: { status: "pending" },
    });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([{ type: GET_GRA_AUTHORIZE_STATUS_SUC }]);
  });

  it("should dispatch GET_GRA_AUTHORIZE_STATUS_FAL when the api returns an error_code", async () => {
    signApi.getGraAuthorizeStatus.mockResolvedValue({ error_code: 500 });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([{ type: GET_GRA_AUTHORIZE_STATUS_FAL }]);
  });

  it("should dispatch nothing when the api throws (caught and logged)", async () => {
    signApi.getGraAuthorizeStatus.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([]);
  });
});
