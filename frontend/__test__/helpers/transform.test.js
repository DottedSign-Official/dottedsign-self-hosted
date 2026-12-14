import {
  keyTransform,
  taskTransform,
  fieldTransform,
  fieldGroupsTransform,
  draftTransform,
  templateTransform,
  transformFieldType,
  fieldTransformApi,
  setupTransformApi,
  ssTransformApi,
  kioskTransformApi,
  kioskVerifyTransformApi,
  kioskSignTransformApi,
  fileTransformApi,
  viewableSourceFilesTransform,
  permissionTransform,
  verifyMethodsTransform,
  referencesTransformApi,
} from "../../helpers/transform";

describe("keyTransform", () => {
  it("should return embedded key map when isEmbedded is true", () => {
    const keys = keyTransform(true);
    expect(keys.KEY_DETAILS).toBe("detail");
    expect(keys.KEY_CC).toBe("cc_info");
  });

  it("should return normal key map when isEmbedded is false", () => {
    const keys = keyTransform(false);
    expect(keys.KEY_DETAILS).toBe("details");
    expect(keys.KEY_CC).toBe("cc_infos");
  });
});

describe("taskTransform", () => {
  it("should transform embedded task data", () => {
    const data = {
      detail: [{ id: 1 }],
      cc_info: ["cc@test.com"],
      expires_in_days: 5,
      forget_remind: true,
      need_otp_verify: false,
      deadline: 1700000000,
      message: "hi",
      completed_message: "done",
      reference_setting: [],
      completed_reference_setting: [],
      tags: [],
      modified_at: "2026-01-01",
      modified_by_owner: true,
      reviewed_stage_id: "s1",
      group_setting_info: {},
    };
    const result = taskTransform(data, true);
    expect(result.details).toEqual([{ id: 1 }]);
    expect(result.ccInfo).toEqual(["cc@test.com"]);
    expect(result.setup.deadline).not.toBeNull();
    expect(result.reviewedStageId).toBe("s1");
  });

  it("should transform non-embedded task data using nested task_setting", () => {
    const data = {
      details: [{ id: 2 }],
      task_setting: {
        cc_infos: ["a@test.com"],
        expires_in_days: 3,
        forget_remind: false,
        need_otp_verify: true,
        deadline: null,
        message: "msg",
        completed_message: "cm",
        reference_settings: [],
        completed_reference_settings: [],
      },
      tag_info: ["t1"],
      group_tag_info: ["gt1"],
      last_modified_at: "2026-02-01",
      last_modified_by_owner: false,
      review_info: { signed_stage_id: "sid1" },
      group_setting_info: {},
    };
    const result = taskTransform(data, false);
    expect(result.details).toEqual([{ id: 2 }]);
    expect(result.ccInfo).toEqual(["a@test.com"]);
    expect(result.setup.deadline).toBeNull();
    expect(result.reviewedStageId).toBe("sid1");
    expect(result.reviewInfo).toEqual({ signed_stage_id: "sid1" });
  });

  it("should fall back to reviewed_stage_id when signed_stage_id is missing", () => {
    const data = {
      details: [],
      task_setting: {},
      tag_info: [],
      review_info: { reviewed_stage_id: "sid2" },
    };
    const result = taskTransform(data, false);
    expect(result.reviewedStageId).toBe("sid2");
    expect(result.reviewInfo).toEqual({ reviewed_stage_id: "sid2" });
  });

  it("should default reviewInfo to empty object when review_info is missing", () => {
    const data = { details: [], task_setting: {}, tag_info: [] };
    const result = taskTransform(data, false);
    expect(result.reviewInfo).toEqual({});
    expect(result.reviewedStageId).toBeUndefined();
  });
});

