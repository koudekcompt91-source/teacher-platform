import "server-only";

import bcrypt from "bcryptjs";

// bcryptjs is a pure-JS implementation of the bcrypt algorithm. It avoids the
// native build toolchain that the `bcrypt` package needs (painful on Windows)
// while producing the same `$2*$` hashes.
const SALT_ROUNDS = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
