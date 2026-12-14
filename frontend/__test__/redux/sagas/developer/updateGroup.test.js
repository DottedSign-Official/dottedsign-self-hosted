import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  UPDATE_GROUP,
  GET_ALL_GROUPS_SUC,
} from "../../../../constants/developerTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/developer", () => ({
  updateGroup: jest.fn(),
  getAllGroups: jest.fn(),
}));
const worker = getWorker(eventListeners, UPDATE_GROUP);
const runWithState = (payload, currentPage = 1) =>
  runWorkerSaga(worker, payload, {
    getState: () => ({
      developer: {
        currentPage,
      },
    }),
  });
describe("Redux-saga developer/updateGroup", () => {
  beforeEach(() => {
    developerApi.updateGroup.mockClear();
    developerApi.getAllGroups.mockClear();
  });
  it("should call updateGroup api with mapped group id and name.", async () => {
    developerApi.updateGroup.mockResolvedValue({
      data: {},
    });
    developerApi.getAllGroups.mockResolvedValue({
      data: {
        current_page: 1,
        total_pages: 1,
        groups: [],
      },
    });
    await runWithState({
      payload: {
        groupId: "g1",
        groupName: "New Name",
      },
    });
    expect(developerApi.updateGroup).toHaveBeenCalledWith({
      group_id: "g1",
      group_name: "New Name",
    });
  });
  it("should dispatch success toast, close modal and refetch groups when api succeeds.", async () => {
    developerApi.updateGroup.mockResolvedValue({
      data: {},
    });
    developerApi.getAllGroups.mockResolvedValue({
      data: {
        current_page: 2,
        total_pages: 2,
        groups: [],
      },
    });
    const dispatched = await runWithState(
      {
        payload: {
          groupId: "g1",
          groupName: "New Name",
        },
      },
      2,
    );
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: {
          text: "update_group_name_suc",
        },
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: GET_ALL_GROUPS_SUC,
        payload: {
          currentPage: 2,
          totalPages: 2,
          groups: [],
        },
      },
    ]);
    expect(developerApi.getAllGroups).toHaveBeenCalledWith({
      page: 2,
      per_page: 10,
    });
  });
  it("should dispatch common error toast when api returns no data.", async () => {
    developerApi.updateGroup.mockResolvedValue({});
    const dispatched = await runWithState({
      payload: {
        groupId: "g1",
        groupName: "New Name",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
  it("should dispatch common error toast when api throws.", async () => {
    developerApi.updateGroup.mockRejectedValue(new Error("boom"));
    const dispatched = await runWithState({
      payload: {
        groupId: "g1",
        groupName: "New Name",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
});
