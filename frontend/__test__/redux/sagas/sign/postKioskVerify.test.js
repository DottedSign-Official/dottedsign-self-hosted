import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_KIOSK_VERIFY,
  POST_KIOSK_VERIFY_SUC,
  POST_KIOSK_VERIFY_FAL,
} from "../../../../constants/signTypes";
import { SET_USER } from "../../../../constants/authTypes";
import {
  OPEN_TOAST,
  CLOSE_MODAL,
  OPEN_MODAL,
  OPEN_COVER,
} from "../../../../constants/commonTypes";
import { MODAL_TYPE, EMBEDDED_STATUS } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";
import { getDoc } from "../../../../helpers/others";
import getAllViewport from "../../../../helpers/getViewport";

jest.mock("../../../../apis/sign", () => ({ postKioskVerify: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("../../../../helpers/others", () => ({
  ...jest.requireActual("../../../../helpers/others"),
  getDoc: jest.fn(),
}));
jest.mock("../../../../helpers/getViewport", () => jest.fn());

const worker = getWorker(eventListeners, POST_KIOSK_VERIFY);

const baseGetState = () => ({
  sign: { download_link: "https://example.com/f.pdf" },
  pdf: { viewport: [], pdfRotates: [], isRenderDone: true },
});

describe("Redux-saga sign/postKioskVerify", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch CLOSE_MODAL, SET_USER and POST_KIOSK_VERIFY_SUC on the happy path (no stages)", async () => {
    signApi.postKioskVerify.mockResolvedValue({
      data: {
        task_id: "t1",
        current_stage_ids: [],
        stage_infos: [],
        navbar: { title: "n" },
        cc_info: [],
        verify_token: "vt1",
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: SET_USER, payload: { isFake: true } },
      {
        type: POST_KIOSK_VERIFY_SUC,
        payload: {
          task_id: "t1",
          isMyTurn: true,
          has_order: true,
          taskBlocks: [],
          ccInfos: [],
          kiosk_sign_token: "vt1",
          navbar: { title: "n" },
        },
      },
    ]);
  });

  it("should open the kioskSignerInfo consent modal for error_code 400901", async () => {
    signApi.postKioskVerify.mockResolvedValue({
      error_code: 400901,
      signer_requisite: ["email"],
      signer_role: "signer",
      task_name: "task",
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      { getState: baseGetState },
    );

    expect(dispatched[0]).toEqual({ type: POST_KIOSK_VERIFY_FAL });
    expect(dispatched[1]).toEqual({ type: CLOSE_MODAL });
    expect(dispatched[2].type).toBe(OPEN_MODAL);
    expect(dispatched[2].payload.modalType).toBe(MODAL_TYPE.consent);
    expect(dispatched[2].payload.modalData.confirmData.payload.modalType).toBe(
      MODAL_TYPE.kioskSignerInfo,
    );
  });

  it("should toast emailDomainError for error_code 400201", async () => {
    signApi.postKioskVerify.mockResolvedValue({ error_code: 400201 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: POST_KIOSK_VERIFY_FAL },
      { type: OPEN_TOAST, payload: toastStatus.emailDomainError },
    ]);
  });

  it("should open commonError cover for an unmapped error_code", async () => {
    signApi.postKioskVerify.mockResolvedValue({ error_code: 999999 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: POST_KIOSK_VERIFY_FAL },
      { type: CLOSE_MODAL },
      {
        type: OPEN_COVER,
        payload: { coverType: EMBEDDED_STATUS.commonError },
      },
    ]);
  });

  it("should open unableFetchTemplate cover when the pdf doc cannot be fetched", async () => {
    getDoc.mockResolvedValue(null);
    signApi.postKioskVerify.mockResolvedValue({
      data: {
        task_id: "t1",
        current_stage_ids: [],
        stage_infos: [],
        navbar: {},
        cc_info: [],
        verify_token: "vt1",
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      {
        getState: () => ({
          sign: { download_link: "https://example.com/f.pdf" },
          pdf: { viewport: [], pdfRotates: [], isRenderDone: false },
        }),
      },
    );

    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: SET_USER, payload: { isFake: true } },
      { type: POST_KIOSK_VERIFY_FAL },
      {
        type: OPEN_COVER,
        payload: { coverType: EMBEDDED_STATUS.unableFetchTemplate },
      },
    ]);
    expect(getAllViewport).not.toHaveBeenCalled();
  });

  it("should dispatch POST_KIOSK_VERIFY_FAL and unableFetchTemplate cover when the api throws", async () => {
    signApi.postKioskVerify.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { data: { sign_task_id: "t1" } },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: POST_KIOSK_VERIFY_FAL },
      {
        type: OPEN_COVER,
        payload: { coverType: EMBEDDED_STATUS.unableFetchTemplate },
      },
    ]);
  });
});
