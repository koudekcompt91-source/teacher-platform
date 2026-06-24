// Constant shared between server-only session helpers and proxy.ts.
// Kept in its own module so proxy.ts doesn't pull in `next/headers`/`server-only`.
export const SESSION_COOKIE_NAME = "session";
