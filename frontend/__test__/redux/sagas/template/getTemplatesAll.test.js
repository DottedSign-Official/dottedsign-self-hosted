import eventListeners from "../../../../redux/sagas/template";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_TEMPLATES_ALL,
  GET_TEMPLATES_SUC,
  GET_TEMPLATES_FAL,
} from "../../../../constants/templateTypes";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  getTemplates: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const worker = getWorker(eventListeners, GET_TEMPLATES_ALL);
const baseState = {
  template: {
    labelFocus: ["label1"],
    pageFocus: 1,
    searchContent: "keyword",
    searchType: "SEARCH_TEMPLATE_TYPE_NAME",
  },
  auth: {
    isFrontDesk: false,
  },
  create: {
    isPublicForm: false,
  },
};
const runGetTemplatesAllSaga = async (
  action,
  apiResponse,
  state = baseState,
) => {
  templateApi.getTemplates.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  return runWorkerSaga(worker, action, { getState: () => state });
};
describe("Redux-saga template/getTemplatesAll", () => {
  beforeEach(() => {
    templateApi.getTemplates.mockClear();
  });
  it("should call getTemplates api with params derived from state and action payload", async () => {
    const response = {
      data: {
        templates: [
          {
            id: 1,
          },
        ],
        total_pages: 3,
      },
    };
    await runGetTemplatesAllSaga(
      {
        payload: {
          page: 2,
        },
      },
      response,
    );
    expect(templateApi.getTemplates).toHaveBeenCalledWith({
      search_tags: ["label1"],
      page: 2,
      terms: "keyword",
      exclude_actions: [],
    });
  });
  it("should put GET_TEMPLATES_SUC when getTemplates succeeds", async () => {
    const response = {
      data: {
        templates: [
          {
            id: 1,
          },
        ],
        total_pages: 3,
      },
    };
    const [dispatched] = await runGetTemplatesAllSaga(
      {
        payload: {},
      },
      response,
    );
    expect(dispatched).toEqual({
      type: GET_TEMPLATES_SUC,
      payload: {
        templates: response.data.templates,
        pages: response.data.total_pages,
      },
    });
  });
  it("should exclude review action when isFrontDesk is true", async () => {
    const response = {
      data: {
        templates: [],
        total_pages: 1,
      },
    };
    const state = {
      ...baseState,
      auth: {
        isFrontDesk: true,
      },
    };
    await runGetTemplatesAllSaga(
      {
        payload: {},
      },
      response,
      state,
    );
    expect(templateApi.getTemplates).toHaveBeenCalledWith(
      expect.objectContaining({
        exclude_actions: ["review"],
      }),
    );
  });
  it("should put GET_TEMPLATES_FAL when getTemplates returns error_code", async () => {
    const response = {
      error_code: 400001,
    };
    const [dispatched] = await runGetTemplatesAllSaga(
      {
        payload: {},
      },
      response,
    );
    expect(dispatched).toEqual({
      type: GET_TEMPLATES_FAL,
    });
  });
  it("should put GET_TEMPLATES_FAL when getTemplates api throws", async () => {
    templateApi.getTemplates.mockImplementation(() =>
      Promise.reject(new Error("network error")),
    );
    const dispatched = await runWorkerSaga(
      worker,
      {
        payload: {},
      },
      { getState: () => baseState },
    );
    expect(dispatched).toEqual([
      {
        type: GET_TEMPLATES_FAL,
      },
    ]);
  });
});
