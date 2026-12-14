import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  CHECK_SETTINGS,
  CHECK_SETTINGS_SUC,
  CHECK_SETTINGS_FAL,
  SET_FILE_URL,
  CLEAR_STAGES,
} from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";

// NOTE: the non-envelope, non-public-form happy path calls

const originalCreateObjectURL = global.URL.createObjectURL;

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, CHECK_SETTINGS);

const baseState = {
  create: { templateId: null, thumbnail: null, formId: null },
  publicForm: { isPublicForm: false },
};

describe("Redux-saga create/checkSettings", () => {
  beforeEach(() => {
    global.URL.createObjectURL = jest.fn(() => "blob:url");
  });

  afterEach(() => {
    global.URL.createObjectURL = originalCreateObjectURL;
  });

  it("should set the file url, clear stages and dispatch CHECK_SETTINGS_SUC on the happy path", async () => {
    const files = [{ name: "doc.pdf" }];
    const data = {
      files,
      assignes: [{ email: "alice@test.com", name: "Alice" }],
      assigneesWarnings: {},
      nextPage: "/tasks",
      isTemplate: false,
    };

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      { getState: () => baseState },
    );

    expect(global.URL.createObjectURL).toHaveBeenCalledWith(files[0]);
    expect(dispatched).toEqual([
      { type: SET_FILE_URL, payload: { url: "blob:url" } },
      { type: CLEAR_STAGES },
      { type: CHECK_SETTINGS_SUC },
    ]);
  });

  it("should dispatch CHECK_SETTINGS_FAL and notEmail toast when an assigne has an invalid email", async () => {
    const data = {
      files: [{ name: "doc.pdf" }],
      assignes: [{ email: "not-an-email", name: "Alice" }],
      assigneesWarnings: {},
      nextPage: "/tasks",
      isTemplate: false,
    };

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      { getState: () => baseState },
    );

    expect(dispatched).toEqual([
      { type: CHECK_SETTINGS_FAL },
      { type: OPEN_TOAST, payload: toastStatus.notEmail },
    ]);
  });
});
