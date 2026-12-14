import * as publicFormApi from "../../../../apis/publicForm";
import eventListeners from "../../../../redux/sagas/publicForm";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_PUBLIC_FORM_COMPRESS,
  PUT_PUBLIC_FORM_COMPRESS_SUC,
  PUT_PUBLIC_FORM_COMPRESS_FAL,
} from "../../../../constants/publicFormTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import { GET_SIGNING_GROUP } from "../../../../constants/settingsTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/publicForm", () => ({
  putPublicFormCompress: jest.fn(),
}));
const worker = getWorker(eventListeners, PUT_PUBLIC_FORM_COMPRESS);
const runPutPublicFormCompressSaga = (payload, state) =>
  runWorkerSaga(worker, payload, { getState: () => state });
describe("Redux-saga publicForm/putPublicFormCompress", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch PUT_PUBLIC_FORM_COMPRESS_FAL and error toast when there is no logged-in user", async () => {
    const dispatched = await runPutPublicFormCompressSaga(
      {
        data: {},
      },
      {
        auth: {
          user: null,
        },
      },
    );
    expect(publicFormApi.putPublicFormCompress).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_COMPRESS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
  it("should dispatch success actions and refresh the signing group on success", async () => {
    publicFormApi.putPublicFormCompress.mockResolvedValue({
      data: {
        compressed: true,
      },
    });
    const dispatched = await runPutPublicFormCompressSaga(
      {
        data: {
          form_id: 1,
        },
      },
      {
        auth: {
          user: {
            email: "user@example.com",
          },
        },
      },
    );
    expect(publicFormApi.putPublicFormCompress).toHaveBeenCalledWith({
      form_id: 1,
    });
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_COMPRESS_SUC,
        payload: {
          compressed: true,
        },
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.putPublicFormCompressSuc,
        data: "user@example.com",
      },
      {
        type: GET_SIGNING_GROUP,
        data: {
          page: 1,
        },
      },
    ]);
  });
  it("should dispatch PUT_PUBLIC_FORM_COMPRESS_FAL and processing toast for error_code 400935", async () => {
    publicFormApi.putPublicFormCompress.mockResolvedValue({
      error_code: 400935,
    });
    const dispatched = await runPutPublicFormCompressSaga(
      {
        data: {
          form_id: 1,
        },
      },
      {
        auth: {
          user: {
            email: "user@example.com",
          },
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_COMPRESS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.putPublicFormCompressFalProcessing,
      },
    ]);
  });
  it("should dispatch PUT_PUBLIC_FORM_COMPRESS_FAL and invalid toast for error_code 400918", async () => {
    publicFormApi.putPublicFormCompress.mockResolvedValue({
      error_code: 400918,
    });
    const dispatched = await runPutPublicFormCompressSaga(
      {
        data: {
          form_id: 1,
        },
      },
      {
        auth: {
          user: {
            email: "user@example.com",
          },
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_COMPRESS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.putPublicFormCompressFalInvalid,
      },
    ]);
  });
  it("should dispatch PUT_PUBLIC_FORM_COMPRESS_FAL and common error toast for other error codes", async () => {
    publicFormApi.putPublicFormCompress.mockResolvedValue({
      error_code: 999999,
    });
    const dispatched = await runPutPublicFormCompressSaga(
      {
        data: {
          form_id: 1,
        },
      },
      {
        auth: {
          user: {
            email: "user@example.com",
          },
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_COMPRESS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
  it("should dispatch PUT_PUBLIC_FORM_COMPRESS_FAL and common error toast when the api call throws", async () => {
    publicFormApi.putPublicFormCompress.mockRejectedValue(new Error("network"));
    const dispatched = await runPutPublicFormCompressSaga(
      {
        data: {
          form_id: 1,
        },
      },
      {
        auth: {
          user: {
            email: "user@example.com",
          },
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: PUT_PUBLIC_FORM_COMPRESS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
});
