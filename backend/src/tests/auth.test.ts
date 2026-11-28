import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  generateTokenHash,
} from '../utils/auth';

describe('Auth Utilities', () => {
  it('hashes and securely verifies passwords using bcrypt', async () => {
    const rawPassword = 'SecurePassword123!';
    const hash = await hashPassword(rawPassword);

    expect(hash).not.toBe(rawPassword);
    const isMatch = await comparePassword(rawPassword, hash);
    expect(isMatch).toBe(true);

    const isWrongMatch = await comparePassword('WrongPassword!', hash);
    expect(isWrongMatch).toBe(false);
  });

  it('generates and verifies JWT access token', () => {
    const payload = {
      adminId: '64b8a1c9f000000000000001',
      email: 'admin@niyojan.com',
      role: 'admin' as const,
    };

    const token = generateAccessToken(payload);
    expect(typeof token).toBe('string');

    const decoded = verifyAccessToken(token);
    expect(decoded.adminId).toBe(payload.adminId);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe('admin');
  });

  it('generates random refresh tokens and sha256 hashes', () => {
    const token = generateRefreshToken();
    expect(token.length).toBeGreaterThan(32);

    const hash = generateTokenHash(token);
    expect(hash.length).toBe(64); // SHA-256 is 64 hex characters

    // Consistent hashing
    const hash2 = generateTokenHash(token);
    expect(hash).toBe(hash2);
  });
});
