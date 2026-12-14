import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  REVERT_DRAFT,
  REVERT_DRAFT_SUC,
} from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import { getDoc } from "../../../../helpers/others";
import getAllViewport from "../../../../helpers/getViewport";
import xfdf2Obj from "../../../../helpers/xfdf";

// NOTE: the non-envelope revertDraft path parses the task's pdf (getDoc +

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../helpers/others", () => ({
  ...jest.requireActual("../../../../helpers/others"),
  getDoc: jest.fn(),
}));
jest.mock("../../../../helpers/getViewport", () => jest.fn());
jest.mock("../../../../helpers/xfdf", () => jest.fn());
jest.mock("uuid", () => ({ v1: jest.fn(() => "mock-uuid") }));
// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, REVERT_DRAFT);

describe("Redux-saga create/revertDraft", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDoc.mockResolvedValue({});
    getAllViewport.mockResolvedValue({ viewport: [{}], rotates: [0] });
    xfdf2Obj.mockReturnValue([]);
  });

  it("should rebuild the draft data and dispatch REVERT_DRAFT_SUC on the happy path", async () => {
    const data = {
      task_id: "task-1",
      has_order: false,
      file_name: "Contract.pdf",
      download_link: "https://example.com/file.pdf",
      stage_infos: [
        {
          action: "sign",
          email: "alice@test.com",
          name: "Alice",
          actor_info: null,
          full_info: {
            stage_setting: {
              forward_enable: false,
              decline_enable: true,
              viewable_in_processing: true,
              viewable_in_completed: true,
              reviewed_skip_confirm: true,
            },
            verify_methods: [],
            xfdf_text: "<xfdf/>",
            field_settings: [],
            field_setting_groups: [],
            attachment_setting: [],
            custom_message_setting: null,
          },
        },
      ],
      tag_info: {},
      image_info: {},
    };

    const dispatched = await runWorkerSaga(worker, { data });

    expect(getDoc).toHaveBeenCalledWith(data.download_link);
    expect(dispatched).toEqual([
      {
        type: REVERT_DRAFT_SUC,
        payload: {
          taskId: "task-1",
          envelopeId: undefined,
          fileUrl: "https://example.com/file.pdf",
          envelopeName: undefined,
          fileName: "Contract.pdf",
          isOrder: false,
          assignes: [
            {
              action: "sign",
              email: "alice@test.com",
              key: 0,
              label: "Alice",
              name: "Alice",
              uid: "user-mock-uuid",
              stage_setting: {
                forward_enable: false,
                decline_enable: true,
                viewable_in_processing: true,
                viewable_in_completed: true,
                reviewed_skip_confirm: true,
              },
              verify: [],
              isMe: false,
              actor_info: null,
            },
          ],
          assigneesWarnings: {},
          stages: [],
          fieldGroups: [],
          labels: [],
          forget_remind: undefined,
          need_otp_verify: undefined,
          expire_remind: undefined,
          remind_days_before_expire: 0,
          receiver_lang: undefined,
          message: undefined,
          completedMessage: undefined,
          attachments: [],
          reference_setting: undefined,
          completed_reference_setting: undefined,
          msgRequestReceivers: [],
          msgCompletedReceivers: [],
          is_encrypted: undefined,
          completion_password: undefined,
        },
      },
    ]);
  });

  it("should dispatch a revertDraftFal toast when the pdf viewport cannot be resolved", async () => {
    getAllViewport.mockResolvedValue(null);
    const data = {
      task_id: "task-1",
      file_name: "Contract.pdf",
      download_link: "https://example.com/file.pdf",
      stage_infos: [],
      tag_info: {},
      image_info: {},
    };

    const dispatched = await runWorkerSaga(worker, { data });

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.revertDraftFal },
    ]);
  });
});
