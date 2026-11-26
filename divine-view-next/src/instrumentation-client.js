import { initBotId } from "botid/client/core";

initBotId({
  protect: [{ path: "/api/enquiries", method: "POST", checkLevel: "basic" }],
});
