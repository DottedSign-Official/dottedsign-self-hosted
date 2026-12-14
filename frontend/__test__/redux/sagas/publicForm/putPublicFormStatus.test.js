import * as publicFormApi from "../../../../apis/publicForm";
import eventListeners from "../../../../redux/sagas/publicForm";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_PUBLIC_FORM_STATUS,
  PUT_PUBLIC_FORM_STATUS_SUC,
  PUT_PUBLIC_FORM_STATUS_FAL,
  GET_PUBLIC_FORM_ALL,
} from "../../../../constants/publicFormTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import { PUBLIC_FORM_PER_PAGE } from "../../../../constants/constants";
jest.mock("../../../../apis/publicForm", () => ({
  putPublicFormStatus: jest.fn(),
}));
const worker = getWorker(eventListeners, PUT_PUBLIC_FORM_STATUS);
const runPutPublicFormStatusSaga = (
  payload,
  state = {
    publicForm: {
      publicFormCurrentPage: 1,
    },
  },
) => runWorkerSaga(worker, payload, { getState: () => state });
describe("Redux-saga publicForm/putPublicFormStatus", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch PUT_PUBLIC_FORM_STATUS_FAL when data is missing", async () => {
    const dispatched = await runPutPublicFormStatusSaga({
      data: undefined,
    });
    expect(publicFormApi.putPublicFormStatus).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_STATUS_FAL,
      },
    ]);
  });
  it("should dispatch success actions and re-fetch the list when publishing", async () => {
    publicFormApi.putPublicFormStatus.mockResolvedValue({
      data: {},
    });
    const dispatched = await runPutPublicFormStatusSaga(
      {
        data: {
          form_id: 1,
          status: "publish",
        },
      },
      {
        publicForm: {
          publicFormCurrentPage: 3,
        },
      },
    );
    expect(publicFormApi.putPublicFormStatus).toHaveBeenCalledWith({
      form_id: 1,
      status: "publish",
    });
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_STATUS_SUC,
      },
      {
        type: GET_PUBLIC_FORM_ALL,
        data: {
          page: 3,
          per_page: PUBLIC_FORM_PER_PAGE,
        },
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.publishSuc,
      },
    ]);
  });
  it("should dispatch unpublishSuc toast when unpublishing", async () => {
    publicFormApi.putPublicFormStatus.mockResolvedValue({
      data: {},
    });
    const dispatched = await runPutPublicFormStatusSaga({
      data: {
        form_id: 1,
        status: "unpublish",
      },
    });
    expect(dispatched[2]).toEqual({
      type: OPEN_TOAST,
      payload: toastStatus.unpublishSuc,
    });
  });
  it.each([
    [400915, "publicFormDeleted"],
    [400919, "publicFormTemplateModified"],
    [400921, "publicFormReachTarget"],
    [403058, "publicFormReachLimit"],
    [999999, "commonError"],
  ])(
    "should dispatch PUT_PUBLIC_FORM_STATUS_FAL and matching toast for error_code %s",
    async (error_code, toastKey) => {
      publicFormApi.putPublicFormStatus.mockResolvedValue({
        error_code,
      });
      const dispatched = await runPutPublicFormStatusSaga({
        data: {
          form_id: 1,
          status: "publish",
        },
      });
      expect(dispatched).toEqual([
        {
          type: PUT_PUBLIC_FORM_STATUS_FAL,
        },
        {
          type: OPEN_TOAST,
          payload: toastStatus[toastKey],
        },
      ]);
    },
  );
  it("should dispatch PUT_PUBLIC_FORM_STATUS_FAL and common error toast when the api call throws", async () => {
    publicFormApi.putPublicFormStatus.mockRejectedValue(new Error("network"));
    const dispatched = await runPutPublicFormStatusSaga({
      data: {
        form_id: 1,
        status: "publish",
      },
    });
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_STATUS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
});
