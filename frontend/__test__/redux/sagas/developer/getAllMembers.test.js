import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  GET_ALL_MEMBERS,
  GET_ALL_MEMBERS_SUC,
  GET_ALL_MEMBERS_FAL,
} from "../../../../constants/developerTypes";
jest.mock("../../../../apis/developer", () => ({
  getAllMembers: jest.fn(),
}));
describe("Redux-saga developer/getAllMembers", () => {
  const worker = getWorker(eventListeners, GET_ALL_MEMBERS);
  beforeEach(() => {
    developerApi.getAllMembers.mockClear();
  });
  it("should call getAllMembers api with minified payload defaulting page to 1.", async () => {
    developerApi.getAllMembers.mockResolvedValue({
      data: {
        current_page: 1,
        total_pages: 1,
        members: [],
      },
    });
    await runWorkerSaga(worker, {
      payload: {
        filterStatus: "active",
        filterNoneGroup: false,
        searchEmail: "a@b.com",
        searchGroupName: "group",
      },
    });
    expect(developerApi.getAllMembers).toHaveBeenCalledWith({
      filter_status: "active",
      filter_none_group: false,
      search_email: "a@b.com",
      search_group_name: "group",
      page: 1,
      per_page: 10,
    });
  });
  it("should dispatch GET_ALL_MEMBERS_SUC with mapped data when api succeeds.", async () => {
    const resp = {
      data: {
        current_page: 2,
        total_pages: 5,
        members: [
          {
            id: 1,
          },
        ],
      },
    };
    developerApi.getAllMembers.mockResolvedValue(resp);
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        page: 2,
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_ALL_MEMBERS_SUC,
        payload: {
          currentPage: 2,
          totalPages: 5,
          members: [
            {
              id: 1,
            },
          ],
        },
      },
    ]);
  });
  it("should dispatch GET_ALL_MEMBERS_FAL when api returns error_code.", async () => {
    developerApi.getAllMembers.mockResolvedValue({
      error_code: 400001,
    });
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([
      {
        type: GET_ALL_MEMBERS_FAL,
      },
    ]);
  });
  it("should not dispatch when api throws.", async () => {
    developerApi.getAllMembers.mockRejectedValue(new Error("boom"));
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([]);
  });
});
