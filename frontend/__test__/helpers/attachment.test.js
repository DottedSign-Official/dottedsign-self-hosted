import { transformAttachmentId } from "../../helpers/attachment";

describe("transformAttachmentId", () => {
  it("should strip the _marked suffix from the attachment id", () => {
    expect(transformAttachmentId("file-123_marked")).toBe("file-123");
  });

  it("should leave the id unchanged when it has no _marked suffix", () => {
    expect(transformAttachmentId("file-123")).toBe("file-123");
  });

  it("should only remove the first occurrence of _marked", () => {
    expect(transformAttachmentId("file_marked_marked")).toBe("file_marked");
  });
});
