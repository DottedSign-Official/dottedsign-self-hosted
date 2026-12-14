import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_PUBLIC_FORM_SIGN,
  PUT_PUBLIC_FORM_SIGN_SUC,
  PUT_PUBLIC_FORM_SIGN_FAL,
  READ_PUBLIC_FORM,
} from "../../../../constants/signTypes";
import { CLEAR_GUEST_SIGN_LAST_USE } from "../../../../constants/authTypes";
import {
  OPEN_TOAST,
  CLOSE_MODAL,
  OPEN_COVER,
} from "../../../../constants/commonTypes";
import { PDF_TASK_WARNING } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ putPublicFormSign: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("redux-saga/effects", () => ({
  ...jest.requireActual("redux-saga/effects"),
  delay: () => Promise.resolve(),
}));

const worker = getWorker(eventListeners, PUT_PUBLIC_FORM_SIGN);

const baseGetState = () => ({
  publicForm: { signer_infos: [{ signer_type: "signer" }], signerEmail: null },
  sign: {
    publicFormUuid: "uuid1",
    processIds: [0],
    appliedSigns: [],
    attachments: null,
    formToken: "ft1",
  },
});

describe("Redux-saga sign/putPublicFormSign", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
  });

  it("should open the publicFormSignSucc cover on the guest happy path when there is no next signer", async () => {
    signApi.putPublicFormSign.mockResolvedValue({
      data: { form_token: "ft2" },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { isAttaUploaded: false },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: CLEAR_GUEST_SIGN_LAST_USE },
      { type: OPEN_TOAST, payload: toastStatus.putSignSuc },
      { type: PUT_PUBLIC_FORM_SIGN_SUC },
      { type: CLOSE_MODAL },
      { type: CLEAR_GUEST_SIGN_LAST_USE },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.publicFormSignSucc },
      },
    ]);
  });

  it("should dispatch READ_PUBLIC_FORM to continue when the next signer is a form_signer", async () => {
    signApi.putPublicFormSign.mockResolvedValue({
      data: { form_token: "ft2" },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { isAttaUploaded: false },
      {
        getState: () => ({
          publicForm: {
            signer_infos: [{}, { signer_type: "form_signer" }],
            signerEmail: null,
          },
          sign: {
            publicFormUuid: "uuid1",
            processIds: [0],
            appliedSigns: [],
            attachments: null,
            formToken: "ft1",
          },
        }),
      },
    );

    expect(dispatched[dispatched.length - 1]).toEqual({
      type: READ_PUBLIC_FORM,
      data: { isIni: true, form_uuid: "uuid1", form_token: "ft2" },
    });
  });

  it("should toast publicFormSignFal for an unmapped error_code", async () => {
    signApi.putPublicFormSign.mockResolvedValue({ error_code: 999999 });

    const dispatched = await runWorkerSaga(
      worker,
      { isAttaUploaded: false },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: PUT_PUBLIC_FORM_SIGN_FAL },
      { type: OPEN_TOAST, payload: toastStatus.publicFormSignFal },
    ]);
  });

  it("should dispatch PUT_PUBLIC_FORM_SIGN_FAL and commonError toast when the api throws", async () => {
    signApi.putPublicFormSign.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { isAttaUploaded: false },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: PUT_PUBLIC_FORM_SIGN_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