describe("fieldTransform", () => {
  it("should transform embedded textfield", () => {
    const field = {
      field_type: "textfield",
      coord: { x: 1 },
      page: "0",
      options: {},
      field_object_id: "id1",
      field_value: "val",
    };
    const result = fieldTransform(field, true);
    expect(result.type).toBe("textfield");
    expect(result.page).toBe(1);
    expect(result.is_date).toBe(false);
  });

  it("should transform embedded datefield with is_date true", () => {
    const field = {
      field_type: "datefield",
      coord: {},
      page: "1",
      options: {},
      field_object_id: "id2",
    };
    const result = fieldTransform(field, true);
    expect(result.is_date).toBe(true);
  });

  it("should transform embedded checkbox with explicit style", () => {
    const field = {
      field_type: "checkbox",
      coord: {},
      page: "0",
      options: {},
      style: 1,
    };
    const result = fieldTransform(field, true);
    expect(result.type).toBe("checkbox");
    expect(result.style).toBe(1);
  });

  it("should default radio style to 1 when style not provided", () => {
    const field = { field_type: "radio", coord: {}, page: "0", options: {} };
    const result = fieldTransform(field, true);
    expect(result.style).toBe(1);
  });

  it("should default checkbox style to 0 when style not provided", () => {
    const field = { field_type: "checkbox", coord: {}, page: "0", options: {} };
    const result = fieldTransform(field, true);
    expect(result.style).toBe(0);
  });

  it("should transform embedded signature field", () => {
    const field = {
      field_type: "signature",
      coord: {},
      page: "0",
      options: {},
      field_value: "3",
      img: "img.png",
    };
    const result = fieldTransform(field, true);
    expect(result.type).toBe("signature");
    expect(result.value).toBe(3);
  });

  it("should transform non-embedded datefield", () => {
    const field = {
      field_type: "datefield",
      coord: {},
      page: "0",
      field_value: "v",
    };
    const result = fieldTransform(field, false);
    expect(result.type).toBe("textfield");
    expect(result.is_date).toBe(true);
  });

  it("should transform non-embedded checkbox", () => {
    const field = { field_type: "checkbox", coord: {}, page: "0" };
    const result = fieldTransform(field, false);
    expect(result.type).toBe("checkbox");
    expect(result.style).toBe(0);
  });

  it("should transform non-embedded radio", () => {
    const field = { field_type: "radio", coord: {}, page: "0" };
    const result = fieldTransform(field, false);
    expect(result.type).toBe("checkbox");
    expect(result.style).toBe(1);
  });

  it("should transform non-embedded textfield", () => {
    const field = { field_type: "textfield", coord: {}, page: "0" };
    const result = fieldTransform(field, false);
    expect(result.type).toBe("textfield");
  });

  it("should transform non-embedded image field", () => {
    const field = { field_type: "image", coord: {}, page: "0" };
    const result = fieldTransform(field, false);
    expect(result.type).toBe("image");
  });

  it("should transform non-embedded link field", () => {
    const field = { field_type: "link", coord: {}, page: "0" };
    const result = fieldTransform(field, false);
    expect(result.type).toBe("link");
  });

  it("should default to signature type for unknown non-embedded field type", () => {
    const field = {
      field_type: "seal",
      coord: {},
      page: "0",
      field_value: "5",
    };
    const result = fieldTransform(field, false);
    expect(result.type).toBe("signature");
    expect(result.value).toBe(5);
  });
});

describe("fieldGroupsTransform", () => {
  it("should add action_info when embedded", () => {
    const result = fieldGroupsTransform({ id: "g1" }, true);
    expect(result.action_info).toEqual({ show: true });
  });

  it("should return group unchanged when not embedded", () => {
    const group = { id: "g1" };
    const result = fieldGroupsTransform(group, false);
    expect(result).toBe(group);
  });
});

describe("draftTransform", () => {
  it("should return data unchanged when embedded", () => {
    const data = { task_id: "1" };
    expect(draftTransform(data, true)).toBe(data);
  });

  it("should transform non-embedded draft data", () => {
    const data = {
      task_id: "t1",
      has_order: true,
      file_name: "f.pdf",
      url: "http://x",
      code: "c1",
      details: [
        {
          status: "s",
          review_stages: [],
          attachment_settings: {},
          stage_setting: {},
          verify_methods: [],
        },
      ],
      tag_info: ["t"],
      group_tag_info: ["gt"],
      task_setting: {
        forget_remind: true,
        need_otp_verify: false,
        deadline: 123,
        expire_remind: false,
        remind_days_before_expire: 1,
        receiver_lang: "en",
        message: "m",
        reference_settings: [],
        completed_message: "cm",
        completed_reference_settings: [],
        cc_infos: [],
      },
      status: "ok",
      read_only: false,
      access_info: {},
      file_merge_info: {},
      watermark_info: {},
    };
    const result = draftTransform(data, false);
    expect(result.task_id).toBe("t1");
    expect(result.detail[0].action_type).toBe("s");
    expect(result.tags).toEqual(["t"]);
  });
});

