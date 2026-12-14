import eventListeners from "../../../../redux/sagas/template";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_TEMPLATE_SETTINGS,
  PUT_TEMPLATE_SETTINGS_SUC,
  PUT_TEMPLATE_SETTINGS_FAL,
  GET_TEMPLATES_SUC,
} from "../../../../constants/templateTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
jest.mock("../../../../apis/create", () => ({
  putTemplate: jest.fn(),
}));
jest.mock("../../../../apis/template", () => ({
  getTemplates: jest.fn(),
}));
const worker = getWorker(eventListeners, PUT_TEMPLATE_SETTINGS);
import * as templateApi from "../../../../apis/template";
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
const runPutTemplateSaga = async (action, apiResponse) => {
  createApi.putTemplate.mockImplementation(() => Promise.resolve(apiResponse));
  templateApi.getTemplates.mockImplementation(() =>
    Promise.resolve({
      data: {
        templates: [],
        total_pages: 1,
      },
    }),
  );
  return runWorkerSaga(worker, action, { getState: () => baseState });
};
describe("Redux-saga template/putTemplate", () => {
  beforeEach(() => {
    createApi.putTemplate.mockClear();
    templateApi.getTemplates.mockClear();
  });
  it("should call putTemplate api with payload", async () => {
    const payload = {
      name: "template",
    };
    await runPutTemplateSaga(
      {
        payload,
      },
      {},
    );
    expect(createApi.putTemplate).toHaveBeenCalledWith(payload);
  });
  it("should put success toast, close modal, refresh templates, and PUT_TEMPLATE_SETTINGS_SUC when putTemplate succeeds", async () => {
    const dispatched = await runPutTemplateSaga(
      {
        payload: {},
      },
      {},
    );
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.putTemplateSuc,
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: GET_TEMPLATES_SUC,
        payload: {
          templates: [],
          pages: 1,
        },
      },
      {
        type: PUT_TEMPLATE_SETTINGS_SUC,
      },
    ]);
  });
  it("should put PUT_TEMPLATE_SETTINGS_FAL and duplicate-code toast when error_code is 400080", async () => {
    const dispatched = await runPutTemplateSaga(
      {
        payload: {},
      },
      {
        error_code: 400080,
      },
    );
    expect(dispatched).toEqual([
      {
        type: PUT_TEMPLATE_SETTINGS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.duplicateTemplateCode,
      },
    ]);
  });
  it("should put PUT_TEMPLATE_SETTINGS_FAL and generic failure toast for other error_code", async () => {
    const dispatched = await runPutTemplateSaga(
      {
        payload: {},
      },
      {
        error_code: 500001,
      },
    );
    expect(dispatched).toEqual([
      {
        type: PUT_TEMPLATE_SETTINGS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.putTemplateFal,
      },
    ]);
  });
  it("should put PUT_TEMPLATE_SETTINGS_FAL and failure toast when putTemplate api throws", async () => {
    createApi.putTemplate.mockImplementation(() =>
      Promise.reject(new Error("boom")),
    );
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([
      {
        type: PUT_TEMPLATE_SETTINGS_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.putTemplateFal,
      },
    ]);
  });
});
