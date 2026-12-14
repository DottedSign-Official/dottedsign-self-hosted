import create from "../../../redux/reducers/create";
import {
  SET_IS_TEMPLATE,
  SET_IS_ENVELOPE,
  SET_ENVELOPE_NAME,
  SET_FILE_NAME,
  SET_FILE_LIST,
  SET_FILE_FOCUS,
  SET_FILE_URL,
  SET_FILES,
  SET_TMP_FILES,
  SET_IS_ORDER,
  SET_ASSIGNES_SUCC,
  RESET_CREATE,
  SET_ASSIGNE_FOCUS,
  SET_LABELS,
  SET_STAGES,
  SET_FIELD_GROUPS,
  SET_INFO,
  CHECK_SETTINGS,
  CHECK_SETTINGS_SUC,
  CHECK_SETTINGS_FAL,
  POST_CREATE,
  POST_CREATE_FAL,
  POST_DRAFT,
  POST_DRAFT_SUC,
  POST_DRAFT_FAL,
  POST_DRAFT_TO_CREATE,
  POST_DRAFT_TO_CREATE_SUC,
  POST_DRAFT_TO_CREATE_FAL,
  PUT_DRAFT,
  PUT_DRAFT_SUC,
  PUT_DRAFT_FAL,
  REVERT_DRAFT_SUC,
  CLEAR_STAGES,
  SET_TASK_ID,
  POST_SIGN_AND_SEND,
  POST_SIGN_AND_SEND_FAL,
  POST_TEMPLATE,
  POST_TEMPLATE_SUC,
  POST_TEMPLATE_FAL,
  PUT_TEMPLATE,
  PUT_TEMPLATE_SUC,
  PUT_TEMPLATE_FAL,
  GET_TEMPLATE,
  GET_TEMPLATE_SUC,
  GET_TEMPLATE_FAL,
  SET_CREATE_TYPE,
  SET_ATTACHMENTS_SUC,
  SET_IS_BULK,
  SET_BULK_LIST,
  SET_BULK_LIST_SUC,
  SET_BULK_LIST_FAL,
  SET_CCINFOS,
  POST_BULK,
  POST_BULK_SUC,
  POST_BULK_FAL,
  GET_ASSIGNEE_SYSTEM_CA_LIST,
  GET_ASSIGNEE_SYSTEM_CA_LIST_SUC,
  GET_ASSIGNEE_SYSTEM_CA_LIST_FAL,
  CLEAR_SYSTEM_CA_ACCESS_RIGHT,
  POST_FRONT_DESK_SUC,
  SET_FILE_INSTRUCTIONS,
  SET_THUMBNAIL,
  DELETE_STAGE_SUC,
  SET_REPLACETEMPLATE_SUC,
  SET_IS_PUBLIC_FORM,
  SET_PUBLIC_FORM_DESCRIPTION,
  SET_PUBLIC_FORM_UNPUBLISH_SETTINGS,
  POST_PUBLIC_FORM,
  POST_PUBLIC_FORM_SUC,
  POST_PUBLIC_FORM_FAL,
  GET_PUBLIC_FORM,
  GET_PUBLIC_FORM_SUC,
  GET_PUBLIC_FORM_FAL,
  PUT_PUBLIC_FORM,
  PUT_PUBLIC_FORM_SUC,
  PUT_PUBLIC_FORM_FAL,
} from "../../../constants/createTypes";

