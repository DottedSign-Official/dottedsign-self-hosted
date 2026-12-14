import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  GET_ALL_GROUPS,
  GET_ALL_GROUPS_SUC,
  GET_ALL_GROUPS_FAL,
} from "../../../../constants/developerTypes";
jest.mock("../../../../apis/developer", () => ({
  getAllGroups: jest.fn(),
}));
describe("Redux-saga developer/getAllGroups", () => {
  const worker = getWorker(eventListeners, GET_ALL_GROUPS);
  beforeEach(() => {
    developerApi.getAllGroups.mockClear();
  });
  it("should call getAllGroups api with page defaulted to 1.", async () => {
    developerApi.getAllGroups.mockResolvedValue({
      data: {
        current_page: 1,
        total_pages: 1,
        groups: [],
      },
    });
    await runWorkerSaga(worker, {
      payload: {},
    });
    expect(developerApi.getAllGroups).toHaveBeenCalledWith({
      page: 1,
      per_page: 10,
    });
  });
  it("should dispatch GET_ALL_GROUPS_SUC with mapped data when api succeeds.", async () => {
    const resp = {
      data: {
        current_page: 2,
        total_pages: 3,
        groups: [
          {
            id: 1,
          },
        ],
      },
    };
    developerApi.getAllGroups.mockResolvedValue(resp);
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        page: 2,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_ALL_GROUPS_SUC,
        payload: {
          currentPage: 2,
          totalPages: 3,
          groups: [
            {
              id: 1,
            },
          ],
        },
      },
    ]);
  });
  it("should dispatch GET_ALL_GROUPS_FAL when api returns error_code.", async () => {
    developerApi.getAllGroups.mockResolvedValue({
      error_code: 400001,
    });
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([
      {
        type: GET_ALL_GROUPS_FAL,
      },
    ]);
  });
  it("should not dispatch when api throws.", async () => {
    developerApi.getAllGroups.mockRejectedValue(new Error("boom"));
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([]);
  });
});
