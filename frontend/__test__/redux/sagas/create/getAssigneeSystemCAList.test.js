import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_ASSIGNEE_SYSTEM_CA_LIST,
  GET_ASSIGNEE_SYSTEM_CA_LIST_SUC,
  GET_ASSIGNEE_SYSTEM_CA_LIST_FAL,
} from "../../../../constants/createTypes";
import * as createApi from "../../../../apis/create";

// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({
  getAssigneeSystemCAList: jest.fn(),
}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, GET_ASSIGNEE_SYSTEM_CA_LIST);
const originalConsoleError = console.error;

describe("Redux-saga create/getAssigneeSystemCAList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.error = jest.fn();
  });

  afterEach(() => {
    console.error = originalConsoleError;
  });

  it("should dispatch the CA list with isAccess true when the api returns matches", async () => {
    createApi.getAssigneeSystemCAList.mockResolvedValue({
      data: [{ id: "ca-1" }],
    });

    const dispatched = await runWorkerSaga(worker, {
      payload: { email: "alice@test.com" },
    });

    expect(createApi.getAssigneeSystemCAList).toHaveBeenCalledWith({
      email: "alice@test.com",
    });
    expect(dispatched).toEqual([
      {
        type: GET_ASSIGNEE_SYSTEM_CA_LIST_SUC,
        payload: { isAccess: true, CAList: [{ id: "ca-1" }] },
      },
    ]);
  });

  it("should dispatch isAccess false when the api returns no data", async () => {
    createApi.getAssigneeSystemCAList.mockResolvedValue({});

    const dispatched = await runWorkerSaga(worker, {
      payload: { email: "alice@test.com" },
    });

    expect(dispatched).toEqual([
      {
        type: GET_ASSIGNEE_SYSTEM_CA_LIST_SUC,
        payload: { isAccess: false, CAList: [] },
      },
    ]);
  });

  it("should dispatch GET_ASSIGNEE_SYSTEM_CA_LIST_FAL when the api throws", async () => {
    createApi.getAssigneeSystemCAList.mockRejectedValue(new Error("network"));

    const dispatched = await runWorkerSaga(worker, {
      payload: { email: "alice@test.com" },
    });

    expect(dispatched).toEqual([{ type: GET_ASSIGNEE_SYSTEM_CA_LIST_FAL }]);
  });
});
