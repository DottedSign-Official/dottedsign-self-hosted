import eventListeners from "../../../../redux/sagas/template";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_TEMPLATE_ADMIN_SHARE,
  PUT_TEMPLATE_ADMIN_SHARE_SUC,
  PUT_TEMPLATE_ADMIN_SHARE_FAL,
  FETCHING_TEMPLATE,
  GET_TEMPLATE_SHARE_LIST_SUC,
} from "../../../../constants/templateTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  putTemplateAdminShare: jest.fn(),
  getTemplateShareList: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const worker = getWorker(eventListeners, PUT_TEMPLATE_ADMIN_SHARE);
const state = {
  template: {
    currentPage: 2,
  },
};
const runPutTemplateAdminShareSaga = async (
  payload,
  apiResponse,
  listResponse = {
    error_code: 1,
  },
) => {
  templateApi.putTemplateAdminShare.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  templateApi.getTemplateShareList.mockImplementation(() =>
    Promise.resolve(listResponse),
  );
  return runWorkerSaga(
    worker,
    {
      payload,
    },
    { getState: () => state },
  );
};
describe("Redux-saga template/putTemplateAdminShare", () => {
  let consoleLogSpy;
  beforeEach(() => {
    templateApi.putTemplateAdminShare.mockClear();
    templateApi.getTemplateShareList.mockClear();
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => {
    consoleLogSpy.mockRestore();
  });
  it("should call putTemplateAdminShare api with minified payload", async () => {
    await runPutTemplateAdminShareSaga(
      {
        templateId: "t1",
        filterType: "self",
        groupIds: ["g1"],
      },
      {},
    );
    expect(templateApi.putTemplateAdminShare).toHaveBeenCalledWith({
      template_id: "t1",
      group_ids: ["g1"],
    });
  });
  it("should put FETCHING_TEMPLATE before calling the api", async () => {
    const dispatched = await runPutTemplateAdminShareSaga(
      {
        templateId: "t1",
        filterType: "self",
        groupIds: ["g1"],
      },
      {},
    );
    expect(dispatched[0]).toEqual({
      type: FETCHING_TEMPLATE,
    });
  });
  it("should put success actions, close modal and refresh share list when api succeeds", async () => {
    const listResponse = {
      data: {
        current_page: 2,
        total_pages: 3,
        total_count: 9,
        shares: [
          {
            id: "s1",
          },
        ],
      },
    };
    const dispatched = await runPutTemplateAdminShareSaga(
      {
        templateId: "t1",
        filterType: "self",
        groupIds: ["g1"],
      },
      {},
      listResponse,
    );
    expect(dispatched).toEqual([
      {
        type: FETCHING_TEMPLATE,
      },
      {
        type: PUT_TEMPLATE_ADMIN_SHARE_SUC,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.putTemplateShareSuc,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: GET_TEMPLATE_SHARE_LIST_SUC,
        payload: {
          currentPage: 2,
          totalPages: 3,
          totalTemplates: 9,
          templateShareList: [
            {
              id: "s1",
            },
          ],
        },
      },
    ]);
    expect(templateApi.getTemplateShareList).toHaveBeenCalledWith({
      filter_type: "self",
      page: 2,
      per_page: 10,
    });
  });
  it("should put PUT_TEMPLATE_ADMIN_SHARE_FAL and commonError toast when api returns error_code", async () => {
    const dispatched = await runPutTemplateAdminShareSaga(
      {
        templateId: "t1",
        filterType: "self",
        groupIds: ["g1"],
      },
      {
        error_code: 500001,
      },
    );
    expect(dispatched).toEqual([
      {
        type: FETCHING_TEMPLATE,
      },
      {
        type: PUT_TEMPLATE_ADMIN_SHARE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
  it("should log error and stop when putTemplateAdminShare api throws", async () => {
    templateApi.putTemplateAdminShare.mockImplementation(() =>
      Promise.reject(new Error("boom")),
    );
    const dispatched = await runWorkerSaga(
      worker,
      {
        payload: {
          templateId: "t1",
          filterType: "self",
          groupIds: ["g1"],
        },
      },
      { getState: () => state },
    );
    expect(dispatched).toEqual([
      {
        type: FETCHING_TEMPLATE,
      },
    ]);
    expect(consoleLogSpy).toHaveBeenCalled();
  });
});
