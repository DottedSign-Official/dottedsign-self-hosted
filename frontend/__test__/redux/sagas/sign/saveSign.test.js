import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga, respondTo } from "../testUtils";
import {
  SAVE_SIGN,
  SAVE_SIGN_SUC,
  SAVE_SIGN_FAL,
  GET_SIGNS,
  IMAGE_PROCESSING_SUC,
} from "../../../../constants/signTypes";
import { OPEN_TOAST, OPEN_MODAL } from "../../../../constants/commonTypes";
import {
  SIGNATURE_CATEGORY,
  MODAL_TYPE,
} from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({
  saveSign: jest.fn(),
  getSigns: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, SAVE_SIGN);
const getState = () => ({ sign: { code: null } });

describe("Redux-saga sign/saveSign", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch SAVE_SIGN_SUC and refresh GET_SIGNS on the non-stamp happy path", async () => {
    signApi.saveSign.mockResolvedValue({ data: { id: "sig1" } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { category: SIGNATURE_CATEGORY.SIGNATURE, raw: "abc" } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: SAVE_SIGN_SUC, payload: { id: "sig1" } },
      {
        type: OPEN_TOAST,
        payload: toastStatus.signSaveSuc,
        toastId: null,
      },
      { type: GET_SIGNS, data: { category: SIGNATURE_CATEGORY.SIGNATURE } },
    ]);
  });

  it("should dispatch SAVE_SIGN_FAL and signOversize toast when a stamp file exceeds the size limit", async () => {
    const dispatched = await runWorkerSaga(
      worker,
      {
        data: {
          category: SIGNATURE_CATEGORY.STAMP,
          file: { size: 10000001 },
        },
      },
      { getState },
    );

    expect(signApi.saveSign).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: SAVE_SIGN_FAL },
      { type: OPEN_TOAST, payload: toastStatus.signOversize },
    ]);
  });

  it("should proceed to save after the stamp image-processing modal resolves", async () => {
    signApi.saveSign.mockResolvedValue({ data: { id: "stamp1" } });

    const dispatched = await runWorkerSaga(
      worker,
      {
        data: {
          category: SIGNATURE_CATEGORY.STAMP,
          file: { size: 100 },
          file_type: "png",
          raw: "rawbase64",
        },
      },
      {
        getState,
        onDispatch: respondTo(OPEN_MODAL, {
          type: IMAGE_PROCESSING_SUC,
          data: { category: SIGNATURE_CATEGORY.STAMP, raw: "processed" },
        }),
      },
    );

    expect(signApi.saveSign).toHaveBeenCalledWith({
      category: SIGNATURE_CATEGORY.STAMP,
      raw: "processed",
    });
    expect(dispatched[0].type).toBe(OPEN_MODAL);
    expect(dispatched[0].payload.modalType).toBe(MODAL_TYPE.consent);
    expect(dispatched.slice(1)).toEqual([
      { type: SAVE_SIGN_SUC, payload: { id: "stamp1" } },
      {
        type: OPEN_TOAST,
        payload: toastStatus.signSaveSuc,
        toastId: "Stamp-uplod-suces",
      },
      { type: GET_SIGNS, data: { category: SIGNATURE_CATEGORY.STAMP } },
    ]);
  });

  it("should dispatch signSaveAlreadyExist toast and refresh the sign list when the api throws a known error code", async () => {
    signApi.saveSign.mockResolvedValue({ error_code: 4001312 });
    signApi.getSigns.mockResolvedValue({ data: [] });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { category: SIGNATURE_CATEGORY.SIGNATURE, raw: "abc" } },
      { getState },
    );

    expect(dispatched[0]).toEqual({ type: SAVE_SIGN_FAL });
    expect(dispatched[1]).toEqual({
      type: OPEN_TOAST,
      payload: toastStatus.signSaveAlreadyExist,
    });
  });
});
