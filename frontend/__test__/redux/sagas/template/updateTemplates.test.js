import { runSaga } from "redux-saga";
import eventListeners from "../../../../redux/sagas/template";
import { getWorker } from "../testUtils";
import {
  SET_LABEL,
  SET_PAGE,
  SET_SEARCH_CONTENT,
  MANAGE_TEMPLATE_LABEL,
  GET_TEMPLATES_SUC,
  GET_TEMPLATES_FAL,
} from "../../../../constants/templateTypes";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  getTemplates: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const baseState = {
  template: {
    labelFocus: [],
    pageFocus: 1,
    searchContent: "",
    searchType: "SEARCH_TEMPLATE_TYPE_CODE",
  },
  auth: {
    isFrontDesk: false,
  },
  create: {
    isPublicForm: false,
  },
};
const runUpdateTemplatesSaga = async (
  worker,
  action,
  apiResponse,
  state = baseState,
) => {
  templateApi.getTemplates.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  const dispatched = [];
  await runSaga(
    {
      getState: () => state,
      dispatch: (act) => dispatched.push(act),
    },
    worker,
    action,
  ).toPromise();
  return dispatched;
};
describe("Redux-saga template/updateTemplates (shared by SET_LABEL/SET_PAGE/SET_SEARCH_CONTENT/MANAGE_TEMPLATE_LABEL)", () => {
  beforeEach(() => {
    templateApi.getTemplates.mockClear();
  });
  it("should merge payload.code into request params when searchType is code", async () => {
    const worker = getWorker(eventListeners, SET_SEARCH_CONTENT);
    const response = {
      data: {
        templates: [],
        total_pages: 1,
      },
    };
    await runUpdateTemplatesSaga(
      worker,
      {
        payload: {
          code: "ABC123",
        },
      },
      response,
    );
    expect(templateApi.getTemplates).toHaveBeenCalledWith(
      expect.objectContaining({
        code: "ABC123",
      }),
    );
  });
  it("should merge payload.search_tags for SET_LABEL", async () => {
    const worker = getWorker(eventListeners, SET_LABEL);
    const response = {
      data: {
        templates: [],
        total_pages: 1,
      },
    };
    await runUpdateTemplatesSaga(
      worker,
      {
        payload: {
          search_tags: ["tag1"],
        },
      },
      response,
    );
    expect(templateApi.getTemplates).toHaveBeenCalledWith(
      expect.objectContaining({
        search_tags: ["tag1"],
      }),
    );
  });
  it("should merge payload.exclude_actions for MANAGE_TEMPLATE_LABEL", async () => {
    const worker = getWorker(eventListeners, MANAGE_TEMPLATE_LABEL);
    const response = {
      data: {
        templates: [],
        total_pages: 1,
      },
    };
    await runUpdateTemplatesSaga(
      worker,
      {
        payload: {
          exclude_actions: ["review"],
        },
      },
      response,
    );
    expect(templateApi.getTemplates).toHaveBeenCalledWith(
      expect.objectContaining({
        exclude_actions: ["review"],
      }),
    );
  });
  it("should put GET_TEMPLATES_SUC for SET_PAGE when getTemplates succeeds", async () => {
    const worker = getWorker(eventListeners, SET_PAGE);
    const response = {
      data: {
        templates: [
          {
            id: 2,
          },
        ],
        total_pages: 5,
      },
    };
    const [dispatched] = await runUpdateTemplatesSaga(
      worker,
      {
        payload: {
          page: 3,
        },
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
  it("should work when payload is undefined", async () => {
    const worker = getWorker(eventListeners, SET_PAGE);
    const response = {
      data: {
        templates: [],
        total_pages: 1,
      },
    };
    const [dispatched] = await runUpdateTemplatesSaga(worker, {}, response);
    expect(dispatched).toEqual({
      type: GET_TEMPLATES_SUC,
      payload: {
        templates: [],
        pages: 1,
      },
    });
  });
  it("should put GET_TEMPLATES_FAL when getTemplates returns error_code", async () => {
    const worker = getWorker(eventListeners, SET_PAGE);
    const response = {
      error_code: 500001,
    };
    const [dispatched] = await runUpdateTemplatesSaga(
      worker,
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
    const worker = getWorker(eventListeners, SET_PAGE);
    templateApi.getTemplates.mockImplementation(() =>
      Promise.reject(new Error("boom")),
    );
    const dispatched = [];
    await runSaga(
      {
        getState: () => baseState,
        dispatch: (act) => dispatched.push(act),
      },
      worker,
      {
        payload: {},
      },
    ).toPromise();
    expect(dispatched).toEqual([
      {
        type: GET_TEMPLATES_FAL,
      },
    ]);
  });
});
