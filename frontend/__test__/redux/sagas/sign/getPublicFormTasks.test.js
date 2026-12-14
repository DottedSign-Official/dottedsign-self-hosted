import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_PUBLIC_FORM_TASKS,
  GET_TASKS_SUC,
  GET_TASKS_FAL,
} from "../../../../constants/signTypes";
import { UPDATE_PUBLIC_FORM_CONDITION } from "../../../../constants/publicFormTypes";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ getPublicFormTasks: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_PUBLIC_FORM_TASKS);
const getState = () => ({
  sign: { focus: "waiting_for_me", focusPage: 1 },
  publicForm: {
    publicFormPerPage: 10,
    publicFormSearchTerm: null,
    publicFormCurrentPage: 2,
    tabActive: "my_public_forms",
  },
});

describe("Redux-saga sign/getPublicFormTasks", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch GET_TASKS_SUC and UPDATE_PUBLIC_FORM_CONDITION on the happy path", async () => {
    signApi.getPublicFormTasks.mockResolvedValue({
      data: { taskSummary: { all: 4 }, tasks: [] },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { payload: {} },
      { getState },
    );

    expect(signApi.getPublicFormTasks).toHaveBeenCalledWith({
      category: "waiting_for_me",
      page: 2,
      per_page: 10,
      terms: undefined,
    });
    expect(dispatched).toEqual([
      {
        type: GET_TASKS_SUC,
        payload: { taskSummary: { all: 4 }, tasks: [] },
      },
      {
        type: UPDATE_PUBLIC_FORM_CONDITION,
        payload: {
          category: "my_public_forms",
          page: 2,
          per_page: 10,
          terms: undefined,
        },
      },
    ]);
  });

  it("should dispatch GET_TASKS_FAL when the api returns no data", async () => {
    signApi.getPublicFormTasks.mockResolvedValue({});

    const dispatched = await runWorkerSaga(
      worker,
      { payload: {} },
      { getState },
    );

    expect(dispatched).toEqual([{ type: GET_TASKS_FAL }]);
  });

  it("should dispatch GET_TASKS_FAL when the api throws", async () => {
    signApi.getPublicFormTasks.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { payload: {} },
      { getState },
    );

    expect(dispatched).toEqual([{ type: GET_TASKS_FAL }]);
  });
});
