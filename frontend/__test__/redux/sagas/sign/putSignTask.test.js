import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_SIGN_TASK,
  PUT_SIGN_TASK_SUC,
  PUT_SIGN_TASK_FAL,
  GET_SIGN_TASK_SUC,
} from "../../../../constants/signTypes";
import {
  CLOSE_MODAL,
  OPEN_COVER,
  OPEN_TOAST,
} from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ putSigns: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ pathname: "/task" }));

const worker = getWorker(eventListeners, PUT_SIGN_TASK);
const getState = () => ({
  sign: {
    taskUuid: null,
    attachments: null,
    code: null,
    identityVerifyToken: null,
    isFastSigning: false,
    reviewResults: null,
  },
});

describe("Redux-saga sign/putSignTask", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions on the happy path", async () => {
    signApi.putSigns.mockResolvedValue({ data: {} });

    const dispatched = await runWorkerSaga(
      worker,
      {
        payload: {
          task_id: "t1",
          signs: [
            {
              blockid: "b1",
              changed: true,
              obj: { category: "signature", id: "sign1" },
              options: {},
            },
          ],
        },
      },
      { getState },
    );

    expect(signApi.putSigns).toHaveBeenCalledWith({
      data: {
        client: "web",
        sign_task_id: "t1",
        signature_info: [
          { object_id: "b1", type: "signature", value: "sign1", changed: true },
        ],
      },
    });
    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: PUT_SIGN_TASK_SUC },
      {
        type: GET_SIGN_TASK_SUC,
        payload: {
          taskBlocks: [],
          isFastSigning: false,
          isFastSigningDone: false,
          isSigningDone: true,
        },
      },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.signSucc },
      },
    ]);
  });

  it("should dispatch otpSourceNotSet toast when error_code is 403033", async () => {
    signApi.putSigns.mockResolvedValue({
      data: {},
      error_code: 403033,
      error_message: "otp source not set",
    });

    const dispatched = await runWorkerSaga(
      worker,
      { payload: { task_id: "t1", data: {} } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: PUT_SIGN_TASK_FAL },
      { type: OPEN_TOAST, payload: toastStatus.otpSourceNotSet },
    ]);
  });

  it("should fall back to signFail cover for an unmapped error_code", async () => {
    signApi.putSigns.mockResolvedValue({
      data: {},
      error_code: 999999,
      error_message: "unknown",
    });

    const dispatched = await runWorkerSaga(
      worker,
      { payload: { task_id: "t1", data: {} } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: PUT_SIGN_TASK_FAL },
      { type: CLOSE_MODAL },
      { type: OPEN_COVER, payload: { coverType: PDF_TASK_WARNING.signFail } },
    ]);
  });

  it("should dispatch signFail cover when the api throws", async () => {
    signApi.putSigns.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { payload: { task_id: "t1", data: {} } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: PUT_SIGN_TASK_FAL },
      { type: OPEN_COVER, payload: { coverType: PDF_TASK_WARNING.signFail } },
    ]);
  });
});
