import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  SET_ASSIGNES,
  SET_ASSIGNES_SUCC,
  SET_STAGES,
  SET_FIELD_GROUPS,
} from "../../../../constants/createTypes";

// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, SET_ASSIGNES);

describe("Redux-saga create/setAssignes", () => {
  it("should dispatch SET_ASSIGNES_SUCC with defaulted stage settings and no stage rebuild when isAdd is true", async () => {
    const data = {
      isAdd: true,
      assignes: [
        {
          uid: "u1",
          email: "alice@test.com",
          name: "Alice",
          action: "sign",
          isMe: false,
        },
      ],
    };

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      {
        getState: () => ({
          create: {
            stages: [],
            fieldGroups: [],
            isTemplate: false,
            assignes: [{ uid: "u1", email: "alice@test.com" }],
          },
        }),
      },
    );

    expect(dispatched).toEqual([
      {
        type: SET_ASSIGNES_SUCC,
        assignes: [
          {
            uid: "u1",
            email: "alice@test.com",
            name: "Alice",
            action: "sign",
            isMe: false,
            key: 0,
            stage_setting: {
              forward_enable: false,
              decline_enable: true,
              viewable_in_processing: true,
              viewable_in_completed: true,
              reviewed_skip_confirm: true,
            },
          },
        ],
        assigneesWarnings: {},
      },
    ]);
  });

  it("should rebuild stages and field groups, unlocking them when the assigne isMe, when isAdd is false", async () => {
    const data = {
      isAdd: false,
      assignes: [
        {
          uid: "u1",
          email: "alice@test.com",
          name: "Alice",
          action: "sign",
          isMe: true,
        },
      ],
    };

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      {
        getState: () => ({
          create: {
            stages: [
              {
                id: "obj-1",
                assigne: { uid: "u1" },
                field_group_object_id: "g1",
                options: {},
              },
            ],
            fieldGroups: [{ field_group_object_id: "g1", options: {} }],
            isTemplate: false,
            assignes: [{ uid: "u1", email: "alice@test.com" }],
          },
        }),
      },
    );

    const expectedAssigne = {
      uid: "u1",
      email: "alice@test.com",
      name: "Alice",
      action: "sign",
      isMe: true,
      key: 0,
      stage_setting: {
        forward_enable: true,
        decline_enable: false,
        viewable_in_processing: true,
        viewable_in_completed: true,
        reviewed_skip_confirm: true,
      },
    };

    expect(dispatched).toEqual([
      {
        type: SET_ASSIGNES_SUCC,
        assignes: [expectedAssigne],
        assigneesWarnings: {},
      },
      {
        type: SET_STAGES,
        stages: [
          {
            id: "obj-1",
            assigne: expectedAssigne,
            field_group_object_id: "g1",
            options: { read_only: false },
          },
        ],
      },
      {
        type: SET_FIELD_GROUPS,
        payload: [
          { field_group_object_id: "g1", options: { read_only: false } },
        ],
      },
    ]);
  });
});
