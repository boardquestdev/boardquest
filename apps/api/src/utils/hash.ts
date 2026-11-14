import argon2 from "argon2";
import bcrypt from "bcryptjs";

export const hashedPassword = async (password: string) => {
  return await argon2.hash(password);
};

export const hashBcrypt = async (password: string) => {
  return await bcrypt.hash(password, 10);
};

export const verifyPassword = async (hash: string, plain: string): Promise<boolean> => {
  try {
    if (!hash || !plain) return false;
    if (hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$")) {
      return await bcrypt.compare(plain, hash);
    }
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
};

export const verifyBcrypt = async (hash: string, plain: string): Promise<boolean> => {
  try {
    if (!hash || !plain) return false;
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
};
