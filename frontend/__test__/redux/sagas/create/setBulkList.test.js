import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  SET_BULK_LIST,
  SET_BULK_LIST_SUC,
  SET_BULK_LIST_FAL,
} from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import { parse } from "papaparse";
import jschardet from "jschardet";

// NOTE: setBulkList reads csv/blank-csv content through the local (non

jest.mock("papaparse", () => ({
  parse: jest.fn(),
}));
// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));
jest.mock("jschardet", () => ({
  detect: jest.fn(() => ({ encoding: "UTF-8" })),
}));

const worker = getWorker(eventListeners, SET_BULK_LIST);

const header = [
  "document.title",
  "custom.message",
  "signer1.name",
  "signer1.email",
];
const csvBlank = "csv-blank-template-marker";

const mockParseResults = (fileRows) => {
  parse.mockImplementation((input, opts) => {
    if (input === csvBlank) {
      opts.complete({ data: [header] });
    } else {
      opts.complete({ data: fileRows });
    }
  });
};

describe("Redux-saga create/setBulkList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch SET_BULK_LIST_SUC with the parsed rows on the happy path", async () => {
    const row = ["Contract A", "Hello", "Alice", "alice@test.com"];
    mockParseResults([header, row]);
    const file = new File(["Contract A,Hello,Alice,alice@test.com"], "up.csv", {
      type: "text/csv",
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { file, csvBlank } },
      { getState: () => ({ create: { fileName: "Untitled" } }) },
    );

    expect(jschardet.detect).toHaveBeenCalled();
    expect(dispatched).toEqual([
      {
        type: SET_BULK_LIST_SUC,
        payload: [
          {
            "document.title": "Contract A",
            "custom.message": "Hello",
            "signer1.name": "Alice",
            "signer1.email": "alice@test.com",
          },
        ],
      },
    ]);
  });

  it("should dispatch SET_BULK_LIST_FAL and wrongCsvFile toast when the csv header doesn't match the template", async () => {
    const mismatchedHeader = ["document.title", "custom.message"];
    const row = ["Contract A", "Hello"];
    mockParseResults([mismatchedHeader, row]);
    const file = new File(["Contract A,Hello"], "up.csv", {
      type: "text/csv",
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { file, csvBlank } },
      { getState: () => ({ create: { fileName: "Untitled" } }) },
    );

    expect(dispatched).toEqual([
      {
        type: SET_BULK_LIST_FAL,
        payload: { errors: null, length: null },
      },
      { type: OPEN_TOAST, payload: toastStatus.wrongCsvFile },
    ]);
  });
});
