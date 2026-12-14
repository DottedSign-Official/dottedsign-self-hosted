import eventListeners from "../../../../redux/sagas/template";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_TEMPLATE_SHARE_LIST,
  GET_TEMPLATE_SHARE_LIST_SUC,
  GET_TEMPLATE_SHARE_LIST_FAL,
} from "../../../../constants/templateTypes";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  getTemplateShareList: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const worker = getWorker(eventListeners, GET_TEMPLATE_SHARE_LIST);
describe("Redux-saga template/getTemplateShareList", () => {
  let consoleLogSpy;
  beforeEach(() => {
    templateApi.getTemplateShareList.mockClear();
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => {
    consoleLogSpy.mockRestore();
  });
  it("should call getTemplateShareList api with minified payload and default page", async () => {
    templateApi.getTemplateShareList.mockImplementation(() =>
      Promise.resolve({
        data: {},
      }),
    );
    await runWorkerSaga(worker, {
      payload: {
        filterType: "self",
      },
    });
    expect(templateApi.getTemplateShareList).toHaveBeenCalledWith({
      filter_type: "self",
      page: 1,
      per_page: 10,
    });
  });
  it("should use payload.page when provided", async () => {
    templateApi.getTemplateShareList.mockImplementation(() =>
      Promise.resolve({
        data: {},
      }),
    );
    await runWorkerSaga(worker, {
      payload: {
        filterType: "other",
        page: 4,
      },
    });
    expect(templateApi.getTemplateShareList).toHaveBeenCalledWith({
      filter_type: "other",
      page: 4,
      per_page: 10,
    });
  });
  it("should put GET_TEMPLATE_SHARE_LIST_SUC with mapped data when api succeeds", async () => {
    const response = {
      data: {
        current_page: 2,
        total_pages: 5,
        total_count: 42,
        shares: [
          {
            id: "s1",
          },
        ],
      },
    };
    templateApi.getTemplateShareList.mockImplementation(() =>
      Promise.resolve(response),
    );
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([
      {
        type: GET_TEMPLATE_SHARE_LIST_SUC,
        payload: {
          currentPage: 2,
          totalPages: 5,
          totalTemplates: 42,
          templateShareList: [
            {
              id: "s1",
            },
          ],
        },
      },
    ]);
  });
  it("should put GET_TEMPLATE_SHARE_LIST_FAL when api returns error_code", async () => {
    templateApi.getTemplateShareList.mockImplementation(() =>
      Promise.resolve({
        error_code: 500001,
      }),
    );
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([
      {
        type: GET_TEMPLATE_SHARE_LIST_FAL,
      },
    ]);
  });
  it("should log error and dispatch nothing when api throws", async () => {
    templateApi.getTemplateShareList.mockImplementation(() =>
      Promise.reject(new Error("boom")),
    );
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([]);
    expect(consoleLogSpy).toHaveBeenCalled();
  });
});
