import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_REVIEW_DONE,
  POST_REVIEW_DONE_SUC,
  POST_REVIEW_DONE_FAL,
  GET_SIGN_TASK_SUC,
} from "../../../../constants/signTypes";
import {
  OPEN_TOAST,
  OPEN_COVER,
  CLOSE_MODAL,
} from "../../../../constants/commonTypes";
import {
  PDF_RENDER_TYPE,
  PDF_TASK_WARNING,
} from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/sign", () => ({ postReviewDone: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ push: jest.fn() }));

const worker = getWorker(eventListeners, POST_REVIEW_DONE);

describe("Redux-saga sign/postReviewDone", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions and redirect to /tasks for a regular task", async () => {
    signApi.postReviewDone.mockResolvedValue({});
    const { push } = require("next/router");
    const getState = () => ({
      auth: { isFastSigning: false },
      sign: { task_id: "t1", taskUuid: null, code: null, signTaskStatus: null },
    });

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.postReviewSuc },
      { type: CLOSE_MODAL },
      { type: POST_REVIEW_DONE_SUC },
    ]);
    expect(push).toHaveBeenCalledWith("/tasks");
  });

  it("should open the guestSignSucc cover for a fast-signing task", async () => {
    signApi.postReviewDone.mockResolvedValue({});
    const getState = () => ({
      auth: { isFastSigning: true },
      sign: {
        task_id: "t1",
        taskUuid: null,
        code: null,
        signTaskStatus: "waiting",
      },
    });

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.postReviewSuc },
      { type: CLOSE_MODAL },
      { type: POST_REVIEW_DONE_SUC },
      {
        type: GET_SIGN_TASK_SUC,
        payload: {
          signTaskStatus: "waiting",
          resultType: PDF_RENDER_TYPE.blocked,
          task_id: "t1",
        },
      },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.guestSignSucc },
      },
    ]);
  });

  it("should toast otpOverUsage and stop when error_code is 403068", async () => {
    signApi.postReviewDone.mockResolvedValue({ error_code: 403068 });
    const getState = () => ({
      auth: { isFastSigning: false },
      sign: { task_id: "t1", taskUuid: null, code: null },
    });

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    expect(dispatched).toEqual([
      { type: POST_REVIEW_DONE_FAL },
      { type: OPEN_TOAST, payload: toastStatus.otpOverUsage },
    ]);
  });

  it("should dispatch commonError toast when the api throws", async () => {
    signApi.postReviewDone.mockRejectedValue(new Error("network error"));
    const getState = () => ({
      auth: { isFastSigning: false },
      sign: { task_id: "t1", taskUuid: null, code: null },
    });

    const dispatched = await runWorkerSaga(worker, { data: {} }, { getState });

    expect(dispatched).toEqual([
      { type: POST_REVIEW_DONE_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
