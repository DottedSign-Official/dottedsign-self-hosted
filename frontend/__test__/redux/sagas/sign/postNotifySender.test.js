import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_NOTIFY_SENDER,
  POST_NOTIFY_SENDER_BEGIN,
  POST_NOTIFY_SENDER_SUC,
  POST_NOTIFY_SENDER_FAL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ postNotifySender: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, POST_NOTIFY_SENDER);

describe("Redux-saga sign/postNotifySender", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions on the happy path", async () => {
    signApi.postNotifySender.mockResolvedValue({ data: true });

    const dispatched = await runWorkerSaga(worker, {
      data: { message: "hi", code: "c1", taskId: "t1" },
    });

    expect(signApi.postNotifySender).toHaveBeenCalledWith({
      message: "hi",
      sign_task_id: "t1",
      code: "c1",
    });
    expect(dispatched).toEqual([
      { type: POST_NOTIFY_SENDER_BEGIN },
      { type: POST_NOTIFY_SENDER_SUC },
      { type: OPEN_TOAST, payload: toastStatus.postNotifySenderSuc },
      { type: CLOSE_MODAL },
    ]);
  });

  it("should dispatch postNotifySenderFal toast when the api returns no data", async () => {
    signApi.postNotifySender.mockResolvedValue({});

    const dispatched = await runWorkerSaga(worker, {
      data: { message: "hi", code: "c1", taskId: "t1" },
    });

    expect(dispatched).toEqual([
      { type: POST_NOTIFY_SENDER_BEGIN },
      { type: POST_NOTIFY_SENDER_FAL },
      { type: OPEN_TOAST, payload: toastStatus.postNotifySenderFal },
    ]);
  });

  it("should dispatch commonError toast when the api throws", async () => {
    signApi.postNotifySender.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, {
      data: { message: "hi", code: "c1", taskId: "t1" },
    });

    expect(dispatched).toEqual([
      { type: POST_NOTIFY_SENDER_BEGIN },
      { type: POST_NOTIFY_SENDER_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
