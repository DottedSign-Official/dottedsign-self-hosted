import * as publicFormApi from "../../../../apis/publicForm";
import eventListeners from "../../../../redux/sagas/publicForm";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  DELETE_PUBLIC_FORM,
  DELETE_PUBLIC_FORM_SUC,
  DELETE_PUBLIC_FORM_FAL,
  GET_PUBLIC_FORM_ALL,
} from "../../../../constants/publicFormTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import { PUBLIC_FORM_PER_PAGE } from "../../../../constants/constants";
jest.mock("../../../../apis/publicForm", () => ({
  deletePublicForm: jest.fn(),
}));
const worker = getWorker(eventListeners, DELETE_PUBLIC_FORM);
const runDeletePublicFormSaga = (
  payload,
  state = {
    publicForm: {},
  },
) => runWorkerSaga(worker, payload, { getState: () => state });
describe("Redux-saga publicForm/deletePublicForm", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should dispatch DELETE_PUBLIC_FORM_FAL and error toast when form_id is missing", async () => {
    const dispatched = await runDeletePublicFormSaga({
      data: {},
    });
    expect(publicFormApi.deletePublicForm).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      {
        type: DELETE_PUBLIC_FORM_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.deletePublicFormFal,
      },
    ]);
  });
  it("should dispatch success actions and re-fetch the list on success", async () => {
    publicFormApi.deletePublicForm.mockResolvedValue({
      data: {},
    });
    const dispatched = await runDeletePublicFormSaga(
      {
        data: {
          form_id: "1",
        },
      },
      {
        publicForm: {
          publicFormCurrentPage: 2,
        },
      },
    );
    expect(publicFormApi.deletePublicForm).toHaveBeenCalledWith("1");
    expect(dispatched).toEqual([
      {
        type: DELETE_PUBLIC_FORM_SUC,
      },
      {
        type: GET_PUBLIC_FORM_ALL,
        data: {
          page: 2,
          per_page: PUBLIC_FORM_PER_PAGE,
          isDelete: true,
        },
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.deletePublicFormSuc,
      },
    ]);
  });
  it("should dispatch DELETE_PUBLIC_FORM_FAL and error toast when api returns error_code", async () => {
    publicFormApi.deletePublicForm.mockResolvedValue({
      error_code: 400002,
    });
    const dispatched = await runDeletePublicFormSaga({
      data: {
        form_id: "1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: DELETE_PUBLIC_FORM_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.deletePublicFormFal,
      },
    ]);
  });
  it("should dispatch DELETE_PUBLIC_FORM_FAL and common error toast when the api call throws", async () => {
    publicFormApi.deletePublicForm.mockRejectedValue(new Error("network"));
    const dispatched = await runDeletePublicFormSaga({
      data: {
        form_id: "1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: DELETE_PUBLIC_FORM_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
});
