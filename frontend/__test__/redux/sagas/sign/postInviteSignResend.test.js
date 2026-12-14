import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_INVITE_SIGN_RESEND,
  POST_INVITE_SIGN_RESEND_SUC,
  POST_INVITE_SIGN_RESEND_FAL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ postInviteSignResend: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, POST_INVITE_SIGN_RESEND);

describe("Redux-saga sign/postInviteSignResend", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions on the happy path", async () => {
    signApi.postInviteSignResend.mockResolvedValue({});

    const dispatched = await runWorkerSaga(worker, {
      data: { stageId: "s1" },
    });

    expect(dispatched).toEqual([
      { type: POST_INVITE_SIGN_RESEND_SUC },
      { type: OPEN_TOAST, payload: toastStatus.postInviteSignResendSuc },
    ]);
  });

  it("should dispatch the emailBounced toast when error_code is 406030", async () => {
    signApi.postInviteSignResend.mockResolvedValue({ error_code: 406030 });

    const dispatched = await runWorkerSaga(worker, {
      data: { stageId: "s1" },
    });

    expect(dispatched).toEqual([
      { type: POST_INVITE_SIGN_RESEND_FAL },
      {
        type: OPEN_TOAST,
        payload: toastStatus.postInviteSignResendFalEmailBounced,
      },
    ]);
  });

  it("should dispatch commonError toast when the api throws", async () => {
    signApi.postInviteSignResend.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, {
      data: { stageId: "s1" },
    });

    expect(dispatched).toEqual([
      { type: POST_INVITE_SIGN_RESEND_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
