import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_TASKS,
  GET_TASKS_SUC,
  GET_TASKS_FAL,
} from "../../../../constants/signTypes";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({
  getTasks: jest.fn(),
  getFilterTasks: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_TASKS);

describe("Redux-saga sign/getTasks", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should call getTasks and dispatch GET_TASKS_SUC on the happy path (no filter)", async () => {
    const getState = () => ({
      sign: { filter: null, focus: "waiting_for_me", focusPage: 1 },
    });
    signApi.getTasks.mockResolvedValue({
      data: { taskSummary: { waiting_for_me: 3 }, tasks: [] },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { payload: {} },
      { getState },
    );

    expect(signApi.getTasks).toHaveBeenCalledWith({
      category: "waiting_for_me",
      page: 1,
      per_page: expect.any(Number),
    });
    expect(dispatched).toEqual([
      {
        type: GET_TASKS_SUC,
        payload: { taskSummary: { waiting_for_me: 3 }, tasks: [] },
      },
    ]);
  });

  it("should call getFilterTasks and remap the expired taskSummary when a filter is active", async () => {
    const getState = () => ({
      sign: { filter: "expiring_soon", focus: "waiting_for_me", focusPage: 1 },
    });
    signApi.getFilterTasks.mockResolvedValue({
      data: {
        taskSummary: {
          waiting_for_me_expire_soon: 5,
          waiting_for_others_expire_soon: 2,
          all: 10,
        },
        tasks: [],
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { payload: {} },
      { getState },
    );

    expect(signApi.getFilterTasks).toHaveBeenCalledWith({
      category: "waiting_for_me",
      page: 1,
      per_page: expect.any(Number),
      filter: "expiring_soon",
    });
    expect(dispatched).toEqual([
      {
        type: GET_TASKS_SUC,
        payload: {
          tasks: [],
          taskSummary: { all: 10, waiting_for_me: 5, waiting_for_others: 2 },
        },
      },
    ]);
  });

  it("should dispatch GET_TASKS_FAL when the api returns no data", async () => {
    const getState = () => ({
      sign: { filter: null, focus: "waiting_for_me", focusPage: 1 },
    });
    signApi.getTasks.mockResolvedValue({});

    const dispatched = await runWorkerSaga(
      worker,
      { payload: {} },
      { getState },
    );

    expect(dispatched).toEqual([{ type: GET_TASKS_FAL }]);
  });

  it("should dispatch GET_TASKS_FAL when the api throws", async () => {
    const getState = () => ({
      sign: { filter: null, focus: "waiting_for_me", focusPage: 1 },
    });
    signApi.getTasks.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(
      worker,
      { payload: {} },
      { getState },
    );

    expect(dispatched).toEqual([{ type: GET_TASKS_FAL }]);
  });
});
