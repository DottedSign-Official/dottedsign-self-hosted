import { runSaga } from "redux-saga";
import eventListeners from "../../../../redux/sagas/template";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  DEL_TEMPLATE,
  DEL_TEMPLATE_SUC,
  DEL_TEMPLATE_FAL,
  GET_TEMPLATES_SUC,
} from "../../../../constants/templateTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  delTemplate: jest.fn(),
  getTemplates: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const worker = getWorker(eventListeners, DEL_TEMPLATE);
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
const runDelTemplateSaga = async (action, apiResponse) => {
  templateApi.delTemplate.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  templateApi.getTemplates.mockImplementation(() =>
    Promise.resolve({
      data: {
        templates: [],
        total_pages: 1,
      },
    }),
  );
  const dispatched = [];
  await runSaga(
    {
      getState: () => baseState,
      dispatch: (act) => dispatched.push(act),
    },
    worker,
    action,
  ).toPromise();
  return dispatched;
};
describe("Redux-saga template/delTemplate", () => {
  beforeEach(() => {
    templateApi.delTemplate.mockClear();
    templateApi.getTemplates.mockClear();
  });
  it("should call delTemplate api with payload", async () => {
    const payload = {
      templateId: "t1",
    };
    await runDelTemplateSaga(
      {
        payload,
      },
      {},
    );
    expect(templateApi.delTemplate).toHaveBeenCalledWith(payload);
  });
  it("should put DEL_TEMPLATE_SUC and success toast, then refresh templates when delTemplate succeeds", async () => {
    const dispatched = await runDelTemplateSaga(
      {
        payload: {
          templateId: "t1",
        },
      },
      {},
    );
    expect(dispatched).toEqual([
      {
        type: DEL_TEMPLATE_SUC,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.delTemplateSuc,
      },
      {
        type: GET_TEMPLATES_SUC,
        payload: {
          templates: [],
          pages: 1,
        },
      },
    ]);
  });
  it("should put DEL_TEMPLATE_FAL and failure toast when delTemplate returns error_code", async () => {
    const dispatched = await runDelTemplateSaga(
      {
        payload: {
          templateId: "t1",
        },
      },
      {
        error_code: 404035,
      },
    );
    expect(dispatched).toEqual([
      {
        type: DEL_TEMPLATE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.delTemplateFal,
      },
    ]);
  });
  it("should put DEL_TEMPLATE_FAL and failure toast when delTemplate api throws", async () => {
    templateApi.delTemplate.mockImplementation(() =>
      Promise.reject(new Error("boom")),
    );
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        templateId: "t1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: DEL_TEMPLATE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.delTemplateFal,
      },
    ]);
  });
});
