import openExternalLink from "../../helpers/openExternalLink";

describe("openExternalLink", () => {
  let openSpy;

  beforeEach(() => {
    openSpy = jest.spyOn(window, "open").mockImplementation(() => null);
  });

  afterEach(() => {
    openSpy.mockRestore();
  });

  it.each(["https://example.com/a?b=1", "http://example.com/"])(
    "should open %s in a new tab without opener",
    (link) => {
      openExternalLink(link);

      expect(openSpy).toHaveBeenCalledWith(
        link,
        "_blank",
        "noopener,noreferrer",
      );
    },
  );

  it.each([
    "javascript:alert(document.domain)//http://a",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "http://[",
    "/tasks",
    "foo.com",
  ])("should not open unsafe or invalid link %s", (link) => {
    openExternalLink(link);

    expect(openSpy).not.toHaveBeenCalled();
  });

  it.each([undefined, null, "", "   "])(
    "should not open empty link %p",
    (link) => {
      openExternalLink(link);

      expect(openSpy).not.toHaveBeenCalled();
    },
  );
});