describe("templateTransform", () => {
  it("should return data unchanged when embedded", () => {
    const data = { file_name: "f" };
    expect(templateTransform(data, true)).toBe(data);
  });

  it("should transform non-embedded template with defaults when template_setting missing", () => {
    const data = {
      file_name: "f",
      has_order: false,
      status: "ok",
      details: [],
    };
    const result = templateTransform(data, false);
    expect(result.forget_remind).toBe(false);
    expect(result.need_otp_verify).toBe(false);
    expect(result.share_info).toEqual({
      share_by_me: false,
      share_by_others: false,
    });
    expect(result.thumbnail).toBeNull();
    expect(result.read_only).toBe(false);
  });

  it("should transform non-embedded template with provided nested settings", () => {
    const data = {
      file_name: "f",
      has_order: true,
      status: "ok",
      details: [],
      template_setting: {
        cc_infos: ["a"],
        completed_message: "cm",
        completed_reference_settings: [],
        forget_remind: true,
        need_otp_verify: true,
        receiver_lang: "en",
        reference_settings: [],
        message: "m",
      },
      share_setting: {
        group_permission: { group_id: "g1" },
        shared_by_me: true,
        shared_by_others: false,
        read_only: true,
      },
      thumbnail: { original: "thumb.png" },
      download_link: { raw: "http://raw" },
      access_info: {},
      watermark_info: {},
      file_merge_info: {},
      tag_info: ["t"],
      group_tag_info: ["gt"],
      template_id: "tmpl1",
    };
    const result = templateTransform(data, false);
    expect(result.group_id).toBe("g1");
    expect(result.share_info).toEqual({
      share_by_me: true,
      share_by_others: false,
    });
    expect(result.thumbnail).toBe("thumb.png");
    expect(result.read_only).toBe(true);
    expect(result.download_link).toBe("http://raw");
  });
});

describe("transformFieldType", () => {
  it("should return datefield when textfield and is_date is true", () => {
    expect(transformFieldType("textfield", { is_date: true })).toBe(
      "datefield",
    );
  });

  it("should return textfield when textfield and is_date is false", () => {
    expect(transformFieldType("textfield", { is_date: false })).toBe(
      "textfield",
    );
  });

  it("should return radio when checkbox and style is 1", () => {
    expect(transformFieldType("checkbox", { style: 1 })).toBe("radio");
  });

  it("should return checkbox when checkbox and style is not 1", () => {
    expect(transformFieldType("checkbox", { style: 0 })).toBe("checkbox");
  });

  it("should return fieldType unchanged for other types", () => {
    expect(transformFieldType("image", {})).toBe("image");
  });
});

describe("fieldTransformApi", () => {
  it("should merge options when embedded and isSign", () => {
    const field = { id: "f1", options: { a: 1 } };
    const result = fieldTransformApi(field, true, { isSign: true });
    expect(result.a).toBe(1);
  });

  it("should build embedded payload when embedded and not signing", () => {
    const field = {
      page: "2",
      type: "textfield",
      file_object_id: "fo1",
      id: "id1",
      options: {},
      is_date: true,
      style: 1,
    };
    const result = fieldTransformApi(field, true, {});
    expect(result.page).toBe(1);
    expect(result.is_date).toBe(true);
    expect(result.style).toBe(1);
  });

  it("should build non-embedded textfield payload", () => {
    const field = {
      object_id: "o1",
      value: "v",
      file_object_id: "fo1",
      options: {},
      page: "3",
      type: "textfield",
    };
    const result = fieldTransformApi(field, false, {});
    expect(result.field_object_id).toBe("o1");
    expect(result.field_type).toBe("textfield");
    expect(result.page).toBe(2);
  });

  it("should build non-embedded checkbox payload", () => {
    const field = { id: "i1", value: "v", options: {}, type: "checkbox" };
    const result = fieldTransformApi(field, false, {});
    expect(result.field_type).toBe("checkbox");
  });

  it("should build non-embedded image payload", () => {
    const field = { id: "i1", value: "v", type: "image" };
    const result = fieldTransformApi(field, false, {});
    expect(result.field_type).toBe("image");
  });

  it("should build non-embedded link payload", () => {
    const field = { id: "i1", value: "v", type: "link", search_key: "sk" };
    const result = fieldTransformApi(field, false, {});
    expect(result.field_type).toBe("link");
    expect(result.search_key).toBe("sk");
  });

  it("should map seal type to signature field_type and set field_value_type", () => {
    const field = { id: "i1", value: "v", type: "seal" };
    const result = fieldTransformApi(field, false, {});
    expect(result.field_type).toBe("signature");
    expect(result.field_value_type).toBe("seal");
  });
});

