import sign from "../../../redux/reducers/sign";
import {
  GET_SIGNS,
  GET_SIGNS_SUC,
  GET_SIGNS_FAL,
  GET_SIGN_TASK_OTP_FAL,
  SET_SIGNS,
  SET_SIGNER_EMAIL,
  DELETE_SIGN,
  DELETE_SIGN_SUC,
  DELETE_SIGN_FAL,
  CREATE_SIGN,
  SAVE_SIGN,
  SAVE_SIGN_SUC,
  SAVE_SIGN_FAL,
  SAVE_SIGN_GUEST,
  SAVE_SIGN_GUEST_SUC,
  SAVE_SIGN_GUEST_FAL,
  CLEAR_SIGN_GUEST,
  GET_AUDIT_TRAIL_HISTORY,
  GET_AUDIT_TRAIL_HISTORY_SUC,
  GET_AUDIT_TRAIL_HISTORY_FAL,
  DEL_AUDIT_TRAIL_HISTORY,
  GET_SIGN_TASK,
  GET_SIGN_TASK_SUC,
  GET_SIGN_TASK_FAL,
  GET_SIGN_TASK_STOP,
  DELETE_SIGN_TASK,
  DELETE_SIGN_TASK_SUC,
  DELETE_SIGN_TASK_FAL,
  UPDATE_APPLIED_SIGNS_SUC,
  PUT_SIGN_TASK,
  PUT_SIGN_TASK_SUC,
  PUT_SIGN_TASK_FAL,
  PUT_SIGN_TASK_OTP_FAL,
  GET_TASKS,
  GET_TASKS_SUC,
  GET_TASKS_FAL,
  GET_PUBLIC_FORM_TASKS,
  SET_MODE,
  SET_FOCUS,
  SET_FILTER,
  SET_DISPLAY,
  SET_FILE_FOCUS,
  SET_PAGE_INVOLVERS,
  SET_ALL_FILES_INVOLVERS,
  PUT_FILE_NAME,
  PUT_FILE_NAME_SUC,
  PUT_FILE_NAME_FAL,
  POST_SETUP,
  POST_SETUP_SUC,
  POST_SETUP_FAL,
  POST_FAST_SIGNING_CONSENT,
  POST_FAST_SIGNING_CONSENT_SUC,
  POST_FAST_SIGNING_CONSENT_FAL,
  POST_INVITE_SIGN_RESEND,
  POST_INVITE_SIGN_RESEND_SUC,
  POST_INVITE_SIGN_RESEND_FAL,
  SET_TASK_UUID,
  SET_ATTACHMENTS_UPLOADED,
  POST_ATTACHMENTS_UPLOAD_START,
  POST_NOTIFY_SENDER_BEGIN,
  POST_NOTIFY_SENDER_SUC,
  POST_NOTIFY_SENDER_FAL,
  POST_CHANGE_OWNER,
  POST_CHANGE_OWNER_SUC,
  POST_CHANGE_OWNER_FAL,
  RESET_SIGN,
  RESET_SIGN_ONLY,
  POST_DECLINE,
  POST_DECLINE_SUC,
  POST_DECLINE_FAL,
  POST_CHANGE_SIGNER_SUC,
  SET_STAGES_UPDATE,
  SET_TASK_ID,
  POST_KIOSK_VERIFY,
  POST_KIOSK_VERIFY_SUC,
  POST_KIOSK_VERIFY_FAL,
  PUT_KIOSK_SIGN,
  PUT_KIOSK_SIGN_SUC,
  PUT_KIOSK_SIGN_FAL,
  DOWNLOAD_ATTACHMENT,
  DOWNLOAD_ATTACHMENT_SUC,
  DOWNLOAD_ATTACHMENT_FAL,
  GET_GRA_AUTHORIZE_STATUS,
  GET_GRA_AUTHORIZE_STATUS_SUC,
  GET_GRA_AUTHORIZE_STATUS_FAL,
  POST_SAVE_AS_TEMPLATE,
  POST_SAVE_AS_TEMPLATE_SUC,
  POST_SAVE_AS_TEMPLATE_FAL,
  SET_FILE_URL,
  SAVE_IDENTITY_CHECK_TOKEN,
  POST_CHECK,
  POST_CHECK_SUC,
  POST_CHECK_FAL,
  POST_REVIEW_DONE,
  POST_REVIEW_DONE_SUC,
  POST_REVIEW_DONE_FAL,
  SET_PHOTO_SIGNATURES,
  SET_IS_PUBLIC_FORM,
  SET_IS_PUBLIC_FORM_SIGNING,
  GET_PUBLIC_FORM_SIGN_SUC,
  READ_PUBLIC_FORM,
  READ_PUBLIC_FORM_SUC,
  READ_PUBLIC_FORM_FAL,
  PUT_PUBLIC_FORM_SIGN,
  PUT_PUBLIC_FORM_SIGN_SUC,
  PUT_PUBLIC_FORM_SIGN_FAL,
} from "../../../constants/signTypes";

