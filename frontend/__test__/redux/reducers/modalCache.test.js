import modalCache from "../../../redux/reducers/modalCache";
import {
  SET_SIGNER_SETTINGS_PARAMS,
  CLEAR_SIGNER_SETTINGS_PARAMS,
  SET_SIGNING_GROUP_PARAMS,
  CLEAR_SIGNING_GROUP_PARAMS,
  SET_SIGNING_GROUP_IMPORT_PARAMS,
  CLEAR_SIGNING_GROUP_IMPORT_PARAMS,
  SET_AUTO_TASKS_PARAMS,
  CLEAR_AUTO_TASKS_PARAMS,
  SET_SELECTION_TEMPLATES_PARAMS,
  CLEAR_SELECTION_TEMPLATES_PARAMS,
  SET_SELECTION_WATERMARKS_PARAMS,
  CLEAR_SELECTION_WATERMARKS_PARAMS,
  SET_GROUP_EDIT_PARAMS,
  CLEAR_GROUP_EDIT_PARAMS,
  SET_REPLACE_DOC_PARAMS,
  CLEAR_REPLACE_DOC_PARAMS,
  SET_MODIFY_DOC_PARAMS,
  CLEAR_MODIFY_DOC_PARAMS,
  SET_IS_FIELD_LOST,
  SET_MODIFY_FILE_WARNING,
  SET_WATERMARK_INFO,
  SET_MID_VERIFY_FORM_DATA,
  CLEAR_MID_VERIFY_FORM_DATA,
} from "../../../constants/modalCacheTypes";

