import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  DOWNLOAD_ATTACHMENT,
  DOWNLOAD_ATTACHMENT_SUC,
  DOWNLOAD_ATTACHMENT_FAL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ downloadAttachment: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, DOWNLOAD_ATTACHMENT);

describe("Redux-saga sign/downloadAttachment", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch DOWNLOAD_ATTACHMENT_SUC on the happy path", async () => {
    signApi.downloadAttachment.mockResolvedValue({ data: {} });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([{ type: DOWNLOAD_ATTACHMENT_SUC }]);
  });

  it("should dispatch DOWNLOAD_ATTACHMENT_FAL and a common error toast when the api returns an error", async () => {
    signApi.downloadAttachment.mockResolvedValue({
      error_code: 500,
      error_message: "server error",
    });

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([
      { type: DOWNLOAD_ATTACHMENT_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });

  it("should dispatch DOWNLOAD_ATTACHMENT_FAL when the api throws", async () => {
    signApi.downloadAttachment.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { data: { taskId: "t1" } });

    expect(dispatched).toEqual([{ type: DOWNLOAD_ATTACHMENT_FAL }]);
  });
});
