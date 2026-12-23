<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## CourtSide frontend rules

- Use the existing shadcn-style components from `src/components/ui` for every new interface control, panel, table, dialog, input, and status treatment. Extend that component set when a required primitive is missing; do not introduce one-off visual primitives in dashboard screens.
- Keep the dashboard responsive and role-specific. Admin navigation must expose User Management, Courts, Bookings, and Payments as sidebar destinations. Provider navigation must expose Provider Inventory, Bookings, and Payments. Player navigation must expose Bookings and Booking History.
- Provider Inventory is the place where a provider publishes and manages courts or turfs, images, slots, prices, and availability.
- Do not hide operational screens behind overview tabs. Use the sidebar for primary dashboard destinations and preserve a clear Overview destination.
- Keep authorization in the backend API and use Better Auth methods for frontend-only account administration. Never assume a client-side role check is sufficient.