describe("create reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = create(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.fileName).toBe("untitled");
  });

  it("should set isTemplate on SET_IS_TEMPLATE", () => {
    expect(
      create(undefined, { type: SET_IS_TEMPLATE, payload: true }).isTemplate,
    ).toBe(true);
  });

  it("should set isEnvelope on SET_IS_ENVELOPE", () => {
    expect(
      create(undefined, { type: SET_IS_ENVELOPE, payload: true }).isEnvelope,
    ).toBe(true);
  });

  it("should set envelopeName on SET_ENVELOPE_NAME", () => {
    expect(
      create(undefined, { type: SET_ENVELOPE_NAME, payload: "env1" })
        .envelopeName,
    ).toBe("env1");
  });

  it("should set fileName from action.name on SET_FILE_NAME", () => {
    expect(
      create(undefined, { type: SET_FILE_NAME, name: "a.pdf" }).fileName,
    ).toBe("a.pdf");
  });

  it("should set fileList on SET_FILE_LIST", () => {
    expect(
      create(undefined, { type: SET_FILE_LIST, payload: ["f1"] }).fileList,
    ).toEqual(["f1"]);
  });

  it("should set fileFocus on SET_FILE_FOCUS", () => {
    expect(
      create(undefined, { type: SET_FILE_FOCUS, payload: "f1" }).fileFocus,
    ).toBe("f1");
  });

  it("should set fileUrl on SET_FILE_URL", () => {
    expect(
      create(undefined, { type: SET_FILE_URL, payload: { url: "http://x" } })
        .fileUrl,
    ).toBe("http://x");
  });

  it("should set files from action.files on SET_FILES", () => {
    expect(create(undefined, { type: SET_FILES, files: ["f1"] }).files).toEqual(
      ["f1"],
    );
  });

  it("should set tmpFiles from action.tmpFiles on SET_TMP_FILES", () => {
    expect(
      create(undefined, { type: SET_TMP_FILES, tmpFiles: ["t1"] }).tmpFiles,
    ).toEqual(["t1"]);
  });

  it("should set isOrder from action.isOrder on SET_IS_ORDER", () => {
    expect(
      create(undefined, { type: SET_IS_ORDER, isOrder: true }).isOrder,
    ).toBe(true);
  });

  it("should set assignes and assigneesWarnings on SET_ASSIGNES_SUCC", () => {
    const state = create(undefined, {
      type: SET_ASSIGNES_SUCC,
      assignes: ["a1"],
      assigneesWarnings: { a1: "warn" },
    });
    expect(state.assignes).toEqual(["a1"]);
    expect(state.assigneesWarnings).toEqual({ a1: "warn" });
  });

  it("should set assigneFocus from action.item on SET_ASSIGNE_FOCUS", () => {
    expect(
      create(undefined, { type: SET_ASSIGNE_FOCUS, item: "a1" }).assigneFocus,
    ).toBe("a1");
  });

  it("should set stages from action.stages on SET_STAGES", () => {
    expect(
      create(undefined, { type: SET_STAGES, stages: ["s1"] }).stages,
    ).toEqual(["s1"]);
  });

  it("should set fieldGroups on SET_FIELD_GROUPS", () => {
    expect(
      create(undefined, { type: SET_FIELD_GROUPS, payload: ["g1"] })
        .fieldGroups,
    ).toEqual(["g1"]);
  });

  it("should default fieldGroups to empty array when payload missing on SET_FIELD_GROUPS", () => {
    expect(
      create(undefined, { type: SET_FIELD_GROUPS, payload: null }).fieldGroups,
    ).toEqual([]);
  });

  it("should merge payload keys on SET_INFO", () => {
    const state = create(undefined, {
      type: SET_INFO,
      payload: { fileName: "info.pdf" },
    });
    expect(state.fileName).toBe("info.pdf");
  });

  it.each([
    [CHECK_SETTINGS],
    [POST_CREATE],
    [POST_DRAFT],
    [PUT_DRAFT],
    [POST_DRAFT_TO_CREATE],
    [POST_SIGN_AND_SEND],
    [POST_TEMPLATE],
    [GET_TEMPLATE],
    [PUT_TEMPLATE],
    [SET_BULK_LIST],
    [POST_BULK],
    [GET_ASSIGNEE_SYSTEM_CA_LIST],
    [POST_PUBLIC_FORM],
    [GET_PUBLIC_FORM],
    [PUT_PUBLIC_FORM],
  ])("should set isLoading true on %s", (type) => {
    expect(create(undefined, { type }).isLoading).toBe(true);
  });

  it.each([
    [CHECK_SETTINGS_SUC],
    [CHECK_SETTINGS_FAL],
    [POST_CREATE_FAL],
    [POST_DRAFT_FAL],
    [PUT_DRAFT_FAL],
    [POST_DRAFT_TO_CREATE_FAL],
    [POST_SIGN_AND_SEND_FAL],
    [POST_TEMPLATE_FAL],
    [GET_TEMPLATE_FAL],
    [PUT_TEMPLATE_FAL],
    [POST_BULK_FAL],
    [GET_ASSIGNEE_SYSTEM_CA_LIST_FAL],
    [POST_PUBLIC_FORM_SUC],
    [POST_PUBLIC_FORM_FAL],
    [GET_PUBLIC_FORM_FAL],
    [PUT_PUBLIC_FORM_SUC],
    [PUT_PUBLIC_FORM_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(create(undefined, { type }).isLoading).toBe(false);
  });

  it.each([
    [POST_DRAFT_SUC],
    [PUT_DRAFT_SUC],
    [POST_DRAFT_TO_CREATE_SUC],
    [POST_TEMPLATE_SUC],
    [PUT_TEMPLATE_SUC],
    [POST_BULK_SUC],
    [RESET_CREATE],
  ])(
    "should reset all keys to initial state when payload is absent on %s",
    (type) => {
      const dirty = create(undefined, {
        type: SET_ENVELOPE_NAME,
        payload: "dirty",
      });
      const state = create(dirty, { type });
      expect(state.envelopeName).toBe("untitled");
    },
  );

  it("should keep keys listed in payload on POST_DRAFT_SUC", () => {
    const dirty = create(undefined, {
      type: SET_ENVELOPE_NAME,
      payload: "dirty",
    });
    const state = create(dirty, {
      type: POST_DRAFT_SUC,
      payload: ["envelopeName"],
    });
    expect(state.envelopeName).toBe("dirty");
  });

  it("should merge payload and set isModify true on REVERT_DRAFT_SUC", () => {
    const state = create(undefined, {
      type: REVERT_DRAFT_SUC,
      payload: { fileName: "revert.pdf" },
    });
    expect(state.fileName).toBe("revert.pdf");
    expect(state.isModify).toBe(true);
  });

  it("should clear stages on CLEAR_STAGES", () => {
    const withStages = create(undefined, { type: SET_STAGES, stages: ["s1"] });
    const state = create(withStages, { type: CLEAR_STAGES });
    expect(state.stages).toEqual([]);
  });

  it("should set taskId on SET_TASK_ID", () => {
    expect(
      create(undefined, { type: SET_TASK_ID, payload: { taskId: "t1" } })
        .taskId,
    ).toBe("t1");
  });

  it("should set attachments on SET_ATTACHMENTS_SUC", () => {
    expect(
      create(undefined, { type: SET_ATTACHMENTS_SUC, payload: ["att1"] })
        .attachments,
    ).toEqual(["att1"]);
  });

  it("should set labels on SET_LABELS", () => {
    expect(
      create(undefined, { type: SET_LABELS, payload: ["l1"] }).labels,
    ).toEqual(["l1"]);
  });

  it("should apply full template payload on GET_TEMPLATE_SUC without optional fields", () => {
    const payload = {
      isTemplateEdit: true,
      templateId: "tmpl1",
      fileUrl: "http://x",
      fileName: "f.pdf",
      isOrder: true,
      assignes: ["a1"],
      stages: ["s1"],
      attachments: ["att1"],
      labels: ["l1"],
      thumbnail: "thumb.png",
      templateCode: "code1",
      templatePages: 3,
      files: ["file1"],
      tmpFiles: ["tmp1"],
      is_encrypted: true,
      completion_password: "pw",
    };
    const state = create(undefined, { type: GET_TEMPLATE_SUC, payload });
    expect(state.isLoading).toBe(false);
    expect(state.templateId).toBe("tmpl1");
    expect(state.shareInfo).toBeNull();
    expect(state.fieldGroups).toEqual([]);
  });

  it("should apply optional shareInfo and fieldGroups when present on GET_TEMPLATE_SUC", () => {
    const payload = {
      isTemplateEdit: false,
      templateId: "tmpl2",
      fileUrl: "u",
      fileName: "f",
      isOrder: false,
      assignes: [],
      stages: [],
      attachments: null,
      labels: null,
      thumbnail: null,
      templateCode: "",
      templatePages: 0,
      files: [],
      tmpFiles: [],
      is_encrypted: false,
      completion_password: "",
      shareInfo: { shared: true },
      fieldGroups: ["g1"],
    };
    const state = create(undefined, { type: GET_TEMPLATE_SUC, payload });
    expect(state.shareInfo).toEqual({ shared: true });
    expect(state.fieldGroups).toEqual(["g1"]);
  });

  it("should set createType on SET_CREATE_TYPE", () => {
    expect(
      create(undefined, { type: SET_CREATE_TYPE, payload: "bulk" }).createType,
    ).toBe("bulk");
  });

  it("should set isBulk on SET_IS_BULK", () => {
    expect(create(undefined, { type: SET_IS_BULK, payload: true }).isBulk).toBe(
      true,
    );
  });

  it("should set bulkList and clear bulkError on SET_BULK_LIST_SUC", () => {
    const state = create(undefined, {
      type: SET_BULK_LIST_SUC,
      payload: ["row1"],
    });
    expect(state.isLoading).toBe(false);
    expect(state.bulkError).toBeNull();
    expect(state.bulkList).toEqual(["row1"]);
  });

  it("should set bulkError and clear bulkList on SET_BULK_LIST_FAL", () => {
    const state = create(undefined, {
      type: SET_BULK_LIST_FAL,
      payload: { length: 5, errors: ["e1"] },
    });
    expect(state.isLoading).toBe(false);
    expect(state.bulkLength).toBe(5);
    expect(state.bulkList).toBeNull();
    expect(state.bulkError).toEqual(["e1"]);
  });

  it("should set system CA access info on GET_ASSIGNEE_SYSTEM_CA_LIST_SUC", () => {
    const state = create(undefined, {
      type: GET_ASSIGNEE_SYSTEM_CA_LIST_SUC,
      payload: { isAccess: true, CAList: ["ca1"] },
    });
    expect(state.isLoading).toBe(false);
    expect(state.isAccessSystemCA).toBe(true);
    expect(state.assigneeSystemCAList).toEqual(["ca1"]);
  });

  it("should reset system CA access info on CLEAR_SYSTEM_CA_ACCESS_RIGHT", () => {
    const dirty = create(undefined, {
      type: GET_ASSIGNEE_SYSTEM_CA_LIST_SUC,
      payload: { isAccess: true, CAList: ["ca1"] },
    });
    const state = create(dirty, { type: CLEAR_SYSTEM_CA_ACCESS_RIGHT });
    expect(state.isAccessSystemCA).toBe(false);
    expect(state.assigneeSystemCAList).toEqual([]);
  });

  it("should set isFrontDeskDone true on POST_FRONT_DESK_SUC", () => {
    expect(
      create(undefined, { type: POST_FRONT_DESK_SUC }).isFrontDeskDone,
    ).toBe(true);
  });

  it("should set fileInstructions on SET_FILE_INSTRUCTIONS", () => {
    expect(
      create(undefined, { type: SET_FILE_INSTRUCTIONS, payload: ["i1"] })
        .fileInstructions,
    ).toEqual(["i1"]);
  });

  it("should set thumbnail on SET_THUMBNAIL", () => {
    expect(
      create(undefined, { type: SET_THUMBNAIL, payload: "thumb.png" })
        .thumbnail,
    ).toBe("thumb.png");
  });

  it("should set ccInfos on SET_CCINFOS", () => {
    expect(
      create(undefined, { type: SET_CCINFOS, payload: ["cc1"] }).ccInfos,
    ).toEqual(["cc1"]);
  });

  it("should set stages on DELETE_STAGE_SUC", () => {
    expect(
      create(undefined, { type: DELETE_STAGE_SUC, payload: ["s1"] }).stages,
    ).toEqual(["s1"]);
  });

  it("should set isPublicForm on SET_IS_PUBLIC_FORM", () => {
    expect(
      create(undefined, { type: SET_IS_PUBLIC_FORM, payload: true })
        .isPublicForm,
    ).toBe(true);
  });

  it("should set description on SET_PUBLIC_FORM_DESCRIPTION", () => {
    expect(
      create(undefined, {
        type: SET_PUBLIC_FORM_DESCRIPTION,
        payload: "desc",
      }).description,
    ).toBe("desc");
  });

  it("should be a no-op on SET_PUBLIC_FORM_UNPUBLISH_SETTINGS", () => {
    const before = create(undefined, { type: "@@INIT" });
    const after = create(before, { type: SET_PUBLIC_FORM_UNPUBLISH_SETTINGS });
    expect(after).toEqual(before);
  });

  it("should merge payload keys and stop loading on GET_PUBLIC_FORM_SUC", () => {
    const state = create(undefined, {
      type: GET_PUBLIC_FORM_SUC,
      payload: { fileName: "pf.pdf" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.fileName).toBe("pf.pdf");
  });

  it("should replace template files and url on SET_REPLACETEMPLATE_SUC", () => {
    const state = create(undefined, {
      type: SET_REPLACETEMPLATE_SUC,
      payload: { tmpFiles: ["t1"], fileUrl: "http://new" },
    });
    expect(state.isReplaceTemplate).toBe(true);
    expect(state.files).toEqual(["t1"]);
    expect(state.fileUrl).toBe("http://new");
  });

  it("should not mutate the previous state object", () => {
    const prev = create(undefined, { type: "@@INIT" });
    create(prev, { type: SET_IS_TEMPLATE, payload: true });
    expect(prev.isTemplate).toBe(false);
  });
});
