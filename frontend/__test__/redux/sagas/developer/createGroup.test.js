import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  CREATE_GROUP,
  GET_ALL_GROUPS_SUC,
} from "../../../../constants/developerTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/developer", () => ({
  createGroup: jest.fn(),
  getAllGroups: jest.fn(),
}));
const worker = getWorker(eventListeners, CREATE_GROUP);
const runWithState = (payload, currentPage = 1) =>
  runWorkerSaga(worker, payload, {
    getState: () => ({
      developer: {
        currentPage,
      },
    }),
  });
describe("Redux-saga developer/createGroup", () => {
  beforeEach(() => {
    developerApi.createGroup.mockClear();
    developerApi.getAllGroups.mockClear();
  });
  it("should call createGroup api with mapped group name.", async () => {
    developerApi.createGroup.mockResolvedValue({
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
        text: "New Group",
      },
    });
    expect(developerApi.createGroup).toHaveBeenCalledWith({
      group_name: "New Group",
    });
  });
  it("should dispatch success toast, close modal and refetch groups when api succeeds.", async () => {
    developerApi.createGroup.mockResolvedValue({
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
        text: "New Group",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: {
          text: "create_group_suc",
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
    developerApi.createGroup.mockResolvedValue({});
    const dispatched = await runWithState({
      payload: {
        text: "New Group",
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
    developerApi.createGroup.mockRejectedValue(new Error("boom"));
    const dispatched = await runWithState({
      payload: {
        text: "New Group",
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
