import { Injectable } from '@nestjs/common';
import { promisify } from 'node:util';
import { scrypt as _scrypt, randomBytes, timingSafeEqual } from 'node:crypto';

const scrypt = promisify(_scrypt);

@Injectable()
export class PasswordService {
  /**
   * Hash password using scrypt (same as AuthService)
   */
  async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(32);
    const hash = (await scrypt(password, salt, 64)) as Buffer;
    return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
  }

  /**
   * Verify password using scrypt (same as AuthService)
   */
  async verifyPassword(password: string, stored: string): Promise<boolean> {
    const parts = (stored || '').split(':');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;

    const [, saltHex, hashHex] = parts;
    const derived = (await scrypt(
      password,
      Buffer.from(saltHex, 'hex'),
      64,
    )) as Buffer;
    const expected = Buffer.from(hashHex, 'hex');

    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  }

  /**
   * Generate a random password
   */
  generateTemporaryPassword(length: number = 8): string {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}
