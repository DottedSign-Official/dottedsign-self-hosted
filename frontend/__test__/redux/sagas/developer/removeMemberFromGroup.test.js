import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  REMOVE_MEMBER_FROM_GROUP,
  GET_ALL_GROUPS_SUC,
} from "../../../../constants/developerTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/developer", () => ({
  removeMemberFromGroup: jest.fn(),
  getAllGroups: jest.fn(),
}));
const worker = getWorker(eventListeners, REMOVE_MEMBER_FROM_GROUP);
const runWithState = (payload, currentPage = 1) =>
  runWorkerSaga(worker, payload, {
    getState: () => ({
      developer: {
        currentPage,
      },
    }),
  });
describe("Redux-saga developer/removeMemberFromGroup", () => {
  beforeEach(() => {
    developerApi.removeMemberFromGroup.mockClear();
    developerApi.getAllGroups.mockClear();
  });
  it("should call removeMemberFromGroup api with mapped payload.", async () => {
    developerApi.removeMemberFromGroup.mockResolvedValue({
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
        email: "a@b.com",
      },
    });
    expect(developerApi.removeMemberFromGroup).toHaveBeenCalledWith({
      assignee_email: "a@b.com",
      group_id: "g1",
    });
  });
  it("should dispatch success toast, close modal and refetch groups when api succeeds.", async () => {
    developerApi.removeMemberFromGroup.mockResolvedValue({
      data: {},
    });
    developerApi.getAllGroups.mockResolvedValue({
      data: {
        current_page: 1,
        total_pages: 1,
        groups: [],
      },
    });
    const dispatched = await runWithState({
      payload: {
        groupId: "g1",
        email: "a@b.com",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: {
          text: "remove_member_suc",
        },
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: GET_ALL_GROUPS_SUC,
        payload: {
          currentPage: 1,
          totalPages: 1,
          groups: [],
        },
      },
    ]);
  });
  it("should dispatch common error toast when api returns no data.", async () => {
    developerApi.removeMemberFromGroup.mockResolvedValue({});
    const dispatched = await runWithState({
      payload: {
        groupId: "g1",
        email: "a@b.com",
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
    developerApi.removeMemberFromGroup.mockRejectedValue(new Error("boom"));
    const dispatched = await runWithState({
      payload: {
        groupId: "g1",
        email: "a@b.com",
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
