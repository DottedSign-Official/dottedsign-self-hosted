import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_CHECK,
  POST_CHECK_SUC,
  POST_CHECK_FAL,
  GET_SIGN_TASK_SUC,
  SAVE_IDENTITY_CHECK_TOKEN,
} from "../../../../constants/signTypes";
import {
  OPEN_TOAST,
  OPEN_COVER,
  OPEN_MODAL,
  CLOSE_MODAL,
} from "../../../../constants/commonTypes";
import {
  MODAL_TYPE,
  PDF_TASK_STATUS,
  PDF_RENDER_TYPE,
  PDF_TASK_WARNING,
} from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/sign", () => ({
  postCheck: jest.fn(),
  getSignTask: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, POST_CHECK);
const getState = () => ({
  sign: {
    taskUuid: null,
    code: null,
    task_id: "t1",
    identity_verify_token: null,
  },
});

describe("Redux-saga sign/postCheck", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions without a follow-up modal when no further action is available", async () => {
    signApi.postCheck.mockResolvedValue({});
    signApi.getSignTask.mockResolvedValue({
      data: { current_available_actions: [] },
    });

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.postCheckSuc },
      { type: CLOSE_MODAL },
      { type: POST_CHECK_SUC, payload: { isSigningDone: true } },
      {
        type: GET_SIGN_TASK_SUC,
        payload: {
          signTaskStatus: PDF_TASK_STATUS.waiting,
          resultType: PDF_RENDER_TYPE.blocked,
          taskBlocks: [],
        },
      },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.checkSucc },
      },
    ]);
  });

  it("should open the reviewComplete modal when the task allows further action", async () => {
    signApi.postCheck.mockResolvedValue({});
    signApi.getSignTask.mockResolvedValue({
      data: { current_available_actions: ["sign"] },
    });

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    const modalDispatch = dispatched.find((a) => a.type === OPEN_MODAL);
    expect(modalDispatch).toBeDefined();
    expect(modalDispatch.payload.modalType).toBe(MODAL_TYPE.reviewComplete);
    expect(modalDispatch.payload.modalData.isReview).toBe(false);
  });

  it("should toast otpSourceNotSet when error_code is 403033", async () => {
    signApi.postCheck.mockResolvedValue({ error_code: 403033 });

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    expect(dispatched).toEqual([
      { type: POST_CHECK_FAL },
      { type: OPEN_TOAST, payload: toastStatus.otpSourceNotSet },
    ]);
  });

  it("should open the identity verify modal when error_code is 403034", async () => {
    signApi.postCheck.mockResolvedValue({
      error_code: 403034,
      verify_info: [{ verify_type: "sms" }],
      identity_verify_token: "tok1",
    });

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    expect(dispatched[0]).toEqual({ type: POST_CHECK_FAL });
    expect(dispatched[1]).toEqual({
      type: SAVE_IDENTITY_CHECK_TOKEN,
      payload: { token: "tok1" },
    });
    expect(dispatched[2]).toEqual({ type: CLOSE_MODAL });
    expect(dispatched[3].type).toBe(OPEN_MODAL);
    expect(dispatched[3].payload.modalType).toBe(MODAL_TYPE.otpVerify);
  });

  it("should dispatch postCheckFal toast when the api throws", async () => {
    signApi.postCheck.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    expect(dispatched).toEqual([
      { type: POST_CHECK_FAL },
      { type: OPEN_TOAST, payload: toastStatus.postCheckFal },
    ]);
  });
});