describe("sign reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = sign(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.signs).toBeNull();
  });

  it.each([[GET_TASKS], [GET_PUBLIC_FORM_TASKS]])(
    "should set isLoadingAllTasks true on %s",
    (type) => {
      const state = sign(undefined, { type });
      expect(state.isLoadingAllTasks).toBe(true);
    },
  );

  it("should update task list fields on GET_TASKS_SUC", () => {
    const state = sign(undefined, {
      type: GET_TASKS_SUC,
      payload: {
        focusPageAll: 2,
        focusPage: 1,
        allTasksFocus: "waiting",
        taskSummary: { a: 1 },
      },
    });
    expect(state.isLoadingAllTasks).toBe(false);
    expect(state.focusPageAll).toBe(2);
    expect(state.taskSummary).toEqual({ a: 1 });
  });

  it("should default taskSummary to empty object on GET_TASKS_SUC when missing", () => {
    const state = sign(undefined, {
      type: GET_TASKS_SUC,
      payload: { focusPageAll: 1, focusPage: 1, allTasksFocus: null },
    });
    expect(state.taskSummary).toEqual({});
  });

  it("should stop loading on GET_TASKS_FAL", () => {
    const state = sign(undefined, { type: GET_TASKS_FAL });
    expect(state.isLoadingAllTasks).toBe(false);
  });

  it("should merge payload keys except excluded ones on GET_SIGN_TASK_SUC", () => {
    const state = sign(undefined, {
      type: GET_SIGN_TASK_SUC,
      payload: {
        task_id: "t1",
        signs: "should-be-skipped",
        signerEmail: "skip@test.com",
        taskUuid: "skip-uuid",
        identity_verify_token: "skip-token",
      },
    });
    expect(state.isLoading).toBe(false);
    expect(state.task_id).toBe("t1");
    expect(state.signs).toBeNull();
    expect(state.signerEmail).toBeNull();
  });

  it("should set hint/resultType/warning on GET_SIGN_TASK_FAL", () => {
    const state = sign(undefined, {
      type: GET_SIGN_TASK_FAL,
      payload: {
        hint: "expired",
        resultType: "error",
        warning: "w",
        viewable_attachments: ["a"],
      },
    });
    expect(state.isLoading).toBe(false);
    expect(state.hint).toBe("expired");
    expect(state.resultType).toBe("error");
    expect(state.viewable_attachments).toEqual(["a"]);
  });

  it.each([[GET_SIGNS_SUC], [GET_SIGNS_FAL]])(
    "should stop loading on %s",
    (type) => {
      const state = sign(undefined, { type });
      expect(state.isLoading).toBe(false);
    },
  );

  it("should set stamps on SET_SIGNS when category is stamp", () => {
    const state = sign(undefined, {
      type: SET_SIGNS,
      payload: { category: "stamp", signs: ["s1"] },
    });
    expect(state.stamps).toEqual(["s1"]);
    expect(state.signs).toBeNull();
  });

  it("should set signs on SET_SIGNS when category is not stamp", () => {
    const state = sign(undefined, {
      type: SET_SIGNS,
      payload: { category: "sign", signs: ["s2"] },
    });
    expect(state.signs).toEqual(["s2"]);
  });

  it.each([
    [GET_SIGNS],
    [CREATE_SIGN],
    [SAVE_SIGN],
    [DELETE_SIGN],
    [PUT_FILE_NAME],
    [POST_SETUP],
    [POST_FAST_SIGNING_CONSENT],
    [POST_INVITE_SIGN_RESEND],
    [POST_ATTACHMENTS_UPLOAD_START],
    [POST_NOTIFY_SENDER_BEGIN],
    [POST_CHANGE_OWNER],
    [DELETE_SIGN_TASK],
    [POST_DECLINE],
    [POST_KIOSK_VERIFY],
    [PUT_KIOSK_SIGN],
    [POST_SAVE_AS_TEMPLATE],
    [DOWNLOAD_ATTACHMENT],
    [GET_GRA_AUTHORIZE_STATUS],
    [POST_CHECK],
    [POST_REVIEW_DONE],
    [PUT_PUBLIC_FORM_SIGN],
    [READ_PUBLIC_FORM],
    [SAVE_SIGN_GUEST],
    [GET_AUDIT_TRAIL_HISTORY],
  ])("should set isLoading true on %s", (type) => {
    const state = sign(undefined, { type });
    expect(state.isLoading).toBe(true);
  });

  it.each([[PUT_SIGN_TASK_SUC], [POST_DECLINE_SUC], [POST_CHANGE_SIGNER_SUC]])(
    "should reset decline/forward/notify flags and stop loading on %s",
    (type) => {
      const state = sign(undefined, { type });
      expect(state.decline_enable).toBe(false);
      expect(state.forward_enable).toBe(false);
      expect(state.notify_owner_enable).toBe(false);
      expect(state.isLoading).toBe(false);
    },
  );

  it.each([
    [SAVE_SIGN_SUC],
    [SAVE_SIGN_FAL],
    [DELETE_SIGN_SUC],
    [DELETE_SIGN_FAL],
    [PUT_FILE_NAME_SUC],
    [PUT_FILE_NAME_FAL],
    [POST_SETUP_FAL],
    [POST_FAST_SIGNING_CONSENT_SUC],
    [POST_FAST_SIGNING_CONSENT_FAL],
    [POST_INVITE_SIGN_RESEND_SUC],
    [POST_INVITE_SIGN_RESEND_FAL],
    [POST_NOTIFY_SENDER_SUC],
    [POST_NOTIFY_SENDER_FAL],
    [POST_CHANGE_OWNER_SUC],
    [POST_CHANGE_OWNER_FAL],
  ])("should stop loading on %s", (type) => {
    const state = sign(undefined, { type });
    expect(state.isLoading).toBe(false);
  });

  it("should set isSigningDone on DELETE_SIGN_TASK_SUC", () => {
    const state = sign(undefined, {
      type: DELETE_SIGN_TASK_SUC,
      payload: { isSigningDone: true },
    });
    expect(state.isLoading).toBe(false);
    expect(state.isSigningDone).toBe(true);
  });

  it.each([
    [DELETE_SIGN_TASK_FAL],
    [POST_DECLINE_FAL],
    [GET_SIGN_TASK_STOP],
    [POST_KIOSK_VERIFY_FAL],
    [PUT_KIOSK_SIGN_SUC],
    [PUT_KIOSK_SIGN_FAL],
    [DOWNLOAD_ATTACHMENT_SUC],
    [DOWNLOAD_ATTACHMENT_FAL],
    [GET_GRA_AUTHORIZE_STATUS_SUC],
    [GET_GRA_AUTHORIZE_STATUS_FAL],
  ])("should stop loading on %s", (type) => {
    const state = sign(undefined, { type });
    expect(state.isLoading).toBe(false);
  });

  it("should set isSigningDone on POST_CHECK_SUC", () => {
    const state = sign(undefined, {
      type: POST_CHECK_SUC,
      payload: { isSigningDone: true },
    });
    expect(state.isSigningDone).toBe(true);
  });

  it.each([
    [POST_CHECK_FAL],
    [READ_PUBLIC_FORM_FAL],
    [PUT_PUBLIC_FORM_SIGN_SUC],
    [PUT_PUBLIC_FORM_SIGN_FAL],
    [POST_REVIEW_DONE_SUC],
    [POST_REVIEW_DONE_FAL],
    [POST_SETUP_SUC],
  ])("should stop loading on %s", (type) => {
    const state = sign(undefined, { type });
    expect(state.isLoading).toBe(false);
  });

  it("should set guestSignature on SAVE_SIGN_GUEST_SUC", () => {
    const state = sign(undefined, {
      type: SAVE_SIGN_GUEST_SUC,
      payload: { guestSignature: "sig" },
    });
    expect(state.guestSignature).toBe("sig");
    expect(state.isLoading).toBe(false);
  });

  it("should stop loading on SAVE_SIGN_GUEST_FAL", () => {
    const state = sign(undefined, { type: SAVE_SIGN_GUEST_FAL });
    expect(state.isLoading).toBe(false);
  });

  it("should clear guestSignature on CLEAR_SIGN_GUEST", () => {
    const withGuest = sign(undefined, {
      type: SAVE_SIGN_GUEST_SUC,
      payload: { guestSignature: "sig" },
    });
    const state = sign(withGuest, { type: CLEAR_SIGN_GUEST });
    expect(state.guestSignature).toBeNull();
  });

  it("should set auditTrail on GET_AUDIT_TRAIL_HISTORY_SUC", () => {
    const state = sign(undefined, {
      type: GET_AUDIT_TRAIL_HISTORY_SUC,
      payload: [{ event: "signed" }],
    });
    expect(state.auditTrail).toEqual([{ event: "signed" }]);
    expect(state.isLoading).toBe(false);
  });

  it("should stop loading on GET_AUDIT_TRAIL_HISTORY_FAL", () => {
    const state = sign(undefined, { type: GET_AUDIT_TRAIL_HISTORY_FAL });
    expect(state.isLoading).toBe(false);
  });

  it("should clear auditTrail on DEL_AUDIT_TRAIL_HISTORY", () => {
    const withAudit = sign(undefined, {
      type: GET_AUDIT_TRAIL_HISTORY_SUC,
      payload: [{ event: "signed" }],
    });
    const state = sign(withAudit, { type: DEL_AUDIT_TRAIL_HISTORY });
    expect(state.auditTrail).toBeNull();
  });

  it("should set signerEmail on SET_SIGNER_EMAIL", () => {
    const state = sign(undefined, {
      type: SET_SIGNER_EMAIL,
      payload: { signer_email: "e@test.com" },
    });
    expect(state.signerEmail).toBe("e@test.com");
  });

  it("should set mode on SET_MODE", () => {
    expect(sign(undefined, { type: SET_MODE, payload: "list" }).mode).toBe(
      "list",
    );
  });

  it("should set focus on SET_FOCUS", () => {
    expect(sign(undefined, { type: SET_FOCUS, payload: "done" }).focus).toBe(
      "done",
    );
  });

  it("should set filter on SET_FILTER", () => {
    expect(sign(undefined, { type: SET_FILTER, payload: "f" }).filter).toBe(
      "f",
    );
  });

  it("should set display on SET_DISPLAY", () => {
    expect(
      sign(undefined, { type: SET_DISPLAY, payload: "folders" }).display,
    ).toBe("folders");
  });

  it("should set fileUrl on SET_FILE_URL", () => {
    const state = sign(undefined, {
      type: SET_FILE_URL,
      payload: { url: "http://x" },
    });
    expect(state.fileUrl).toBe("http://x");
  });

  it("should set fileFocus on SET_FILE_FOCUS", () => {
    expect(
      sign(undefined, { type: SET_FILE_FOCUS, payload: "f1" }).fileFocus,
    ).toBe("f1");
  });

  it("should set pageInvolvers on SET_PAGE_INVOLVERS", () => {
    const state = sign(undefined, {
      type: SET_PAGE_INVOLVERS,
      payload: { p1: ["u1"] },
    });
    expect(state.pageInvolvers).toEqual({ p1: ["u1"] });
  });

  it("should set allFilesInvolvers on SET_ALL_FILES_INVOLVERS", () => {
    const state = sign(undefined, {
      type: SET_ALL_FILES_INVOLVERS,
      payload: { f1: ["u1"] },
    });
    expect(state.allFilesInvolvers).toEqual({ f1: ["u1"] });
  });

  it("should set appliedSigns on UPDATE_APPLIED_SIGNS_SUC", () => {
    const state = sign(undefined, {
      type: UPDATE_APPLIED_SIGNS_SUC,
      payload: ["sig1"],
    });
    expect(state.appliedSigns).toEqual(["sig1"]);
  });

  it.each([[GET_SIGN_TASK], [PUT_SIGN_TASK]])(
    "should set isLoading true and reset isOtpFail on %s",
    (type) => {
      const state = sign(undefined, { type });
      expect(state.isLoading).toBe(true);
      expect(state.isOtpFail).toBe(false);
    },
  );

  it("should stop loading on PUT_SIGN_TASK_FAL", () => {
    const state = sign(undefined, { type: PUT_SIGN_TASK_FAL });
    expect(state.isLoading).toBe(false);
  });

  it.each([[GET_SIGN_TASK_OTP_FAL], [PUT_SIGN_TASK_OTP_FAL]])(
    "should set isOtpFail true on %s",
    (type) => {
      const state = sign(undefined, { type });
      expect(state.isOtpFail).toBe(true);
    },
  );

  it("should set taskUuid on SET_TASK_UUID", () => {
    const state = sign(undefined, {
      type: SET_TASK_UUID,
      payload: { uuid: "u1" },
    });
    expect(state.taskUuid).toBe("u1");
  });

  it("should set attachments on SET_ATTACHMENTS_UPLOADED", () => {
    const state = sign(undefined, {
      type: SET_ATTACHMENTS_UPLOADED,
      payload: ["a1"],
    });
    expect(state.attachments).toEqual(["a1"]);
  });

  it.each([[RESET_SIGN], [RESET_SIGN_ONLY]])(
    "should reset state to initial values except signs and focus on %s",
    (type) => {
      const withData = sign(undefined, {
        type: SET_MODE,
        payload: "list",
      });
      const dirtyState = {
        ...withData,
        signs: ["kept"],
        focus: "kept-focus",
        mode: "list",
      };
      const state = sign(dirtyState, { type });
      expect(state.signs).toEqual(["kept"]);
      expect(state.focus).toBe("kept-focus");
      expect(state.mode).toBe("grid");
    },
  );

  it("should set stagesUpdate on SET_STAGES_UPDATE", () => {
    const state = sign(undefined, {
      type: SET_STAGES_UPDATE,
      payload: { s: 1 },
    });
    expect(state.stagesUpdate).toEqual({ s: 1 });
  });

  it("should set task_id on SET_TASK_ID", () => {
    expect(sign(undefined, { type: SET_TASK_ID, payload: "t9" }).task_id).toBe(
      "t9",
    );
  });

  it("should merge payload and reset appliedSigns on POST_KIOSK_VERIFY_SUC", () => {
    const state = sign(undefined, {
      type: POST_KIOSK_VERIFY_SUC,
      payload: { task_id: "kiosk1" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.appliedSigns).toEqual([]);
    expect(state.task_id).toBe("kiosk1");
  });

  it.each([[POST_SAVE_AS_TEMPLATE_SUC], [POST_SAVE_AS_TEMPLATE_FAL]])(
    "should stop loading on %s",
    (type) => {
      const state = sign(undefined, { type });
      expect(state.isLoading).toBe(false);
    },
  );

  it("should set identity_verify_token on SAVE_IDENTITY_CHECK_TOKEN", () => {
    const state = sign(undefined, {
      type: SAVE_IDENTITY_CHECK_TOKEN,
      payload: { token: "tok1" },
    });
    expect(state.identity_verify_token).toBe("tok1");
  });

  it("should set photoSignatures on SET_PHOTO_SIGNATURES", () => {
    const state = sign(undefined, {
      type: SET_PHOTO_SIGNATURES,
      payload: [{ url: "u", id: "1", email: "e" }],
    });
    expect(state.photoSignatures).toEqual([{ url: "u", id: "1", email: "e" }]);
  });

  it("should set isPublicForm on SET_IS_PUBLIC_FORM", () => {
    const state = sign(undefined, { type: SET_IS_PUBLIC_FORM, payload: true });
    expect(state.isPublicForm).toBe(true);
  });

  it("should set publicFormUuid on SET_IS_PUBLIC_FORM_SIGNING", () => {
    const state = sign(undefined, {
      type: SET_IS_PUBLIC_FORM_SIGNING,
      payload: { form_uuid: "uuid1" },
    });
    expect(state.publicFormUuid).toBe("uuid1");
  });

  it.each([[GET_PUBLIC_FORM_SIGN_SUC], [READ_PUBLIC_FORM_SUC]])(
    "should merge payload keys and stop loading on %s",
    (type) => {
      const state = sign(undefined, { type, payload: { task_id: "pf1" } });
      expect(state.isLoading).toBe(false);
      expect(state.task_id).toBe("pf1");
    },
  );

  it("should not mutate the previous state object", () => {
    const prev = sign(undefined, { type: "@@INIT" });
    sign(prev, { type: SET_MODE, payload: "list" });
    expect(prev.mode).toBe("grid");
  });
});
