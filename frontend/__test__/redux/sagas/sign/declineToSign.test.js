import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga, respondTo } from "../testUtils";
import {
  POST_DECLINE,
  POST_DECLINE_SUC,
  POST_DECLINE_FAL,
} from "../../../../constants/signTypes";
import {
  CLOSE_MODAL,
  OPEN_TOAST,
  OPEN_COVER,
  CLOSE_TOAST,
} from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ declineToSign: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ push: jest.fn() }));

const worker = getWorker(eventListeners, POST_DECLINE);

describe("Redux-saga sign/declineToSign", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should redirect to /tasks after the toast is closed for a regular task", async () => {
    signApi.declineToSign.mockResolvedValue({});
    const { push } = require("next/router");
    const getState = () => ({ sign: { taskUuid: null, isFastSigning: false } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { reason: "no time" } },
      {
        getState,
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );

    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: POST_DECLINE_SUC },
      { type: OPEN_TOAST, payload: toastStatus.declineToSignSuc },
    ]);
    expect(push).toHaveBeenCalledWith("/tasks");
  });

  it("should open beenDeclined cover for a fast-signing task", async () => {
    signApi.declineToSign.mockResolvedValue({});
    const getState = () => ({ sign: { taskUuid: null, isFastSigning: true } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { reason: "no time" } },
      {
        getState,
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );

    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: POST_DECLINE_SUC },
      { type: OPEN_TOAST, payload: toastStatus.declineToSignSuc },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.beenDeclined },
      },
    ]);
  });

  it("should dispatch declineToSignFal toast when the api returns an error_code", async () => {
    signApi.declineToSign.mockResolvedValue({ error_code: 400001 });
    const getState = () => ({ sign: { taskUuid: null } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { reason: "no time" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: POST_DECLINE_FAL },
      { type: OPEN_TOAST, payload: toastStatus.declineToSignFal },
    ]);
  });

  it("should dispatch commonError toast when the api throws", async () => {
    signApi.declineToSign.mockRejectedValue(new Error("network error"));
    const getState = () => ({ sign: { taskUuid: null } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { reason: "no time" } },
      { getState },
    );

    expect(dispatched[0].type).toBe(POST_DECLINE_FAL);
    expect(dispatched[1]).toEqual({
      type: OPEN_TOAST,
      payload: toastStatus.commonError,
    });
  });
});
