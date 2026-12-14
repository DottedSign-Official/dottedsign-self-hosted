import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  CHANGE_FILE_NAME,
  PUT_FILE_NAME_SUC,
  PUT_FILE_NAME_FAL,
  GET_OVERALL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ changeFileName: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, CHANGE_FILE_NAME);

describe("Redux-saga sign/changeFileName", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions and refresh GET_OVERALL on the happy path", async () => {
    signApi.changeFileName.mockResolvedValue({});

    const dispatched = await runWorkerSaga(worker, {
      data: { fileName: "b.pdf" },
    });

    expect(dispatched).toEqual([
      { type: PUT_FILE_NAME_SUC },
      { type: OPEN_TOAST, payload: toastStatus.putFileNameSuc },
      { type: CLOSE_MODAL },
      { type: GET_OVERALL },
    ]);
  });

  it("should dispatch putFileNameFal toast when the api returns an error_code", async () => {
    signApi.changeFileName.mockResolvedValue({ error_code: 400001 });

    const dispatched = await runWorkerSaga(worker, {
      data: { fileName: "b.pdf" },
    });

    expect(dispatched).toEqual([
      { type: PUT_FILE_NAME_FAL },
      { type: OPEN_TOAST, payload: toastStatus.putFileNameFal },
    ]);
  });

  it("should dispatch putFileNameFal toast when the api throws", async () => {
    signApi.changeFileName.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, {
      data: { fileName: "b.pdf" },
    });

    expect(dispatched).toEqual([
      { type: PUT_FILE_NAME_FAL },
      { type: OPEN_TOAST, payload: toastStatus.putFileNameFal },
    ]);
  });
});
