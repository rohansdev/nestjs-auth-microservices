import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';
import { db } from 'src/db';
import { users } from 'src/db/schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthenticatedUser } from 'src/common/types';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async register(registerDto: RegisterDto) {
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.email, registerDto.email));

    if (existing) {
      throw new ConflictException('Email already in use.');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const [user] = await db
      .insert(users)
      .values({ email: registerDto.email, password: hashedPassword })
      .returning();

    return {
      user: this.sanitize(user),
      token: this.generateToken(user),
    };
  }

  async login(loginDto: LoginDto) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, loginDto.email));

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatched = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!passwordMatched) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      user: this.sanitize(user),
      token: this.generateToken(user),
    };
  }

  async validateToken(token: string) {
    try {
      const payload = await this.jwtService.verifyAsync<AuthenticatedUser>(
        token,
        {
          secret: process.env.JWT_SECRET!,
        },
      );

      return {
        valid: true,
        userId: payload.sub,
        email: payload.email,
        error: '',
      };
    } catch {
      return {
        valid: false,
        userId: null,
        email: null,
        error: 'Invalid or expired token.',
      };
    }
  }

  private sanitize(user: typeof users.$inferSelect) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safe } = user;
    return safe;
  }

  private generateToken(user: typeof users.$inferSelect) {
    return this.jwtService.sign({
      sub: user.id,
      email: user.email,
    });
  }
}
