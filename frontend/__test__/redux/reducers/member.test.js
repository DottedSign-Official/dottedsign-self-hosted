import member from "../../../redux/reducers/member";
import {
  GET_CONTACTS,
  GET_CONTACTS_SUC,
  GET_CONTACTS_FAL,
  DEL_CONTACT,
  DEL_CONTACT_SUC,
  DEL_CONTACT_FAL,
} from "../../../constants/memberTypes";

describe("member reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = member(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.contacts).toBeNull();
  });

  it.each([[GET_CONTACTS], [DEL_CONTACT]])(
    "should set isLoading true on %s",
    (type) => {
      expect(member(undefined, { type }).isLoading).toBe(true);
    },
  );

  it("should set contacts on GET_CONTACTS_SUC", () => {
    const state = member(undefined, {
      type: GET_CONTACTS_SUC,
      payload: { contacts: ["c1"] },
    });
    expect(state.isLoading).toBe(false);
    expect(state.contacts).toEqual(["c1"]);
  });

  it("should clear contacts to an empty array on GET_CONTACTS_FAL", () => {
    const state = member(undefined, { type: GET_CONTACTS_FAL });
    expect(state.isLoading).toBe(false);
    expect(state.contacts).toEqual([]);
  });

  it.each([[DEL_CONTACT_SUC], [DEL_CONTACT_FAL]])(
    "should set isLoading false on %s",
    (type) => {
      expect(member(undefined, { type }).isLoading).toBe(false);
    },
  );
});
