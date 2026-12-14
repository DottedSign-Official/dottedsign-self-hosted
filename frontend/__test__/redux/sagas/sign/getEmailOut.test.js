import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_EMAIL_OUT,
  GET_EMAIL_OUT_SUC,
  GET_EMAIL_OUT_FAL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ getEmailOut: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_EMAIL_OUT);

describe("Redux-saga sign/getEmailOut", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch GET_EMAIL_OUT_SUC and a success toast on the happy path", async () => {
    signApi.getEmailOut.mockResolvedValue({ error: false });

    const dispatched = await runWorkerSaga(worker, { task_id: "t1" });

    expect(dispatched).toEqual([
      { type: GET_EMAIL_OUT_SUC },
      { type: OPEN_TOAST, payload: toastStatus.getEmailOutSuc },
    ]);
  });

  it("should dispatch GET_EMAIL_OUT_FAL and a failure toast when the api returns an error", async () => {
    signApi.getEmailOut.mockResolvedValue({ error: true });

    const dispatched = await runWorkerSaga(worker, { task_id: "t1" });

    expect(dispatched).toEqual([
      { type: GET_EMAIL_OUT_FAL },
      { type: OPEN_TOAST, payload: toastStatus.getEmailOutFal },
    ]);
  });

  it("should dispatch GET_EMAIL_OUT_FAL and a failure toast when the api throws", async () => {
    signApi.getEmailOut.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { task_id: "t1" });

    expect(dispatched).toEqual([
      { type: GET_EMAIL_OUT_FAL },
      { type: OPEN_TOAST, payload: toastStatus.getEmailOutFal },
    ]);
  });
});
