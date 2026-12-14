import { runSaga } from "redux-saga";
import eventListeners from "../../../../redux/sagas/template";
import { getWorker } from "../testUtils";
import {
  DUPLICATE_TEMPLATE,
  DUPLICATE_TEMPLATE_SUC,
  DUPLICATE_TEMPLATE_FAL,
  GET_TEMPLATES_SUC,
} from "../../../../constants/templateTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  duplicateTemplate: jest.fn(),
  getTemplates: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const worker = getWorker(eventListeners, DUPLICATE_TEMPLATE);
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
const runDuplicateTemplateSaga = async (payload, apiResponse) => {
  templateApi.duplicateTemplate.mockImplementation(() =>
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
    {
      payload,
    },
  ).toPromise();
  return dispatched;
};
describe("Redux-saga template/duplicateTemplate", () => {
  beforeEach(() => {
    templateApi.duplicateTemplate.mockClear();
    templateApi.getTemplates.mockClear();
  });
  it("should call duplicateTemplate api with payload", async () => {
    const payload = {
      templateId: "t1",
    };
    await runDuplicateTemplateSaga(payload, {
      data: {
        template: {
          id: "t2",
        },
      },
    });
    expect(templateApi.duplicateTemplate).toHaveBeenCalledWith(payload);
  });
  it("should put success actions, close modal and refresh templates when duplicateTemplate succeeds", async () => {
    const template = {
      id: "t2",
      name: "copy",
    };
    const dispatched = await runDuplicateTemplateSaga(
      {
        templateId: "t1",
      },
      {
        data: {
          template,
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: DUPLICATE_TEMPLATE_SUC,
        payload: template,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.duplicateTemplateSuc,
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
    ]);
  });
  it("should put DUPLICATE_TEMPLATE_FAL and failure toast when duplicateTemplate api throws", async () => {
    templateApi.duplicateTemplate.mockImplementation(() =>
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
        payload: {
          templateId: "t1",
        },
      },
    ).toPromise();
    expect(dispatched).toEqual([
      {
        type: DUPLICATE_TEMPLATE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.duplicateTemplateFal,
      },
    ]);
  });
  it("should put DUPLICATE_TEMPLATE_FAL and failure toast when response shape is unexpected", async () => {
    const dispatched = await runDuplicateTemplateSaga(
      {
        templateId: "t1",
      },
      {},
    );
    expect(dispatched).toEqual([
      {
        type: DUPLICATE_TEMPLATE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.duplicateTemplateFal,
      },
    ]);
  });
});
