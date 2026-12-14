import { runSaga } from "redux-saga";
import eventListeners from "../../../../redux/sagas/template";
import { getWorker } from "../testUtils";
import {
  DELETE_TEMPLATE_ADMIN_SHARE,
  DELETE_TEMPLATE_ADMIN_SHARE_SUC,
  DELETE_TEMPLATE_ADMIN_SHARE_FAL,
  GET_TEMPLATE_SHARE_LIST_FAL,
} from "../../../../constants/templateTypes";
import {
  OPEN_TOAST,
  OPEN_MODAL,
  CLOSE_MODAL,
} from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import { MODAL_TYPE } from "../../../../constants/constants";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  deleteTemplateAdminShare: jest.fn(),
  getTemplateShareList: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const worker = getWorker(eventListeners, DELETE_TEMPLATE_ADMIN_SHARE);
const state = {
  template: {
    currentPage: 1,
  },
};
const runDeleteTemplateAdminShareSaga = async (payload, apiResponse) => {
  templateApi.deleteTemplateAdminShare.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  templateApi.getTemplateShareList.mockImplementation(() =>
    Promise.resolve({
      error_code: 1,
    }),
  );
  const dispatched = [];
  await runSaga(
    {
      getState: () => state,
      dispatch: (act) => dispatched.push(act),
    },
    worker,
    {
      payload,
    },
  ).toPromise();
  return dispatched;
};
describe("Redux-saga template/deleteTemplateAdminShare", () => {
  let consoleLogSpy;
  beforeEach(() => {
    templateApi.deleteTemplateAdminShare.mockClear();
    templateApi.getTemplateShareList.mockClear();
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => {
    consoleLogSpy.mockRestore();
  });
  it("should call deleteTemplateAdminShare api with minified payload", async () => {
    await runDeleteTemplateAdminShareSaga(
      {
        templateId: "t1",
        groupId: "g1",
        filterType: "self",
      },
      {},
    );
    expect(templateApi.deleteTemplateAdminShare).toHaveBeenCalledWith({
      template_id: "t1",
      group_id: "g1",
    });
  });
  it("should put success, toast, refresh list, and reopen modal when api succeeds and isCloseModal is falsy", async () => {
    const dispatched = await runDeleteTemplateAdminShareSaga(
      {
        templateId: "t1",
        groupId: "g1",
        filterType: "self",
      },
      {},
    );
    expect(dispatched).toEqual([
      {
        type: DELETE_TEMPLATE_ADMIN_SHARE_SUC,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.deleteTemplateShareSuc,
      },
      {
        type: GET_TEMPLATE_SHARE_LIST_FAL,
      },
      {
        type: OPEN_MODAL,
        payload: {
          modalType: MODAL_TYPE.deleteTemplateAdminShare,
          modalData: {
            templateId: "t1",
          },
        },
      },
    ]);
  });
  it("should close modal instead of reopening when isCloseModal is true", async () => {
    const dispatched = await runDeleteTemplateAdminShareSaga(
      {
        templateId: "t1",
        groupId: "g1",
        filterType: "self",
        isCloseModal: true,
      },
      {},
    );
    expect(dispatched).toEqual([
      {
        type: DELETE_TEMPLATE_ADMIN_SHARE_SUC,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.deleteTemplateShareSuc,
      },
      {
        type: GET_TEMPLATE_SHARE_LIST_FAL,
      },
      {
        type: CLOSE_MODAL,
      },
    ]);
  });
  it("should put special toast for error_code 4001314 and reopen modal", async () => {
    const dispatched = await runDeleteTemplateAdminShareSaga(
      {
        templateId: "t1",
        groupId: "g1",
        filterType: "self",
      },
      {
        error_code: 4001314,
      },
    );
    expect(dispatched).toEqual([
      {
        type: DELETE_TEMPLATE_ADMIN_SHARE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.sharedTemplateHasOtherGroups,
      },
      {
        type: OPEN_MODAL,
        payload: {
          modalType: MODAL_TYPE.deleteTemplateAdminShare,
          modalData: {
            templateId: "t1",
          },
        },
      },
    ]);
  });
  it("should put generic failure toast for other error_code and reopen modal", async () => {
    const dispatched = await runDeleteTemplateAdminShareSaga(
      {
        templateId: "t1",
        groupId: "g1",
        filterType: "self",
      },
      {
        error_code: 500001,
      },
    );
    expect(dispatched).toEqual([
      {
        type: DELETE_TEMPLATE_ADMIN_SHARE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.deleteTemplateShareFal,
      },
      {
        type: OPEN_MODAL,
        payload: {
          modalType: MODAL_TYPE.deleteTemplateAdminShare,
          modalData: {
            templateId: "t1",
          },
        },
      },
    ]);
  });
  it("should log error and stop when api throws", async () => {
    templateApi.deleteTemplateAdminShare.mockImplementation(() =>
      Promise.reject(new Error("boom")),
    );
    const dispatched = [];
    await runSaga(
      {
        getState: () => state,
        dispatch: (act) => dispatched.push(act),
      },
      worker,
      {
        payload: {
          templateId: "t1",
          groupId: "g1",
          filterType: "self",
        },
      },
    ).toPromise();
    expect(dispatched).toEqual([]);
    expect(consoleLogSpy).toHaveBeenCalled();
  });
});
