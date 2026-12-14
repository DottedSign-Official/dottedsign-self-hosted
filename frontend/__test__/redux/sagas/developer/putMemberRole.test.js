import { runSaga } from "redux-saga";
import eventListeners from "../../../../redux/sagas/developer";
import { getWorker } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  PUT_MEMBER_ROLE,
  GET_ALL_GROUPS_SUC,
} from "../../../../constants/developerTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/developer", () => ({
  putMemberRole: jest.fn(),
  getAllGroups: jest.fn(),
}));
const worker = getWorker(eventListeners, PUT_MEMBER_ROLE);
const runWithState = async (payload, currentPage = 1) => {
  const dispatched = [];
  const returnValue = await runSaga(
    {
      dispatch: (action) => dispatched.push(action),
      getState: () => ({
        developer: {
          currentPage,
        },
      }),
    },
    worker,
    payload,
  ).toPromise();
  return {
    dispatched,
    returnValue,
  };
};
describe("Redux-saga developer/putMemberRole", () => {
  beforeEach(() => {
    developerApi.putMemberRole.mockClear();
    developerApi.getAllGroups.mockClear();
  });
  it("should call putMemberRole api with mapped payload.", async () => {
    developerApi.putMemberRole.mockResolvedValue({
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
        role: "admin",
        email: "a@b.com",
      },
    });
    expect(developerApi.putMemberRole).toHaveBeenCalledWith({
      assignee_email: "a@b.com",
      roles: ["admin"],
    });
  });
  it("should dispatch success toast, refetch groups and return true when api succeeds.", async () => {
    developerApi.putMemberRole.mockResolvedValue({
      data: {},
    });
    developerApi.getAllGroups.mockResolvedValue({
      data: {
        current_page: 1,
        total_pages: 1,
        groups: [],
      },
    });
    const { dispatched, returnValue } = await runWithState({
      payload: {
        role: "admin",
        email: "a@b.com",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: {
          text: "put_member_role_suc",
        },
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
    expect(returnValue).toBe(true);
  });
  it("should dispatch common error toast and return false when api returns no data.", async () => {
    developerApi.putMemberRole.mockResolvedValue({});
    const { dispatched, returnValue } = await runWithState({
      payload: {
        role: "admin",
        email: "a@b.com",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
    expect(returnValue).toBe(false);
  });
});