describe("modalCache reducer", () => {
  it("should return initial state for unknown action", () => {
    const state = modalCache(undefined, { type: "@@INIT" });
    expect(state.signerSettingsUid).toBeNull();
  });

  it("should merge payload on SET_SIGNING_GROUP_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_SIGNING_GROUP_PARAMS,
      payload: { signingGroupId: "g1" },
    });
    expect(state.signingGroupId).toBe("g1");
  });

  it("should clear signing group params on CLEAR_SIGNING_GROUP_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_SIGNING_GROUP_PARAMS,
      payload: { signingGroupId: "g1", signingGroupName: "n1" },
    });
    const state = modalCache(dirty, { type: CLEAR_SIGNING_GROUP_PARAMS });
    expect(state.signingGroupId).toBeNull();
    expect(state.signingGroupName).toBeNull();
  });

  it("should merge payload on SET_SIGNER_SETTINGS_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_SIGNER_SETTINGS_PARAMS,
      payload: { signerSettingsUid: "u1" },
    });
    expect(state.signerSettingsUid).toBe("u1");
  });

  it("should clear signer settings params on CLEAR_SIGNER_SETTINGS_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_SIGNER_SETTINGS_PARAMS,
      payload: { signerSettingsUid: "u1" },
    });
    const state = modalCache(dirty, { type: CLEAR_SIGNER_SETTINGS_PARAMS });
    expect(state.signerSettingsUid).toBeNull();
  });

  it("should merge payload on SET_SIGNING_GROUP_IMPORT_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_SIGNING_GROUP_IMPORT_PARAMS,
      payload: { signingGroupImportPage: 2 },
    });
    expect(state.signingGroupImportPage).toBe(2);
  });

  it("should clear signing group import params on CLEAR_SIGNING_GROUP_IMPORT_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_SIGNING_GROUP_IMPORT_PARAMS,
      payload: { signingGroupImportPage: 2 },
    });
    const state = modalCache(dirty, {
      type: CLEAR_SIGNING_GROUP_IMPORT_PARAMS,
    });
    expect(state.signingGroupImportPage).toBeNull();
  });

  it("should merge payload on SET_AUTO_TASKS_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_AUTO_TASKS_PARAMS,
      payload: { isAutoTasksCreate: true },
    });
    expect(state.isAutoTasksCreate).toBe(true);
  });

  it("should clear auto tasks params on CLEAR_AUTO_TASKS_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_AUTO_TASKS_PARAMS,
      payload: { isAutoTasksCreate: true },
    });
    const state = modalCache(dirty, { type: CLEAR_AUTO_TASKS_PARAMS });
    expect(state.isAutoTasksCreate).toBeNull();
  });

  it("should merge payload on SET_SELECTION_TEMPLATES_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_SELECTION_TEMPLATES_PARAMS,
      payload: { isSelectMultiTemplates: true },
    });
    expect(state.isSelectMultiTemplates).toBe(true);
  });

  it("should clear selection templates params on CLEAR_SELECTION_TEMPLATES_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_SELECTION_TEMPLATES_PARAMS,
      payload: { isSelectMultiTemplates: true },
    });
    const state = modalCache(dirty, {
      type: CLEAR_SELECTION_TEMPLATES_PARAMS,
    });
    expect(state.isSelectMultiTemplates).toBeNull();
  });

  it("should merge payload on SET_SELECTION_WATERMARKS_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_SELECTION_WATERMARKS_PARAMS,
      payload: { fileBased: true },
    });
    expect(state.fileBased).toBe(true);
  });

  it("should clear selection watermarks params on CLEAR_SELECTION_WATERMARKS_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_SELECTION_WATERMARKS_PARAMS,
      payload: { fileBased: true },
    });
    const state = modalCache(dirty, {
      type: CLEAR_SELECTION_WATERMARKS_PARAMS,
    });
    expect(state.fileBased).toBeNull();
  });

  it("should set group edit params on SET_GROUP_EDIT_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_GROUP_EDIT_PARAMS,
      payload: { isAdd: true, label: "l1", order: 1 },
    });
    expect(state.groupEditIsAdd).toBe(true);
    expect(state.groupEditLabel).toBe("l1");
    expect(state.groupEditOrder).toBe(1);
  });

  it("should clear group edit params on CLEAR_GROUP_EDIT_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_GROUP_EDIT_PARAMS,
      payload: { isAdd: true, label: "l1", order: 1 },
    });
    const state = modalCache(dirty, { type: CLEAR_GROUP_EDIT_PARAMS });
    expect(state.groupEditIsAdd).toBeNull();
  });

  it("should set replace doc params on SET_REPLACE_DOC_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_REPLACE_DOC_PARAMS,
      payload: { replaceFile: { name: "a" }, replaceFileUploaded: true },
    });
    expect(state.replaceFile).toEqual({ name: "a" });
    expect(state.replaceFileUploaded).toBe(true);
  });

  it("should clear replace doc params on CLEAR_REPLACE_DOC_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_REPLACE_DOC_PARAMS,
      payload: { replaceFile: { name: "a" }, replaceFileUploaded: true },
    });
    const state = modalCache(dirty, { type: CLEAR_REPLACE_DOC_PARAMS });
    expect(state.replaceFile).toBeNull();
    expect(state.replaceFileUploaded).toBeNull();
  });

  it("should transform and set origin/modified files and docData on SET_MODIFY_DOC_PARAMS", () => {
    const state = modalCache(undefined, {
      type: SET_MODIFY_DOC_PARAMS,
      payload: {
        originFiles: [{ file_name: "o.pdf", file_object_id: "o1" }],
        modifiedFiles: [{ file_name: "m.pdf", file_object_id: "m1" }],
        docData: { a: 1 },
      },
    });
    expect(state.originFiles[0].name).toBe("o.pdf");
    expect(state.modifiedFiles[0].uid).toBe("m1");
    expect(state.docData).toEqual({ a: 1 });
  });

  it("should keep previous values when payload fields are missing on SET_MODIFY_DOC_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_MODIFY_DOC_PARAMS,
      payload: {
        originFiles: [{ file_name: "o.pdf" }],
        modifiedFiles: [{ file_name: "m.pdf" }],
        docData: { a: 1 },
      },
    });
    const state = modalCache(dirty, {
      type: SET_MODIFY_DOC_PARAMS,
      payload: {},
    });
    expect(state.originFiles[0].name).toBe("o.pdf");
    expect(state.docData).toEqual({ a: 1 });
  });

  it("should clear modify doc params on CLEAR_MODIFY_DOC_PARAMS", () => {
    const dirty = modalCache(undefined, {
      type: SET_MODIFY_DOC_PARAMS,
      payload: {
        originFiles: [{ file_name: "o.pdf" }],
        modifiedFiles: [{ file_name: "m.pdf" }],
        docData: { a: 1 },
      },
    });
    const state = modalCache(dirty, { type: CLEAR_MODIFY_DOC_PARAMS });
    expect(state.originFiles).toBeNull();
    expect(state.modifiedFiles).toBeNull();
    expect(state.isFieldLost).toBe(false);
    expect(state.docData).toBeNull();
  });

  it("should set isFieldLost on SET_IS_FIELD_LOST", () => {
    expect(
      modalCache(undefined, { type: SET_IS_FIELD_LOST, payload: true })
        .isFieldLost,
    ).toBe(true);
  });

  it("should set fileWarning on SET_MODIFY_FILE_WARNING", () => {
    expect(
      modalCache(undefined, {
        type: SET_MODIFY_FILE_WARNING,
        payload: "warn",
      }).fileWarning,
    ).toBe("warn");
  });

  it("should set watermarkInfo on SET_WATERMARK_INFO", () => {
    expect(
      modalCache(undefined, {
        type: SET_WATERMARK_INFO,
        payload: { id: "w1" },
      }).watermarkInfo,
    ).toEqual({ id: "w1" });
  });

  it("should merge payload on SET_MID_VERIFY_FORM_DATA", () => {
    const state = modalCache(undefined, {
      type: SET_MID_VERIFY_FORM_DATA,
      payload: { phone: "0900", operator: "op1" },
    });
    expect(state.phone).toBe("0900");
    expect(state.operator).toBe("op1");
  });

  it("should clear mid verify form data on CLEAR_MID_VERIFY_FORM_DATA", () => {
    const dirty = modalCache(undefined, {
      type: SET_MID_VERIFY_FORM_DATA,
      payload: { phone: "0900", nationalId: "n1" },
    });
    const state = modalCache(dirty, { type: CLEAR_MID_VERIFY_FORM_DATA });
    expect(state.phone).toBeNull();
    expect(state.nationalId).toBeNull();
  });

  it("should not mutate the previous state object", () => {
    const prev = modalCache(undefined, { type: "@@INIT" });
    modalCache(prev, { type: SET_IS_FIELD_LOST, payload: true });
    expect(prev.isFieldLost).toBe(false);
  });
});
