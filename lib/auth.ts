import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins";
import { passkey } from "@better-auth/passkey";

import { prisma } from "./prisma";
import { ac, ADMIN, SUPPORT, TECHNICIAN, CUSTOMER } from "./auth/permissions";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },

  plugins: [
    admin({
      ac,
      roles: {
        ADMIN,
        SUPPORT,
        TECHNICIAN,
        CUSTOMER,
      },
      defaultRole: "CUSTOMER",
    }),

    passkey(),
  ],
});
