import * as publicFormApi from "../../../../apis/publicForm";
import eventListeners from "../../../../redux/sagas/publicForm";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_PUBLIC_FORM_ALL,
  GET_PUBLIC_FORM_ALL_SUC,
  GET_PUBLIC_FORM_ALL_FAL,
} from "../../../../constants/publicFormTypes";
jest.mock("../../../../apis/publicForm", () => ({
  getPublicFormAll: jest.fn(),
}));
const worker = getWorker(eventListeners, GET_PUBLIC_FORM_ALL);
describe("Redux-saga publicForm/getPublicFormAll", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should call getPublicFormAll api with data excluding isDelete flag", async () => {
    publicFormApi.getPublicFormAll.mockResolvedValue({
      data: {
        forms: [
          {
            id: 1,
          },
        ],
        current_page: 1,
      },
    });
    await runWorkerSaga(worker, {
      data: {
        page: 1,
        per_page: 10,
        isDelete: true,
      },
    });
    expect(publicFormApi.getPublicFormAll).toHaveBeenCalledWith({
      page: 1,
      per_page: 10,
    });
  });
  it("should dispatch GET_PUBLIC_FORM_ALL_SUC with response data on success", async () => {
    const resp = {
      data: {
        forms: [
          {
            id: 1,
          },
        ],
        current_page: 2,
      },
    };
    publicFormApi.getPublicFormAll.mockResolvedValue(resp);
    const dispatched = await runWorkerSaga(worker, {
      data: {
        page: 2,
        per_page: 10,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_ALL_SUC,
        payload: resp.data,
      },
    ]);
  });
  it("should decrement current_page when deleting the last item on a page beyond page 1", async () => {
    const resp = {
      data: {
        forms: [],
        current_page: 3,
      },
    };
    publicFormApi.getPublicFormAll.mockResolvedValue(resp);
    const dispatched = await runWorkerSaga(worker, {
      data: {
        page: 3,
        per_page: 10,
        isDelete: true,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_ALL_SUC,
        payload: {
          forms: [],
          current_page: 2,
        },
      },
    ]);
  });
  it("should not decrement current_page when isDelete but on page 1", async () => {
    const resp = {
      data: {
        forms: [],
        current_page: 1,
      },
    };
    publicFormApi.getPublicFormAll.mockResolvedValue(resp);
    const dispatched = await runWorkerSaga(worker, {
      data: {
        page: 1,
        per_page: 10,
        isDelete: true,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_ALL_SUC,
        payload: {
          forms: [],
          current_page: 1,
        },
      },
    ]);
  });
  it("should dispatch GET_PUBLIC_FORM_ALL_FAL when api response has error_code", async () => {
    publicFormApi.getPublicFormAll.mockResolvedValue({
      error_code: 400001,
    });
    const dispatched = await runWorkerSaga(worker, {
      data: {
        page: 1,
        per_page: 10,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_ALL_FAL,
      },
    ]);
  });
  it("should dispatch GET_PUBLIC_FORM_ALL_FAL when the api call throws", async () => {
    publicFormApi.getPublicFormAll.mockRejectedValue(new Error("network"));
    const dispatched = await runWorkerSaga(worker, {
      data: {
        page: 1,
        per_page: 10,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_ALL_FAL,
      },
    ]);
  });
});