describe("setupTransformApi", () => {
  it("should return setup unchanged when embedded", () => {
    const setup = { a: 1 };
    expect(setupTransformApi(setup, true)).toBe(setup);
  });

  it("should build payload from non-embedded setup", () => {
    const setup = {
      deadline: 123,
      forget_remind: true,
      expire_remind: false,
      remind_days_before_expire: 2,
      need_otp_verify: false,
      receiver_lang: "en",
      completedReference: {
        msgCompletedReceivers: [{ uid: "stage1" }],
        completed_message: "cm",
        completed_references: [
          { id: "r1", type: "png", file_name: "a.png" },
          { fileId: "r2", file: { type: "image/jpeg" }, file_name: "b.jpg" },
        ],
      },
      references: [
        {
          file: { name: "c.png", type: "image/png" },
          fileId: "fid1",
          force: true,
          isViewableInProcessing: false,
          is_uploaded: true,
        },
      ],
      sign_task_id: "task1",
      stages: [
        {
          stage_id: "stage1",
          verify: [{ verify_type: "email" }],
          forward_enable: true,
          decline_enable: false,
          viewable_in_processing: true,
          viewable_in_completed: false,
          viewable_references: [],
          viewable_in_processing_attachments: [],
          reference_settings: [],
        },
      ],
      labels: ["l1"],
    };
    const result = setupTransformApi(setup, false);
    expect(result.task_id).toBe("task1");
    expect(result.task_setting.completed_reference_settings).toHaveLength(2);
    expect(result.stages[0].custom_message_setting.viewable_in_completed).toBe(
      true,
    );
    expect(result.stages[0].verify_methods).toEqual([{ verify_type: "email" }]);
    expect(result.tags).toEqual(["l1"]);
  });

  it("should use empty reference_settings when references is empty", () => {
    const setup = {
      completedReference: { completed_references: [] },
      references: [],
      stages: [{ stage_id: "s1", forward_enable: false }],
      labels: [],
    };
    const result = setupTransformApi(setup, false);
    expect(result.task_setting.reference_settings).toEqual([]);
    expect(result.stages[0].verify_methods).toEqual([]);
  });
});

describe("ssTransformApi", () => {
  it("should return data unchanged when embedded", () => {
    const data = { file_name: "f" };
    expect(ssTransformApi(data, true)).toBe(data);
  });

  it("should build payload grouping by field_group_object_id", () => {
    const data = {
      file_name: "f.pdf",
      mergedMissionId: "m1",
      xfdf_info: [
        { page: 1, coord: { x: 1 }, field_group_object_id: "grp1", style: 1 },
        { page: 1, coord: { x: 2 }, field_group_object_id: "grp1", style: 1 },
        { page: 2, coord: { x: 3 } },
      ],
      sign_info: [
        { id: "1", value: "v1", type: "checkbox" },
        { id: "2", value: "v2", type: "checkbox" },
        { id: "3", value: "v3", type: "seal" },
      ],
    };
    const result = ssTransformApi(data, false);
    expect(result.file_name).toBe("f.pdf");
    expect(result.file_merge_mission_id).toBe("m1");
    expect(result.stages[0].field_settings).toHaveLength(3);
    expect(result.stages[0].field_setting_groups).toHaveLength(1);
    expect(result.stages[0].field_setting_groups[0].field_group_type).toBe(
      "radio",
    );
  });
});

describe("kioskTransformApi", () => {
  it("should return data unchanged when embedded", () => {
    const data = { template_id: "t1" };
    expect(kioskTransformApi(data, true)).toBe(data);
  });

  it("should transform stages for non-embedded kiosk payload", () => {
    const data = {
      template_id: "t1",
      file_name: "f",
      description: "d",
      watermark_id: "w1",
      stages: [{ role: "signer", requisite: { a: 1 }, informable: true }],
    };
    const result = kioskTransformApi(data, false);
    expect(result.stages[0].role).toBe("signer");
    expect(result.stages[0].stage_setting.informable).toBe(true);
    expect(result.stages[0].stage_setting.requisite).toEqual({ a: 1 });
  });
});

describe("kioskVerifyTransformApi", () => {
  it("should add with_signature_infos when embedded", () => {
    const result = kioskVerifyTransformApi({ a: 1 }, true);
    expect(result.with_signature_infos).toBe(true);
  });

  it("should map sign_task_id to task_id when not embedded", () => {
    const result = kioskVerifyTransformApi({ sign_task_id: "s1" }, false);
    expect(result.task_id).toBe("s1");
  });
});

