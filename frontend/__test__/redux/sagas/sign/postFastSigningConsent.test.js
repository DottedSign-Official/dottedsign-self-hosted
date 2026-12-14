import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_FAST_SIGNING_CONSENT,
  POST_FAST_SIGNING_CONSENT_SUC,
  POST_FAST_SIGNING_CONSENT_FAL,
  GET_SIGN_TASK,
} from "../../../../constants/signTypes";
import { OPEN_COVER, OPEN_TOAST } from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/sign", () => ({
  postFastSigningConsent: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, POST_FAST_SIGNING_CONSENT);
const getState = () => ({ sign: { code: null, taskUuid: null } });

describe("Redux-saga sign/postFastSigningConsent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions when checked and the api succeeds", async () => {
    signApi.postFastSigningConsent.mockResolvedValue({});

    const dispatched = await runWorkerSaga(
      worker,
      { data: { isChecked: true } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: POST_FAST_SIGNING_CONSENT_SUC },
      { type: GET_SIGN_TASK, data: { isFastSigning: true } },
    ]);
  });

  it("should open beenDeclined cover when error_code is 403048", async () => {
    signApi.postFastSigningConsent.mockResolvedValue({ error_code: 403048 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { isChecked: true } },
      { getState },
    );

    expect(dispatched).toEqual([
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.beenDeclined },
      },
      { type: POST_FAST_SIGNING_CONSENT_FAL },
    ]);
  });

  it("should not call the api's follow-up when isChecked is false", async () => {
    signApi.postFastSigningConsent.mockResolvedValue({});

    const dispatched = await runWorkerSaga(
      worker,
      { data: { isChecked: false } },
      { getState },
    );

    expect(signApi.postFastSigningConsent).toHaveBeenCalled();
    expect(dispatched).toEqual([]);
  });

  it("should dispatch commonError toast when the api throws", async () => {
    signApi.postFastSigningConsent.mockRejectedValue(
      new Error("network error"),
    );

    const dispatched = await runWorkerSaga(
      worker,
      { data: { isChecked: true } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: POST_FAST_SIGNING_CONSENT_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
