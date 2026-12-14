import admin from "../../../redux/reducers/admin";
import {
  GET_ORGANIZATION,
  GET_ORGANIZATION_SUC,
  GET_ORGANIZATION_FAL,
  GET_ORGANIZATION_LIST_SUC,
  GET_TASKS_ADMIN,
  GET_TASKS_ADMIN_SUC,
  GET_TASKS_ADMIN_FAL,
  POST_GROUP,
  POST_GROUP_SUC,
  POST_GROUP_FAL,
  SET_DATE_CONDITIONS,
  SET_FOCUS_MEMBERS,
  SET_FOCUS_GROUP,
  SET_PAGE_CURRENT,
  PUT_ORGANIZATION,
  PUT_ORGANIZATION_SUC,
  PUT_ORGANIZATION_FAL,
  PUT_PERMISSIONS,
  PUT_PERMISSIONS_SUC,
  PUT_PERMISSIONS_FAL,
  GET_GROUP_MEMBER,
  GET_GROUP_MEMBER_SUC,
  GET_GROUP_MEMBER_FAL,
  GET_PERMISSIONS,
  GET_PERMISSIONS_SUC,
  GET_PERMISSIONS_FAL,
  GET_REPORTING_SUC,
  GET_REPORTING_MEMBER_SUC,
  GET_GROUP_PERMISSION,
  GET_GROUP_PERMISSION_SUC,
  GET_GROUP_PERMISSION_FAL,
  GET_DECLINE_REASONS,
  GET_DECLINE_REASONS_SUC,
  GET_DECLINE_REASONS_FAL,
  POST_GROUP_MEMBER,
  POST_GROUP_MEMBER_SUC,
  POST_GROUP_MEMBER_FAL,
  DEL_GROUP_MEMBER,
  DEL_GROUP_MEMBER_SUC,
  DEL_GROUP_MEMBER_FAL,
  GET_SYSTEM_CA_LIST,
  GET_SYSTEM_CA_LIST_SUC,
  GET_SYSTEM_CA_LIST_FAL,
  CREATE_SYSTEM_CA,
  CREATE_SYSTEM_CA_SUC,
  CREATE_SYSTEM_CA_FAL,
  GET_SYSTEM_CA_DETAIL,
  GET_SYSTEM_CA_DETAIL_SUC,
  GET_SYSTEM_CA_DETAIL_FAL,
  UPDATE_SYSTEM_CA,
  UPDATE_SYSTEM_CA_SUC,
  UPDATE_SYSTEM_CA_FAL,
  DELETE_SYSTEM_CA,
  DELETE_SYSTEM_CA_SUC,
  DELETE_SYSTEM_CA_FAL,
  UPDATE_SYSTEM_CA_MEMBERS,
  UPDATE_SYSTEM_CA_MEMBERS_SUC,
  UPDATE_SYSTEM_CA_MEMBERS_FAL,
  GET_ROLES_LIST_SUC,
  SET_ROLES_LIST,
} from "../../../constants/adminTypes";

