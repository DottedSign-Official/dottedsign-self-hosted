import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  DELETE_SIGN,
  DELETE_SIGN_SUC,
  DELETE_SIGN_FAL,
  GET_SIGNS,
  GET_SIGNS_SUC,
  SET_SIGNS,
  UPDATE_APPLIED_SIGNS_SUC,
} from "../../../../constants/signTypes";
import { DELETE_STAGE } from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({
  deleteSign: jest.fn(),
  getSigns: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, DELETE_SIGN);

describe("Redux-saga sign/deleteSign", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions and prune applied signs on the happy path", async () => {
    signApi.deleteSign.mockResolvedValue({ data: { category: "signature" } });
    const getState = () => ({
      sign: {
        appliedSigns: [{ obj: { id: "s1" } }, { obj: { id: "s2" } }],
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { payload: { id: "s1" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: DELETE_SIGN_SUC },
      { type: OPEN_TOAST, payload: toastStatus.signDeleteSuc },
      { type: GET_SIGNS, data: { category: "signature" } },
      {
        type: UPDATE_APPLIED_SIGNS_SUC,
        payload: [{ obj: { id: "s2" } }],
      },
      { type: DELETE_STAGE, id: "s1" },
    ]);
  });

  it("should dispatch signDeleteAlreadyDelete toast and refresh signs when error_code is 404030", async () => {
    signApi.deleteSign.mockResolvedValue({
      error_code: 404030,
      error_message: "already deleted",
    });
    signApi.getSigns.mockResolvedValue({ data: [] });

    const dispatched = await runWorkerSaga(worker, { payload: { id: "s1" } });

    expect(dispatched).toEqual([
      { type: DELETE_SIGN_FAL },
      { type: OPEN_TOAST, payload: toastStatus.signDeleteAlreadyDelete },
      { type: GET_SIGNS_SUC },
      {
        type: SET_SIGNS,
        payload: { category: "signature", signs: [] },
      },
    ]);
  });

  it("should dispatch signDeleteFal toast when the api throws", async () => {
    signApi.deleteSign.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { payload: { id: "s1" } });

    expect(dispatched).toEqual([
      { type: DELETE_SIGN_FAL },
      { type: OPEN_TOAST, payload: toastStatus.signDeleteFal },
    ]);
  });
});
