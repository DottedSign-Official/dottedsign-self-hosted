import { STAGE_ACTION } from "../../../../constants/constants";

// NOTE: shared fixtures for redux/sagas/create.js watchers that go through the

export const buildDraftState = (overrides = {}) => ({
  pdf: { viewport: [{}], pdfRotates: [0] },
  license: { data: {} },
  create: { templateId: null },
  publicForm: { isPublicForm: false },
  ...overrides,
});

export const buildDraftAssigne = (overrides = {}) => ({
  uid: "uid-1",
  key: 0,
  email: "alice@test.com",
  name: "Alice",
  action: STAGE_ACTION.sign,
  stage_setting: { viewable_in_processing: true },
  ...overrides,
});

export const buildDraftData = (overrides = {}) => {
  const assigne = buildDraftAssigne();
  return {
    files: [],
    is_envelope: false,
    has_order: false,
    assignes: [assigne],
    assigneesWarnings: {},
    stages: [
      {
        assigne,
        id: "obj-1",
        type: "sign",
        page: 1,
        coords: [0, 0, 10, 10],
      },
    ],
    ccInfos: [],
    ...overrides,
  };
};
