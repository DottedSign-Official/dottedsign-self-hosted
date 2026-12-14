import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_PUBLIC_FORM,
  GET_PUBLIC_FORM_SUC,
  GET_PUBLIC_FORM_FAL,
} from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
import { getDoc } from "../../../../helpers/others";
import getAllViewport from "../../../../helpers/getViewport";
import xfdf2Obj from "../../../../helpers/xfdf";

// NOTE: getPublicForm mirrors getTemplate's field-parsing shape but reads

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({ getPublicForm: jest.fn() }));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));
jest.mock("../../../../helpers/others", () => ({
  ...jest.requireActual("../../../../helpers/others"),
  getDoc: jest.fn(),
}));
jest.mock("../../../../helpers/getViewport", () => jest.fn());
jest.mock("../../../../helpers/xfdf", () => jest.fn());
jest.mock("uuid", () => ({ v1: jest.fn(() => "mock-uuid") }));

const worker = getWorker(eventListeners, GET_PUBLIC_FORM);

describe("Redux-saga create/getPublicForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDoc.mockResolvedValue({});
    getAllViewport.mockResolvedValue({ viewport: [{}], rotates: [0] });
    xfdf2Obj.mockReturnValue([]);
  });

  it("should build the form payload and dispatch GET_PUBLIC_FORM_SUC on the happy path", async () => {
    createApi.getPublicForm.mockResolvedValue({
      data: {
        form_info: {
          detail: [{ action: "sign" }],
          download_link: "https://example.com/form.pdf",
          tags: { keyA: true },
          template_id: "tmpl-1",
        },
        signer_infos: [
          {
            signer_type: "normal_signer",
            name: "Alice",
            email: "alice@test.com",
          },
        ],
        form_name: "Form A",
        description: "desc",
        goal_num: -1,
        sent_num: "3",
        end_at: null,
        status: "publish",
      },
    });

    const dispatched = await runWorkerSaga(worker, {
      data: { formId: "form-1" },
    });

    expect(createApi.getPublicForm).toHaveBeenCalledWith("form-1");
    expect(dispatched).toEqual([
      {
        type: GET_PUBLIC_FORM_SUC,
        payload: {
          formId: "form-1",
          templateId: "tmpl-1",
          fileName: "Form A",
          description: "desc",
          responseCount: null,
          publicFormSentCount: 3,
          stopDeadline: null,
          stopByDeadline: false,
          stopByResponseCount: false,
          publicFormStatus: "publish",
          assignes: [
            {
              key: 0,
              uid: "use-mock-uuid",
              signer_type: "normal_signer",
              name: "Alice",
              email: "alice@test.com",
              role: undefined,
              stage_setting: {
                forward_enable: false,
                decline_enable: true,
                viewable_in_processing: true,
                viewable_in_completed: true,
                reviewed_skip_confirm: true,
              },
              verify: [],
            },
          ],
          stages: [],
          fieldGroups: [],
          attachments: [],
          labels: ["keyA"],
          fileUrl: "https://example.com/form.pdf",
        },
      },
    ]);
  });

  it("should dispatch GET_PUBLIC_FORM_FAL and redirect when the api returns an error_code", async () => {
    createApi.getPublicForm.mockResolvedValue({ error_code: 404 });

    const dispatched = await runWorkerSaga(worker, {
      data: { formId: "form-1" },
    });

    expect(dispatched).toEqual([
      { type: GET_PUBLIC_FORM_FAL },
      { type: OPEN_TOAST, payload: toastStatus.getPublicFormFal },
    ]);
  });
});
