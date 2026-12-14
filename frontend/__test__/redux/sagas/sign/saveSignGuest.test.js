import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  SAVE_SIGN_GUEST,
  SAVE_SIGN_GUEST_SUC,
  SAVE_SIGN_GUEST_FAL,
} from "../../../../constants/signTypes";
import { OPEN_COVER, OPEN_TOAST } from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ saveSignGuest: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, SAVE_SIGN_GUEST);
const getState = () => ({
  sign: { code: null, taskUuid: null, photoSignatures: [] },
  publicForm: { form_token: null },
});

describe("Redux-saga sign/saveSignGuest", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch SAVE_SIGN_GUEST_SUC on the happy path", async () => {
    signApi.saveSignGuest.mockResolvedValue({ data: { id: "g1" } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { raw: { raw: "rawdata" }, category: "signature" } },
      { getState },
    );

    expect(signApi.saveSignGuest).toHaveBeenCalledWith({
      category: "signature",
      raw: "rawdata",
    });
    expect(dispatched).toEqual([
      { type: SAVE_SIGN_GUEST_SUC, payload: { guestSignature: { id: "g1" } } },
    ]);
  });

  it("should open duplicateWorkingState cover when error_code is 400049", async () => {
    signApi.saveSignGuest.mockResolvedValue({ error_code: 400049 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { raw: { raw: "rawdata" }, category: "signature" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: SAVE_SIGN_GUEST_FAL },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.duplicateWorkingState },
      },
    ]);
  });

  it("should dispatch commonError toast when the api throws", async () => {
    signApi.saveSignGuest.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { data: { raw: { raw: "rawdata" }, category: "signature" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: SAVE_SIGN_GUEST_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
