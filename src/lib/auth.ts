import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";

export const auth = betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    user: {
        additionalFields: {
            role: {
                type: "string",
                input: false,
                defaultValue: "player",
            }
        }
    },
    emailAndPassword: {
        enabled: true,
    },
    trustedOrigins: [
        process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    ],
    rateLimit: {
        enabled: true,
        customRules: {
            "/sign-in/email": { window: 60, max: 5 },
            "/sign-up/email": { window: 60, max: 3 },
        },
    },
});
