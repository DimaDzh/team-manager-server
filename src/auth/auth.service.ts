import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { promisify } from 'node:util';
import { scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { UsersService } from '../users/users.service';
import { User } from '@prisma/client';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const scrypt = promisify(_scrypt);

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  bruteForceGuard = new Set<string>();

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await this.verifyPassword(password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    if (!this.bruteForceCheck(email)) {
      this.bruteForceAttempt(email);
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  async login(loginDto: LoginDto) {
    this.logger.log(`Login attempt for email: ${loginDto.email}`);

    const user = await this.validateUser(loginDto.email, loginDto.password);
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    this.logger.log(`Successful login for user: ${user.email}`);

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const user = await this.usersService.createUser({
      email: registerDto.email,
      password: registerDto.password,
      fullName: registerDto.fullName,
      role: registerDto.role,
    });

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  async verifyToken(token: string) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const payload = this.jwtService.verify(token);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const user = await this.usersService.findById(payload['sub'] as string);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }
      return user;
    } catch (err) {
      this.logger.warn(`Token verification failed: ${err}`);
      throw new UnauthorizedException('Invalid token');
    }
  }

  // ---- password helpers (scrypt) ----
  private async verifyPassword(
    password: string,
    stored: string,
  ): Promise<boolean> {
    // Формат: "scrypt:<saltHex>:<hashHex>"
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
   * Brute-force attempt guard. Just for fun :)
   * @param email
   * @private
   */
  private bruteForceAttempt(email: string): void {
    this.bruteForceGuard.add(email);
  }

  private bruteForceCheck(email: string): boolean {
    if (this.bruteForceGuard.has(email)) {
      this.bruteForceGuard.delete(email);
      return true;
    }

    return false;
  }
}
