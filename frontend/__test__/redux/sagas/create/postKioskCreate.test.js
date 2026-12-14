import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_KIOSK_CREATE,
  POST_KIOSK_CREATE_SUC,
  POST_KIOSK_CREATE_FAL,
  RESET_CREATE,
} from "../../../../constants/createTypes";
import { OPEN_COVER, OPEN_TOAST } from "../../../../constants/commonTypes";
import { SET_TASK_ID } from "../../../../constants/signTypes";
import { EMBEDDED_STATUS } from "../../../../constants/constants";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";

// NOTE: postKioskCreate has 4 early-return validations before it ever calls

jest.mock("../../../../apis/create", () => ({
  getTemplate: jest.fn(),
  postKiosk: jest.fn(),
}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, POST_KIOSK_CREATE);

describe("Redux-saga create/postKioskCreate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch a paramsError cover when template_id or stages are missing", async () => {
    const dispatched = await runWorkerSaga(
      worker,
      { data: { stages: [] } },
      { getState: () => ({ auth: {} }) },
    );

    expect(createApi.getTemplate).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: POST_KIOSK_CREATE_FAL },
      { type: OPEN_COVER, payload: { coverType: EMBEDDED_STATUS.paramsError } },
    ]);
  });

  it("should dispatch an unableFetchTemplate cover when the template api returns no detail", async () => {
    createApi.getTemplate.mockResolvedValue({});

    const dispatched = await runWorkerSaga(
      worker,
      { data: { template_id: "tmpl-1", stages: [{}] } },
      { getState: () => ({ auth: {} }) },
    );

    expect(dispatched).toEqual([
      { type: POST_KIOSK_CREATE_FAL },
      {
        type: OPEN_COVER,
        payload: { coverType: EMBEDDED_STATUS.unableFetchTemplate },
      },
    ]);
  });

  it("should dispatch an invalidTemplate cover when the stage count does not match the template", async () => {
    createApi.getTemplate.mockResolvedValue({ data: { detail: [{}, {}] } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { template_id: "tmpl-1", stages: [{}] } },
      { getState: () => ({ auth: {} }) },
    );

    expect(dispatched).toEqual([
      { type: POST_KIOSK_CREATE_FAL },
      {
        type: OPEN_COVER,
        payload: { coverType: EMBEDDED_STATUS.invalidTemplate },
      },
    ]);
  });

  it("should reset create and toast when the template has no order and the caller is front desk", async () => {
    createApi.getTemplate.mockResolvedValue({
      data: { detail: [{}], has_order: false },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { template_id: "tmpl-1", stages: [{}] } },
      { getState: () => ({ auth: { isFrontDesk: true } }) },
    );

    expect(dispatched).toEqual([
      { type: POST_KIOSK_CREATE_FAL },
      { type: RESET_CREATE },
      { type: OPEN_TOAST, payload: toastStatus.frontDeskTemplateError },
    ]);
  });

  it("should dispatch an orderInvalidTemplate cover when the template has no order and the caller is not front desk", async () => {
    createApi.getTemplate.mockResolvedValue({
      data: { detail: [{}], has_order: false },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { template_id: "tmpl-1", stages: [{}] } },
      { getState: () => ({ auth: { isFrontDesk: false } }) },
    );

    expect(dispatched).toEqual([
      { type: POST_KIOSK_CREATE_FAL },
      {
        type: OPEN_COVER,
        payload: { coverType: EMBEDDED_STATUS.orderInvalidTemplate },
      },
    ]);
  });

  it("should create the kiosk task and dispatch SET_TASK_ID on the happy path", async () => {
    createApi.getTemplate.mockResolvedValue({
      data: { detail: [{}], has_order: true },
    });
    createApi.postKiosk.mockResolvedValue({ data: { sign_task_id: "task-1" } });
    const data = { template_id: "tmpl-1", stages: [{}] };

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      {
        getState: () => ({
          auth: { isFrontDesk: false },
          create: { files: [], thumbnail: "existing-thumbnail" },
        }),
      },
    );

    expect(createApi.postKiosk).toHaveBeenCalledWith({ ...data, file: null });
    expect(dispatched).toEqual([
      { type: POST_KIOSK_CREATE_SUC },
      { type: SET_TASK_ID, payload: "task-1" },
    ]);
  });
});
