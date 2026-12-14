import * as actions from "../../../redux/actions/create";
import * as types from "../../../constants/createTypes";

const actionCases = [
  ["setIsTemplate", [true], { type: types.SET_IS_TEMPLATE, payload: true }],
  ["setIsEnvelope", [true], { type: types.SET_IS_ENVELOPE, payload: true }],
  [
    "setEnvelopeName",
    ["env"],
    { type: types.SET_ENVELOPE_NAME, payload: "env" },
  ],
  ["setFileName", ["a.pdf"], { type: types.SET_FILE_NAME, name: "a.pdf" }],
  ["setFileList", [["f1"]], { type: types.SET_FILE_LIST, payload: ["f1"] }],
  ["setFileFocus", ["f1"], { type: types.SET_FILE_FOCUS, payload: "f1" }],
  ["setFiles", [["f1"]], { type: types.SET_FILES, files: ["f1"] }],
  ["setTmpFiles", [["t1"]], { type: types.SET_TMP_FILES, tmpFiles: ["t1"] }],
  [
    "setFileUrl",
    ["http://x"],
    { type: types.SET_FILE_URL, payload: "http://x" },
  ],
  ["setIsOrder", [true], { type: types.SET_IS_ORDER, isOrder: true }],
  ["setAssignes", [{ a: 1 }], { type: types.SET_ASSIGNES, data: { a: 1 } }],
  [
    "setAttachments",
    [["att1"]],
    { type: types.SET_ATTACHMENTS, data: ["att1"] },
  ],
  ["setLabels", [["l1"]], { type: types.SET_LABELS, payload: ["l1"] }],
  ["checkSettings", [{ a: 1 }], { type: types.CHECK_SETTINGS, data: { a: 1 } }],
  ["setAssigneFocus", ["a1"], { type: types.SET_ASSIGNE_FOCUS, item: "a1" }],
  ["setStages", [["s1"]], { type: types.SET_STAGES, stages: ["s1"] }],
  [
    "setFieldGroups",
    [["g1"]],
    { type: types.SET_FIELD_GROUPS, payload: ["g1"] },
  ],
  ["setInfo", [{ a: 1 }], { type: types.SET_INFO, payload: { a: 1 } }],
  ["postDraft", [{ a: 1 }], { type: types.POST_DRAFT, data: { a: 1 } }],
  ["putDraft", [{ a: 1 }], { type: types.PUT_DRAFT, data: { a: 1 } }],
  [
    "postDraftToCreate",
    [{ a: 1 }],
    { type: types.POST_DRAFT_TO_CREATE, data: { a: 1 } },
  ],
  ["postCreate", [{ a: 1 }], { type: types.POST_CREATE, data: { a: 1 } }],
  [
    "postSignAndSend",
    [{ a: 1 }],
    { type: types.POST_SIGN_AND_SEND, data: { a: 1 } },
  ],
  ["postTemplate", [{ a: 1 }], { type: types.POST_TEMPLATE, data: { a: 1 } }],
  ["putTemplate", [{ a: 1 }], { type: types.PUT_TEMPLATE, data: { a: 1 } }],
  ["getTemplate", [{ a: 1 }], { type: types.GET_TEMPLATE, data: { a: 1 } }],
  [
    "resetCreate",
    [["fileName"]],
    { type: types.RESET_CREATE, payload: ["fileName"] },
  ],
  ["setIsBulk", [true], { type: types.SET_IS_BULK, payload: true }],
  ["setBulkList", [["row1"]], { type: types.SET_BULK_LIST, data: ["row1"] }],
  ["postBulk", [], { type: types.POST_BULK }],
  [
    "getAssigneeSystemCAList",
    [{ a: 1 }],
    { type: types.GET_ASSIGNEE_SYSTEM_CA_LIST, payload: { a: 1 } },
  ],
  [
    "clearSystemCAAccessRight",
    [],
    { type: types.CLEAR_SYSTEM_CA_ACCESS_RIGHT },
  ],
  [
    "postKioskCreate",
    [{ a: 1 }],
    { type: types.POST_KIOSK_CREATE, data: { a: 1 } },
  ],
  ["postFrontDesk", [], { type: types.POST_FRONT_DESK }],
  [
    "setFileInstructions",
    [["i1"]],
    { type: types.SET_FILE_INSTRUCTIONS, payload: ["i1"] },
  ],
  [
    "setThumbnail",
    ["thumb.png"],
    { type: types.SET_THUMBNAIL, payload: "thumb.png" },
  ],
  ["setCCInfos", [["cc1"]], { type: types.SET_CCINFOS, payload: ["cc1"] }],
  [
    "setDescription",
    ["desc"],
    { type: types.SET_PUBLIC_FORM_DESCRIPTION, payload: "desc" },
  ],
  ["setReplaceTemplate", [], { type: types.SET_REPLACETEMPLATE }],
  [
    "setIsPublicForm",
    [true],
    { type: types.SET_IS_PUBLIC_FORM, payload: true },
  ],
  [
    "setUnpublishSettings",
    [{ a: 1 }],
    { type: types.SET_PUBLIC_FORM_UNPUBLISH_SETTINGS, payload: { a: 1 } },
  ],
  [
    "postPublicForm",
    [{ a: 1 }],
    { type: types.POST_PUBLIC_FORM, data: { a: 1 } },
  ],
  [
    "getPublicForm",
    [{ a: 1 }],
    { type: types.GET_PUBLIC_FORM, data: { a: 1 } },
  ],
  [
    "putPublicForm",
    [{ a: 1 }],
    { type: types.PUT_PUBLIC_FORM, data: { a: 1 } },
  ],
];

describe("create actions", () => {
  it.each(actionCases)("should create %s action", (name, args, expected) => {
    expect(actions[name](...args)).toEqual(expected);
  });
});
