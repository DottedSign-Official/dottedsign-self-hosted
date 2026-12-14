import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  ASSIGN_GROUP_MEMBER,
  GET_ALL_GROUPS_SUC,
} from "../../../../constants/developerTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/developer", () => ({
  assignGroupMember: jest.fn(),
  getAllGroups: jest.fn(),
}));
const worker = getWorker(eventListeners, ASSIGN_GROUP_MEMBER);
const runWithState = (payload, currentPage = 1) =>
  runWorkerSaga(worker, payload, {
    getState: () => ({
      developer: {
        currentPage,
      },
    }),
  });
describe("Redux-saga developer/assignGroupMember", () => {
  beforeEach(() => {
    developerApi.assignGroupMember.mockClear();
    developerApi.getAllGroups.mockClear();
  });
  it("should call assignGroupMember api with mapped payload.", async () => {
    developerApi.assignGroupMember.mockResolvedValue({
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
        email: "a@b.com",
        groupId: "g1",
      },
    });
    expect(developerApi.assignGroupMember).toHaveBeenCalledWith({
      assignee_email: "a@b.com",
      group_id: "g1",
      role: "member",
    });
  });
  it("should dispatch success toast, close modal and refetch groups when api succeeds.", async () => {
    developerApi.assignGroupMember.mockResolvedValue({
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
        email: "a@b.com",
        groupId: "g1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: {
          text: "invite_member_suc",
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
  it("should dispatch specific toast for already-in-group error code.", async () => {
    developerApi.assignGroupMember.mockResolvedValue({
      error_code: 4001301,
    });
    const dispatched = await runWithState({
      payload: {
        email: "a@b.com",
        groupId: "g1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: {
          text: "invite_member_already_in_group",
          isWarning: true,
        },
      },
    ]);
  });
  it("should dispatch specific toast for not-found error code.", async () => {
    developerApi.assignGroupMember.mockResolvedValue({
      error_code: 404201,
    });
    const dispatched = await runWithState({
      payload: {
        email: "a@b.com",
        groupId: "g1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: {
          text: "invite_member_not_found",
          isWarning: true,
        },
      },
    ]);
  });
  it("should dispatch common error toast for unknown error code.", async () => {
    developerApi.assignGroupMember.mockResolvedValue({
      error_code: 999999,
    });
    const dispatched = await runWithState({
      payload: {
        email: "a@b.com",
        groupId: "g1",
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
