import Router from "next/router";
import * as publicFormApi from "../../../../apis/publicForm";
import eventListeners from "../../../../redux/sagas/publicForm";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_PUBLIC_FORM_PREVIEW,
  GET_PUBLIC_FORM_PREVIEW_SUC,
  GET_PUBLIC_FORM_PREVIEW_FAL,
  SET_PREVIEW_EMAIL,
} from "../../../../constants/publicFormTypes";
import { SET_PUBLIC_FORM_INI } from "../../../../constants/authTypes";
import { SET_IS_PUBLIC_FORM_SIGNING } from "../../../../constants/signTypes";
import {
  OPEN_TOAST,
  OPEN_MODAL,
  CLOSE_MODAL,
  OPEN_COVER,
} from "../../../../constants/commonTypes";
import { SET_USER } from "../../../../constants/authTypes";
import { READ_PUBLIC_FORM } from "../../../../constants/signTypes";
import toastStatus from "../../../../constants/toast";
import {
  PREVIEW_ERROR,
  MODAL_TYPE,
  EMBEDDED_STATUS,
} from "../../../../constants/constants";
jest.mock("../../../../apis/publicForm", () => ({
  getPublicFormPreview: jest.fn(),
  startPublicForm: jest.fn(),
}));
jest.mock("next/router", () => ({
  push: jest.fn(),
}));
const worker = getWorker(eventListeners, GET_PUBLIC_FORM_PREVIEW);
let usingFakeTimers = false;
const useFakeTimers = () => {
  usingFakeTimers = true;
  jest.useFakeTimers();
};
const runGetPublicFormPreviewSaga = (
  payload,
  state = {
    pdf: {
      isRenderDone: true,
    },
  },
) => runWorkerSaga(worker, payload, { getState: () => state });
describe("Redux-saga publicForm/getPublicFormPreview", () => {
  afterEach(() => {
    jest.clearAllMocks();
    if (usingFakeTimers) {
      jest.runOnlyPendingTimers();
    }
    jest.useRealTimers();
    usingFakeTimers = false;
  });
  it("should dispatch SET_PREVIEW_EMAIL when signer_email is provided", async () => {
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      error_code: 400001,
    });
    const dispatched = await runGetPublicFormPreviewSaga({
      data: {
        form_uuid: "uuid",
        signer_email: "a@b.com",
      },
    });
    expect(dispatched[0]).toEqual({
      type: SET_PREVIEW_EMAIL,
      payload: "a@b.com",
    });
  });
  it("should open consent modal when signer info is required on initial load (error_code 400901 & isIni)", async () => {
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      error_code: 400901,
      signer_requisite: "req",
      signer_role: "role",
      form_name: "name",
      form_description: "desc",
    });
    const dispatched = await runGetPublicFormPreviewSaga({
      data: {
        form_uuid: "uuid",
        isIni: true,
      },
    });
    expect(dispatched.map((a) => a.type)).toEqual([
      SET_PUBLIC_FORM_INI,
      SET_IS_PUBLIC_FORM_SIGNING,
      GET_PUBLIC_FORM_PREVIEW_FAL,
      OPEN_MODAL,
    ]);
    expect(dispatched[1]).toEqual({
      type: SET_IS_PUBLIC_FORM_SIGNING,
      payload: {
        form_uuid: "uuid",
      },
    });
    expect(dispatched[3].payload.modalType).toBe(MODAL_TYPE.consent);
  });
  it("should dispatch email format error toast for error_code 400220", async () => {
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      error_code: 400220,
    });
    const dispatched = await runGetPublicFormPreviewSaga({
      data: {
        form_uuid: "uuid",
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_PREVIEW_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.emailFormatError,
      },
    ]);
  });
  it("should dispatch signer info error toast for error_code 400901 without isIni", async () => {
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      error_code: 400901,
    });
    const dispatched = await runGetPublicFormPreviewSaga({
      data: {
        form_uuid: "uuid",
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_PREVIEW_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.signerInfoError,
      },
    ]);
  });
  it.each([400916, 400915])(
    "should open the publicFormUnavailable cover for error_code %s",
    async (error_code) => {
      publicFormApi.getPublicFormPreview.mockResolvedValue({
        error_code,
      });
      const dispatched = await runGetPublicFormPreviewSaga({
        data: {
          form_uuid: "uuid",
        },
      });
      expect(dispatched).toEqual([
        {
          type: GET_PUBLIC_FORM_PREVIEW_FAL,
        },
        {
          type: CLOSE_MODAL,
        },
        {
          type: OPEN_COVER,
          payload: {
            coverType: PREVIEW_ERROR.publicFormUnavailable,
          },
        },
      ]);
    },
  );
  it("should open the generic publicForm cover for unknown error codes", async () => {
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      error_code: 500000,
    });
    const dispatched = await runGetPublicFormPreviewSaga({
      data: {
        form_uuid: "uuid",
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_PREVIEW_FAL,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_COVER,
        payload: {
          coverType: PREVIEW_ERROR.publicForm,
        },
      },
    ]);
  });
  it("should open task usage limit modal when startPublicForm returns error_code 403032", async () => {
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      data: {},
    });
    publicFormApi.startPublicForm.mockResolvedValue({
      error_code: 403032,
    });
    const dispatched = await runGetPublicFormPreviewSaga({
      data: {
        form_uuid: "uuid",
        signer_name: "n",
      },
    });
    expect(dispatched).toEqual([
      {
        type: SET_USER,
        payload: {
          isFake: true,
          user: expect.any(Object),
        },
      },
      {
        type: OPEN_MODAL,
        payload: {
          modalType: MODAL_TYPE.taskUsageLimitWarning,
          modalData: {
            isPublicForm: true,
          },
        },
      },
      {
        type: GET_PUBLIC_FORM_PREVIEW_FAL,
      },
    ]);
  });
  it("should show invalid-form toast, close modal and redirect to /tasks when startPublicForm returns an unknown error", async () => {
    useFakeTimers();
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      data: {},
    });
    publicFormApi.startPublicForm.mockResolvedValue({
      error_code: 400500,
    });
    const promise = runGetPublicFormPreviewSaga({
      data: {
        form_uuid: "uuid",
      },
    });
    await jest.advanceTimersByTimeAsync(5000);
    const dispatched = await promise;
    expect(dispatched).toEqual([
      {
        type: SET_USER,
        payload: {
          isFake: true,
          user: expect.any(Object),
        },
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.publicFormInvalid,
      },
      {
        type: GET_PUBLIC_FORM_PREVIEW_FAL,
      },
      {
        type: CLOSE_MODAL,
      },
    ]);
    expect(Router.push).toHaveBeenCalledWith("/tasks");
  });
  it("should show unable-to-fetch-template cover when pdf rendering times out", async () => {
    useFakeTimers();
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      data: {
        form_name: "name",
        description: "desc",
        form_info: {
          download_link: "link",
        },
      },
      signer_infos: [],
    });
    publicFormApi.startPublicForm.mockResolvedValue({
      data: {
        form_token: "token",
      },
    });
    const promise = runGetPublicFormPreviewSaga(
      {
        data: {
          form_uuid: "uuid",
          signer_name: "n",
          signer_email: "e",
        },
      },
      {
        pdf: {
          isRenderDone: false,
        },
      },
    );
    await jest.advanceTimersByTimeAsync(20000);
    const dispatched = await promise;
    const types = dispatched.map((a) => a.type);
    expect(types).toContain(GET_PUBLIC_FORM_PREVIEW_SUC);
    expect(types).toContain(CLOSE_MODAL);
    expect(dispatched[dispatched.length - 2]).toEqual({
      type: GET_PUBLIC_FORM_PREVIEW_FAL,
    });
    expect(dispatched[dispatched.length - 1]).toEqual({
      type: OPEN_COVER,
      payload: {
        coverType: EMBEDDED_STATUS.unableFetchTemplate,
      },
    });
  });
  it("should dispatch READ_PUBLIC_FORM once the pdf finishes rendering", async () => {
    publicFormApi.getPublicFormPreview.mockResolvedValue({
      data: {
        form_name: "name",
        description: "desc",
        form_info: {
          download_link: "link",
        },
      },
      signer_infos: [],
    });
    publicFormApi.startPublicForm.mockResolvedValue({
      data: {
        form_token: "token",
      },
    });
    const dispatched = await runGetPublicFormPreviewSaga(
      {
        data: {
          form_uuid: "uuid",
          signer_name: "n",
          signer_email: "e",
        },
      },
      {
        pdf: {
          isRenderDone: true,
        },
      },
    );
    const readAction = dispatched.find((a) => a.type === READ_PUBLIC_FORM);
    expect(readAction).toEqual({
      type: READ_PUBLIC_FORM,
      data: {
        form_uuid: "uuid",
        signer_name: "n",
        signer_email: "e",
        form_token: "token",
      },
    });
  });
  it("should dispatch failure toast and redirect to /tasks when the api call throws", async () => {
    useFakeTimers();
    publicFormApi.getPublicFormPreview.mockRejectedValue(new Error("network"));
    const promise = runGetPublicFormPreviewSaga({
      data: {
        form_uuid: "uuid",
      },
    });
    await jest.advanceTimersByTimeAsync(5000);
    const dispatched = await promise;
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_PREVIEW_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
    expect(Router.push).toHaveBeenCalledWith("/tasks");
  });
});
