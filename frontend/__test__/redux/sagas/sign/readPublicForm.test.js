import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  READ_PUBLIC_FORM,
  READ_PUBLIC_FORM_SUC,
  READ_PUBLIC_FORM_FAL,
  RESET_SIGN_ONLY,
  SET_IS_PUBLIC_FORM_SIGNING,
  SET_IS_PUBLIC_FORM,
  UPDATE_APPLIED_SIGNS_SUC,
} from "../../../../constants/signTypes";
import { SET_PUBLIC_FORM_INI } from "../../../../constants/authTypes";
import {
  OPEN_TOAST,
  CLOSE_MODAL,
  OPEN_MODAL,
  OPEN_COVER,
} from "../../../../constants/commonTypes";
import { MODAL_TYPE, PREVIEW_ERROR } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";
import { parseTaskToNavbar } from "../../../../apis/middleware/helpers/tasks";

jest.mock("../../../../apis/sign", () => ({ readPublicForm: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("../../../../apis/middleware/helpers/tasks", () => ({
  parseTaskToNavbar: jest.fn(() => ({})),
}));

const worker = getWorker(eventListeners, READ_PUBLIC_FORM);

const baseGetState = () => ({
  publicForm: { description: "desc" },
  pdf: { viewport: [], pdfRotates: [] },
});

describe("Redux-saga sign/readPublicForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    parseTaskToNavbar.mockReturnValue({});
  });

  it("should dispatch READ_PUBLIC_FORM_SUC and UPDATE_APPLIED_SIGNS_SUC on the no-stage happy path", async () => {
    signApi.readPublicForm.mockResolvedValue({
      data: { task_id: "t1", stage_infos: [] },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { form_uuid: "uuid1", form_token: "ft1" } },
      { getState: baseGetState },
    );

    expect(dispatched[0]).toEqual({ type: SET_PUBLIC_FORM_INI });
    expect(dispatched[1]).toEqual({ type: RESET_SIGN_ONLY });
    expect(dispatched[2]).toEqual({
      type: SET_IS_PUBLIC_FORM_SIGNING,
      payload: { form_uuid: "uuid1" },
    });
    expect(dispatched[3]).toEqual({ type: SET_IS_PUBLIC_FORM, payload: true });
    expect(dispatched[4]).toEqual({ type: CLOSE_MODAL });
    expect(dispatched[5].type).toBe(READ_PUBLIC_FORM_SUC);
    expect(dispatched[5].payload).toMatchObject({
      task_id: "t1",
      processIds: [],
      isMyTurn: true,
      has_order: true,
      signTaskStatus: "waiting",
      taskBlocks: [],
      formToken: "ft1",
    });
    expect(dispatched[6]).toEqual({
      type: UPDATE_APPLIED_SIGNS_SUC,
      payload: [],
    });
  });

  it("should toast emailFormatError for error_code 400220", async () => {
    signApi.readPublicForm.mockResolvedValue({ error_code: 400220 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { form_uuid: "uuid1" } },
      { getState: baseGetState },
    );

    expect(dispatched).toEqual([
      { type: SET_PUBLIC_FORM_INI },
      { type: RESET_SIGN_ONLY },
      { type: SET_IS_PUBLIC_FORM_SIGNING, payload: { form_uuid: "uuid1" } },
      { type: SET_IS_PUBLIC_FORM, payload: true },
      { type: OPEN_TOAST, payload: toastStatus.emailFormatError },
    ]);
  });

  it("should open the publicFormSignerInfo consent modal for error_code 400901 when isIni", async () => {
    signApi.readPublicForm.mockResolvedValue({
      error_code: 400901,
      signer_requisite: ["email"],
      signer_role: "signer",
      form_name: "form",
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { isIni: true, form_uuid: "uuid1", form_token: "ft1" } },
      { getState: baseGetState },
    );

    expect(dispatched[4]).toEqual({ type: READ_PUBLIC_FORM_FAL });
    expect(dispatched[5].type).toBe(OPEN_MODAL);
    expect(dispatched[5].payload.modalType).toBe(MODAL_TYPE.consent);
    expect(dispatched[5].payload.modalData.confirmData.payload.modalType).toBe(
      MODAL_TYPE.publicFormSignerInfo,
    );
  });

  it("should open the publicFormUnavailable cover for an unmapped error_code", async () => {
    signApi.readPublicForm.mockResolvedValue({ error_code: 999999 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { form_uuid: "uuid1" } },
      { getState: baseGetState },
    );

    expect(dispatched[4]).toEqual({ type: READ_PUBLIC_FORM_FAL });
    expect(dispatched[5]).toEqual({ type: CLOSE_MODAL });
    expect(dispatched[6]).toEqual({
      type: OPEN_COVER,
      payload: { coverType: PREVIEW_ERROR.publicFormUnavailable },
    });
  });

  it("should dispatch READ_PUBLIC_FORM_FAL and commonError toast when the api throws", async () => {
    signApi.readPublicForm.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { data: { form_uuid: "uuid1" } },
      { getState: baseGetState },
    );

    expect(dispatched[4]).toEqual({ type: READ_PUBLIC_FORM_FAL });
    expect(dispatched[5]).toEqual({
      type: OPEN_TOAST,
      payload: toastStatus.commonError,
    });
  });
});
