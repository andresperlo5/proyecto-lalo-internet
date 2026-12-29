import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";
import { passkeyClient } from "@better-auth/passkey/client";

import { ac, ADMIN, SUPPORT, TECHNICIAN, CUSTOMER } from "./auth/permissions";

export const authClient = createAuthClient({
  plugins: [
    adminClient({
      ac,
      roles: {
        ADMIN,
        SUPPORT,
        TECHNICIAN,
        CUSTOMER,
      },
    }),

    passkeyClient(),
  ],
});
