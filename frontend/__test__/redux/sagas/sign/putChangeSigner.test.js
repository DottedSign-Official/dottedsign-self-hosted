import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import { POST_CHANGE_SIGNER } from "../../../../constants/signTypes";
import {
  POST_CHANGE_SIGNER_SUC,
  POST_CHANGE_SIGNER_FAL,
} from "../../../../constants/signTypes";
import {
  OPEN_TOAST,
  OPEN_COVER,
  CLOSE_MODAL,
} from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";
import * as createApi from "../../../../apis/create";

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/sign", () => ({ putChangeSigner: jest.fn() }));
jest.mock("../../../../apis/create", () => ({
  getAssigneeSystemCAList: jest.fn(),
}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, POST_CHANGE_SIGNER);

describe("Redux-saga sign/putChangeSigner", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions and open beenForwarded cover for a fast-signing task", async () => {
    signApi.putChangeSigner.mockResolvedValue({});
    const getState = () => ({ sign: { isFastSigning: true, code: "c1" } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { new_signer: { email: "a@b.com" } } },
      { getState },
    );

    expect(signApi.putChangeSigner).toHaveBeenCalledWith({
      new_signer: { email: "a@b.com" },
      code: "c1",
    });
    expect(dispatched).toEqual([
      { type: POST_CHANGE_SIGNER_SUC },
      { type: OPEN_TOAST, payload: toastStatus.putChangeSignerSuc },
      { type: CLOSE_MODAL },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.beenForwarded },
      },
    ]);
  });

  it("should toast unmatchedSystemCA and skip the api call when the CA source doesn't match", async () => {
    createApi.getAssigneeSystemCAList.mockResolvedValue({
      data: [{ id: 5 }],
    });
    const getState = () => ({ sign: { isFastSigning: false, code: null } });

    const dispatched = await runWorkerSaga(
      worker,
      {
        data: {
          new_signer: { email: "a@b.com" },
          verify_methods: [{ verify_type: "cht_system", verify_source: "9" }],
        },
      },
      { getState },
    );

    expect(signApi.putChangeSigner).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.unmatchedSystemCA },
    ]);
  });

  it("should toast duplicatedSigner when error_code is 400050", async () => {
    signApi.putChangeSigner.mockResolvedValue({ error_code: 400050 });
    const getState = () => ({ sign: { isFastSigning: false, code: null } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { new_signer: { email: "a@b.com" } } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: POST_CHANGE_SIGNER_FAL },
      { type: OPEN_TOAST, payload: toastStatus.duplicatedSigner },
    ]);
  });

  it("should dispatch commonError toast when the api throws", async () => {
    signApi.putChangeSigner.mockRejectedValue(new Error("network error"));
    const getState = () => ({ sign: { isFastSigning: false, code: null } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { new_signer: { email: "a@b.com" } } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: POST_CHANGE_SIGNER_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
