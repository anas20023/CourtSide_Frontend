import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { prisma } from '@/lib/prisma';
import { jwt } from 'better-auth/plugins';
import nodemailer from 'nodemailer';
import { emailLogo, renderCourtSideEmail } from '@/lib/email-template';
import { admin } from 'better-auth/plugins';
const mailer =
  process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASSWORD &&
    process.env.MAIL_FROM
    ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT ?? 587) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    })
    : null;

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        input: false,
        defaultValue: 'player',
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      if (mailer && process.env.MAIL_FROM)
        await mailer.sendMail({
          from: process.env.MAIL_FROM,
          to: user.email,
          subject: 'Reset your CourtSide password',
          text: `Reset your password: ${url}`,
          attachments: [emailLogo],
          html: renderCourtSideEmail({
            eyebrow: 'Account security',
            title: 'Reset your password.',
            greeting: `Hi ${user.name},`,
            message: 'Use the button below to choose a new password for your CourtSide account.',
            ctaLabel: 'Reset password',
            ctaUrl: url,
          }),
        });
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      if (mailer && process.env.MAIL_FROM)
        await mailer.sendMail({
          from: process.env.MAIL_FROM,
          to: user.email,
          subject: 'Verify your CourtSide email',
          text: `Verify your email: ${url}`,
          attachments: [emailLogo],
          html: renderCourtSideEmail({
            eyebrow: 'Welcome to CourtSide',
            title: 'Verify your email.',
            greeting: `Hi ${user.name},`,
            message: 'Confirm your email address to finish setting up your CourtSide account.',
            ctaLabel: 'Verify email',
            ctaUrl: url,
          }),
        });
    },
  },
  trustedOrigins: [
    process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  ],
  rateLimit: {
    enabled: true,
    customRules: {
      '/api/auth/sign-in/email': { window: 60, max: 5 },
      '/api/auth/sign-up/email': { window: 60, max: 3 },
    },
  },
  plugins: [jwt(), admin(), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
