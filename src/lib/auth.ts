import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";
import { jwt } from "better-auth/plugins";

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
        process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    ],
    rateLimit: {
        enabled: true,
        customRules: {
            "/api/auth/sign-in/email": { window: 60, max: 5 },
            "/api/auth/sign-up/email": { window: 60, max: 3 },
        },
    },
    plugins: [jwt(),nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
