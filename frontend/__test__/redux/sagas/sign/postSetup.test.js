import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_SETUP,
  POST_SETUP_SUC,
  POST_SETUP_FAL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ postSetup: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, POST_SETUP);

describe("Redux-saga sign/postSetup", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions on the happy path", async () => {
    signApi.postSetup.mockResolvedValue({});

    const dispatched = await runWorkerSaga(worker, { data: { key: "v" } });

    expect(dispatched).toEqual([
      { type: POST_SETUP_SUC },
      { type: OPEN_TOAST, payload: toastStatus.postSetupSuc },
    ]);
  });

  it("should dispatch postSetupFal toast when the api returns an error_code", async () => {
    signApi.postSetup.mockResolvedValue({ error_code: 400001 });

    const dispatched = await runWorkerSaga(worker, { data: { key: "v" } });

    expect(dispatched).toEqual([
      { type: POST_SETUP_FAL },
      { type: OPEN_TOAST, payload: toastStatus.postSetupFal },
    ]);
  });

  it("should dispatch postSetupFal toast when the api throws", async () => {
    signApi.postSetup.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { data: { key: "v" } });

    expect(dispatched).toEqual([
      { type: POST_SETUP_FAL },
      { type: OPEN_TOAST, payload: toastStatus.postSetupFal },
    ]);
  });
});
