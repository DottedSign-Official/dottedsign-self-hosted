import * as publicFormApi from "../../../../apis/publicForm";
import eventListeners from "../../../../redux/sagas/publicForm";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_PUBLIC_FORM_CSV,
  GET_PUBLIC_FORM_CSV_SUC,
  GET_PUBLIC_FORM_CSV_FAL,
} from "../../../../constants/publicFormTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/publicForm", () => ({
  getPublicFormCsv: jest.fn(),
}));
const worker = getWorker(eventListeners, GET_PUBLIC_FORM_CSV);
describe("Redux-saga publicForm/getPublicFormCsv", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch GET_PUBLIC_FORM_CSV_FAL when data is missing", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: undefined,
    });
    expect(publicFormApi.getPublicFormCsv).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_CSV_FAL,
      },
    ]);
  });
  it("should dispatch GET_PUBLIC_FORM_CSV_SUC when api call succeeds", async () => {
    publicFormApi.getPublicFormCsv.mockResolvedValue({
      data: "csv-data",
    });
    const dispatched = await runWorkerSaga(worker, {
      data: {
        form_id: 1,
      },
    });
    expect(publicFormApi.getPublicFormCsv).toHaveBeenCalledWith({
      form_id: 1,
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_CSV_SUC,
      },
    ]);
  });
  it("should dispatch GET_PUBLIC_FORM_CSV_FAL and error toast, then still dispatch SUC when api returns error", async () => {
    publicFormApi.getPublicFormCsv.mockResolvedValue({
      error: true,
    });
    const dispatched = await runWorkerSaga(worker, {
      data: {
        form_id: 1,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_CSV_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.csvFetchFailed,
      },
      {
        type: GET_PUBLIC_FORM_CSV_SUC,
      },
    ]);
  });
  it("should dispatch GET_PUBLIC_FORM_CSV_FAL and common error toast when the api call throws", async () => {
    publicFormApi.getPublicFormCsv.mockRejectedValue(new Error("network"));
    const dispatched = await runWorkerSaga(worker, {
      data: {
        form_id: 1,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_CSV_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
});