describe("admin reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = admin(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.pageCurrent).toBe(1);
  });

  it.each([
    [GET_TASKS_ADMIN],
    [PUT_ORGANIZATION],
    [GET_GROUP_MEMBER],
    [GET_PERMISSIONS],
    [PUT_PERMISSIONS],
    [POST_GROUP],
    [GET_GROUP_PERMISSION],
    [GET_DECLINE_REASONS],
    [POST_GROUP_MEMBER],
    [DEL_GROUP_MEMBER],
    [GET_SYSTEM_CA_LIST],
    [CREATE_SYSTEM_CA],
    [GET_SYSTEM_CA_DETAIL],
    [UPDATE_SYSTEM_CA],
    [DELETE_SYSTEM_CA],
    [UPDATE_SYSTEM_CA_MEMBERS],
  ])("should set isLoading true on %s", (type) => {
    expect(admin(undefined, { type }).isLoading).toBe(true);
  });

  it("should set isLoading true on GET_ORGANIZATION", () => {
    expect(admin(undefined, { type: GET_ORGANIZATION }).isLoading).toBe(true);
  });

  it.each([
    [GET_ORGANIZATION_FAL],
    [GET_TASKS_ADMIN_FAL],
    [PUT_ORGANIZATION_SUC],
    [PUT_ORGANIZATION_FAL],
    [PUT_PERMISSIONS_SUC],
    [PUT_PERMISSIONS_FAL],
    [GET_GROUP_MEMBER_FAL],
    [GET_PERMISSIONS_FAL],
    [POST_GROUP_SUC],
    [POST_GROUP_FAL],
    [GET_GROUP_PERMISSION_FAL],
    [GET_DECLINE_REASONS_FAL],
    [POST_GROUP_MEMBER_SUC],
    [POST_GROUP_MEMBER_FAL],
    [DEL_GROUP_MEMBER_SUC],
    [DEL_GROUP_MEMBER_FAL],
    [GET_SYSTEM_CA_LIST_FAL],
    [CREATE_SYSTEM_CA_SUC],
    [CREATE_SYSTEM_CA_FAL],
    [GET_SYSTEM_CA_DETAIL_FAL],
    [UPDATE_SYSTEM_CA_SUC],
    [UPDATE_SYSTEM_CA_FAL],
    [DELETE_SYSTEM_CA_SUC],
    [DELETE_SYSTEM_CA_FAL],
    [UPDATE_SYSTEM_CA_MEMBERS_SUC],
    [UPDATE_SYSTEM_CA_MEMBERS_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(admin(undefined, { type }).isLoading).toBe(false);
  });

  it("should set role and organization on GET_ORGANIZATION_SUC", () => {
    const state = admin(undefined, {
      type: GET_ORGANIZATION_SUC,
      payload: { role: "admin", organization: { id: "o1" } },
    });
    expect(state.isLoading).toBe(false);
    expect(state.role).toBe("admin");
    expect(state.organization).toEqual({ id: "o1" });
  });

  it("should set organization list fields on GET_ORGANIZATION_LIST_SUC", () => {
    const state = admin(undefined, {
      type: GET_ORGANIZATION_LIST_SUC,
      payload: {
        organizationList: ["org1"],
        currentOrganizationListPage: 2,
        totalOrganizationListPages: 3,
        totalOrganizationListCount: 30,
      },
    });
    expect(state.organizationList).toEqual(["org1"]);
    expect(state.currentOrganizationListPage).toBe(2);
    expect(state.totalOrganizationListPages).toBe(3);
    expect(state.totalOrganizationListCount).toBe(30);
  });

  it("should set task admin fields on GET_TASKS_ADMIN_SUC", () => {
    const state = admin(undefined, {
      type: GET_TASKS_ADMIN_SUC,
      payload: { summary: { a: 1 }, tasks: ["t1"], pageTotal: 5 },
    });
    expect(state.isLoading).toBe(false);
    expect(state.tasksSummaryAdmin).toEqual({ a: 1 });
    expect(state.tasksAdmin).toEqual(["t1"]);
    expect(state.pageTotal).toBe(5);
  });

  it("should set dateConditions on SET_DATE_CONDITIONS", () => {
    expect(
      admin(undefined, { type: SET_DATE_CONDITIONS, payload: { a: 1 } })
        .dateConditions,
    ).toEqual({ a: 1 });
  });

  it("should set focusMembers on SET_FOCUS_MEMBERS", () => {
    expect(
      admin(undefined, { type: SET_FOCUS_MEMBERS, payload: ["m1"] })
        .focusMembers,
    ).toEqual(["m1"]);
  });

  it("should set focusGroup and reset pageCurrent on SET_FOCUS_GROUP", () => {
    const dirty = admin(undefined, {
      type: SET_PAGE_CURRENT,
      payload: 5,
    });
    const state = admin(dirty, {
      type: SET_FOCUS_GROUP,
      payload: "g1",
    });
    expect(state.focusGroup).toBe("g1");
    expect(state.pageCurrent).toBe(1);
  });

  it("should set pageCurrent on SET_PAGE_CURRENT", () => {
    expect(
      admin(undefined, { type: SET_PAGE_CURRENT, payload: 3 }).pageCurrent,
    ).toBe(3);
  });

  it("should set groupMember on GET_GROUP_MEMBER_SUC", () => {
    const state = admin(undefined, {
      type: GET_GROUP_MEMBER_SUC,
      payload: { id: "gm1" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.groupMember).toEqual({ id: "gm1" });
  });

  it("should set permissions on GET_PERMISSIONS_SUC", () => {
    const state = admin(undefined, {
      type: GET_PERMISSIONS_SUC,
      payload: { p: 1 },
    });
    expect(state.permissions).toEqual({ p: 1 });
  });

  it("should set reporting on GET_REPORTING_SUC", () => {
    const state = admin(undefined, {
      type: GET_REPORTING_SUC,
      payload: { r: 1 },
    });
    expect(state.isLoading).toBe(false);
    expect(state.reporting).toEqual({ r: 1 });
  });

  it("should set reportingMember on GET_REPORTING_MEMBER_SUC", () => {
    const state = admin(undefined, {
      type: GET_REPORTING_MEMBER_SUC,
      payload: { rm: 1 },
    });
    expect(state.reportingMember).toEqual({ rm: 1 });
  });

  it("should set groupPermission on GET_GROUP_PERMISSION_SUC", () => {
    const state = admin(undefined, {
      type: GET_GROUP_PERMISSION_SUC,
      payload: { gp: 1 },
    });
    expect(state.groupPermission).toEqual({ gp: 1 });
  });

  it("should set declineReasons on GET_DECLINE_REASONS_SUC", () => {
    const state = admin(undefined, {
      type: GET_DECLINE_REASONS_SUC,
      payload: ["reason1"],
    });
    expect(state.isLoading).toBe(false);
    expect(state.declineReasons).toEqual(["reason1"]);
  });

  it.each([[SET_ROLES_LIST], [GET_ROLES_LIST_SUC]])(
    "should set roleList on %s",
    (type) => {
      const state = admin(undefined, {
        type,
        payload: { roles: ["r1"] },
      });
      expect(state.roleList).toEqual(["r1"]);
    },
  );

  it("should set systemCAList on GET_SYSTEM_CA_LIST_SUC", () => {
    const state = admin(undefined, {
      type: GET_SYSTEM_CA_LIST_SUC,
      payload: ["ca1"],
    });
    expect(state.isLoading).toBe(false);
    expect(state.systemCAList).toEqual(["ca1"]);
  });

  it("should set systemCADetail on GET_SYSTEM_CA_DETAIL_SUC", () => {
    const state = admin(undefined, {
      type: GET_SYSTEM_CA_DETAIL_SUC,
      payload: { id: "ca1" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.systemCADetail).toEqual({ id: "ca1" });
  });

  it("should not mutate the previous state object", () => {
    const prev = admin(undefined, { type: "@@INIT" });
    admin(prev, { type: SET_PAGE_CURRENT, payload: 9 });
    expect(prev.pageCurrent).toBe(1);
  });
});