describe("kioskSignTransformApi", () => {
  it("should relabel signature type to guest_signature when embedded", () => {
    const data = { signature_info: [{ type: "signature", value: "v" }] };
    const result = kioskSignTransformApi(data, true);
    expect(result.signature_info[0].type).toBe("guest_signature");
  });

  it("should keep non-signature types unchanged when embedded", () => {
    const data = { signature_info: [{ type: "text", value: "v" }] };
    const result = kioskSignTransformApi(data, true);
    expect(result.signature_info[0].type).toBe("text");
  });

  it("should build sign_infos for signature type when not embedded", () => {
    const data = {
      sign_task_id: "task1",
      signature_info: [{ type: "signature", object_id: "o1", value: "v1" }],
      verify_info: { code: "123" },
    };
    const result = kioskSignTransformApi(data, false);
    expect(result.task_id).toBe("task1");
    expect(result.sign_infos[0].field_type).toBe("signature");
    expect(result.sign_infos[0].field_value_type).toBe("guest_signature");
    expect(result.verify_info).toEqual({ code: "123" });
  });

  it("should build sign_infos for non-signature type when not embedded", () => {
    const data = {
      sign_task_id: "task1",
      signature_info: [
        { type: "text", object_id: "o2", value: "v2", options: {} },
      ],
      verify_info: {},
    };
    const result = kioskSignTransformApi(data, false);
    expect(result.sign_infos[0].field_type).toBe("text");
    expect(result.sign_infos[0].field_object_id).toBe("o2");
  });
});

describe("fileTransformApi", () => {
  it("should normalize name, uid, and pages with fallbacks", () => {
    const result = fileTransformApi({
      file_name: "a.pdf",
      file_object_id: "fo1",
      page_count: 3,
    });
    expect(result.name).toBe("a.pdf");
    expect(result.uid).toBe("fo1");
    expect(result.pages).toBe(3);
  });

  it("should prefer already-normalized fields when present", () => {
    const result = fileTransformApi({ name: "b.pdf", uid: "u1", pages: 5 });
    expect(result.name).toBe("b.pdf");
    expect(result.uid).toBe("u1");
    expect(result.pages).toBe(5);
  });
});

describe("viewableSourceFilesTransform", () => {
  it("should return empty array when allFiles is empty", () => {
    expect(viewableSourceFilesTransform([], [])).toEqual([]);
  });

  it("should return all file ids when viewableSourceFiles is empty", () => {
    const allFiles = [{ file_object_id: "f1" }, { uid: "f2" }];
    expect(viewableSourceFilesTransform([], allFiles)).toEqual(["f1", "f2"]);
  });

  it("should return viewableSourceFiles unchanged when provided", () => {
    const allFiles = [{ file_object_id: "f1" }];
    expect(viewableSourceFilesTransform(["f2"], allFiles)).toEqual(["f2"]);
  });
});

describe("permissionTransform", () => {
  it("should build permission payload from assignee and source files", () => {
    const result = permissionTransform(
      { uid: "u1", email: "a@test.com", key: "k1" },
      ["f1", "f2"],
    );
    expect(result).toEqual({
      assignee_uid: "u1",
      email: "a@test.com",
      viewable_source_files: ["f1", "f2"],
      key: "k1",
    });
  });
});

describe("verifyMethodsTransform", () => {
  it("should strip country_code for sms verify type", () => {
    const result = verifyMethodsTransform([
      { verify_type: "sms", country_code: "+886", phone: "123" },
    ]);
    expect(result[0]).toEqual({ verify_type: "sms", phone: "123" });
  });

  it("should strip country_code for twca_mid verify type", () => {
    const result = verifyMethodsTransform([
      { verify_type: "twca_mid", country_code: "+886" },
    ]);
    expect(result[0].country_code).toBeUndefined();
  });

  it("should keep other verify types unchanged", () => {
    const item = { verify_type: "email" };
    const result = verifyMethodsTransform([item]);
    expect(result[0]).toEqual(item);
  });
});

describe("referencesTransformApi", () => {
  it("should map references and collect viewable recipients from assignees", () => {
    const references = [
      {
        reference_id: "r1",
        file_name: "a.png",
        reference_type: "png",
        force: true,
        viewable_in_processing: false,
      },
    ];
    const assignees = [
      { uid: "u1", others: { viewable_references: ["r1"] } },
      { stage_id: "u2", viewable_references: ["r1"] },
    ];
    const result = referencesTransformApi(references, assignees);
    expect(result[0].fileId).toBe("r1");
    expect(result[0].viewableRecipients).toEqual(["u1", "u2"]);
    expect(result[0].force).toBe(true);
    expect(result[0].isViewableInProcessing).toBe(false);
  });

  it("should default force and isViewableInProcessing when not provided", () => {
    const references = [
      { reference_id: "r2", file_name: "b.png", reference_type: "png" },
    ];
    const result = referencesTransformApi(references, []);
    expect(result[0].force).toBe(false);
    expect(result[0].isViewableInProcessing).toBe(true);
    expect(result[0].viewableRecipients).toBeUndefined();
  });
});
