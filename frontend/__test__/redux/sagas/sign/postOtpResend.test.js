import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import { POST_OTP_RESEND } from "../../../../constants/signTypes";
import {
  OPEN_TOAST,
  OPEN_COVER,
  CLOSE_MODAL,
} from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ postOtpResend: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, POST_OTP_RESEND);
const getState = () => ({
  sign: { code: null, taskUuid: null },
  publicForm: { form_token: null },
});

describe("Redux-saga sign/postOtpResend", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch otpResendSuc toast on the happy path", async () => {
    signApi.postOtpResend.mockResolvedValue({});

    const dispatched = await runWorkerSaga(
      worker,
      { data: { verify_type: "sms" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.otpResendSuc },
    ]);
  });

  it("should open duplicateWorkingState cover when error_code is 400049", async () => {
    signApi.postOtpResend.mockResolvedValue({ error_code: 400049 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { verify_type: "sms" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.duplicateWorkingState },
      },
    ]);
  });

  it("should dispatch otpResendFal toast when the api throws", async () => {
    signApi.postOtpResend.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { data: { verify_type: "sms" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.otpResendFal },
    ]);
  });
});
