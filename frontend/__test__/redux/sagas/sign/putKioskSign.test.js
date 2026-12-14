import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_KIOSK_SIGN,
  PUT_KIOSK_SIGN_SUC,
  PUT_KIOSK_SIGN_FAL,
  RESET_SIGN,
  POST_KIOSK_VERIFY,
} from "../../../../constants/signTypes";
import { SET_USER } from "../../../../constants/authTypes";
import {
  OPEN_TOAST,
  CLOSE_MODAL,
  OPEN_COVER,
} from "../../../../constants/commonTypes";
import {
  PDF_TASK_PERSONAL_STATUS,
  SIGNATURE_CATEGORY,
  EMBEDDED_STATUS,
} from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";
import Router from "next/router";

jest.mock("../../../../apis/sign", () => ({ putKioskSign: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ push: jest.fn() }));
jest.mock("redux-saga/effects", () => ({
  ...jest.requireActual("redux-saga/effects"),
  delay: () => Promise.resolve(),
}));

const worker = getWorker(eventListeners, PUT_KIOSK_SIGN);

const baseGetState = () => ({
  sign: { kiosk_sign_token: "vt1", attachments: null },
});

const baseSign = {
  blockid: "b1",
  obj: { category: SIGNATURE_CATEGORY.SIGNATURE, id: "sig1" },
  options: {},
};

describe("Redux-saga sign/putKioskSign", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should push to /task and reset when the last stage is done", async () => {
    signApi.putKioskSign.mockResolvedValue({
      data: { stage_infos: [{ action_type: PDF_TASK_PERSONAL_STATUS.done }] },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { task_id: "t1", signs: [baseSign] } },
      { getState: baseGetState },
    );

    expect(signApi.putKioskSign).toHaveBeenCalledWith({
      sign_task_id: "t1",
      signature_info: [
        { object_id: "b1", type: "guest_signature", value: "sig1" },
      ],
      verify_info: { verify_token: "vt1" },
    });
    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.putSignSuc },
      { type: PUT_KIOSK_SIGN_SUC },
      { type: CLOSE_MODAL },
      { type: SET_USER, payload: { isFake: false } },
      { type: RESET_SIGN },
    ]);
    expect(Router.push).toHaveBeenCalledWith("/task?taskId=t1");
  });

  it("should dispatch POST_KIOSK_VERIFY to continue when the last stage is not done", async () => {
    signApi.putKioskSign.mockResolvedValue({
      data: { stage_infos: [{ action_type: "processing" }] },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { task_id: "t1", signs: [baseSign], dispatch: "d" } },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.putSignSuc },
      { type: PUT_KIOSK_SIGN_SUC },
      { type: CLOSE_MODAL },
      {
        type: POST_KIOSK_VERIFY,
        data: { sign_task_id: "t1", dispatch: "d" },
      },
    ]);
  });

  it("should open the kioskStageVerifyFailed cover for error_code 406031", async () => {
    signApi.putKioskSign.mockResolvedValue({ error_code: 406031 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { task_id: "t1", signs: [] } },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: PUT_KIOSK_SIGN_FAL },
      { type: CLOSE_MODAL },
      {
        type: OPEN_COVER,
        payload: { coverType: EMBEDDED_STATUS.kioskStageVerifyFailed },
      },
    ]);
  });

  it("should dispatch PUT_KIOSK_SIGN_FAL when the api throws", async () => {
    signApi.putKioskSign.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { data: { task_id: "t1", signs: [] } },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([{ type: PUT_KIOSK_SIGN_FAL }]);
  });
});
