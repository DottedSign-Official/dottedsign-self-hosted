import { LICENSE_TYPE } from "../../../../constants/licenseTypes";

const data = {
  tasks: [
    {
      id: "Search-Document",
      key: "document",
      text: "search_tab_document",
    },
    {
      id: "Search-Signer",
      key: "recipient",
      text: "search_tab_recipient",
    },
    {
      id: "Search-Envelope",
      key: "envelope",
      text: "search_tab_envelope",
      licenseType: LICENSE_TYPE.ENVELOPE,
    },
  ],
  developer: [
    {
      id: "Search-Email",
      key: "email",
      text: "search_tab_email",
    },
    {
      id: "Search-TaskId",
      key: "taskId",
      text: "search_tab_task_id",
    },
  ],
};

export default data;
