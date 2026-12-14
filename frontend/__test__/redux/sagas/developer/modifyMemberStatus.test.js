import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  MODIFY_MEMBER_STATUS,
  MODIFY_MEMBER_STATUS_SUC,
  MODIFY_MEMBER_STATUS_FAL,
} from "../../../../constants/developerTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/developer", () => ({
  modifyMemberStatus: jest.fn(),
  getAllMembers: jest.fn(),
}));
const worker = getWorker(eventListeners, MODIFY_MEMBER_STATUS);
const runWithState = (payload, currentPage = 1) =>
  runWorkerSaga(worker, payload, {
    getState: () => ({
      developer: {
        currentPage,
      },
    }),
  });
describe("Redux-saga developer/modifyMemberStatus", () => {
  beforeEach(() => {
    developerApi.modifyMemberStatus.mockClear();
    developerApi.getAllMembers.mockClear();
  });
  it("should call modifyMemberStatus api with email and status.", async () => {
    developerApi.modifyMemberStatus.mockResolvedValue({});
    developerApi.getAllMembers.mockResolvedValue({
      data: {
        current_page: 1,
        total_pages: 1,
        members: [],
      },
    });
    await runWithState({
      payload: {
        email: "a@b.com",
        status: "inactive",
      },
    });
    expect(developerApi.modifyMemberStatus).toHaveBeenCalledWith({
      email: "a@b.com",
      status: "inactive",
    });
  });
  it("should dispatch fail toast and MODIFY_MEMBER_STATUS_FAL when api returns error_code.", async () => {
    developerApi.modifyMemberStatus.mockResolvedValue({
      error_code: 400002,
    });
    const dispatched = await runWithState({
      payload: {
        email: "a@b.com",
        status: "active",
      },
    });
    expect(dispatched).toEqual([
      {
        type: MODIFY_MEMBER_STATUS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
  it("should dispatch success toast, re-fetch members and close modal when api succeeds.", async () => {
    developerApi.modifyMemberStatus.mockResolvedValue({});
    developerApi.getAllMembers.mockResolvedValue({
      data: {
        current_page: 3,
        total_pages: 4,
        members: [
          {
            id: 9,
          },
        ],
      },
    });
    const dispatched = await runWithState(
      {
        payload: {
          email: "a@b.com",
          status: "active",
          searchEmail: "a@b.com",
          filterStatus: "active",
          searchGroupName: "group",
        },
      },
      3,
    );
    expect(dispatched[0]).toEqual({
      type: MODIFY_MEMBER_STATUS_SUC,
    });
    expect(dispatched[1]).toEqual({
      type: OPEN_TOAST,
      payload: toastStatus.updateMemberStatusSuc,
    });
    expect(developerApi.getAllMembers).toHaveBeenCalledWith({
      filter_status: "active",
      filter_none_group: undefined,
      search_email: "a@b.com",
      search_group_name: "group",
      page: 3,
      per_page: 10,
    });
    expect(dispatched).toContainEqual({
      type: CLOSE_MODAL,
    });
  });
  it("should not dispatch when api throws.", async () => {
    developerApi.modifyMemberStatus.mockRejectedValue(new Error("boom"));
    const dispatched = await runWithState({
      payload: {
        email: "a@b.com",
        status: "active",
      },
    });
    expect(dispatched).toEqual([]);
  });
});
