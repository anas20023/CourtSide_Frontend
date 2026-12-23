import { createAuthClient } from 'better-auth/react';
import type { auth } from './auth';
import { adminClient, inferAdditionalFields, jwtClient } from 'better-auth/client/plugins';
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient(), adminClient()],
});
