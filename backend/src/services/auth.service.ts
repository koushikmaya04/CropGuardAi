import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../config/env';
import { userRepository, UserRepository } from '../repositories/user.repository';
import { User } from '../db/schema';

export interface AuthPayload {
  userId: string;
  email: string;
  name?: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResult {
  user: UserResponse;
  token: string;
}

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long').max(255),
  email: z.string().email('Invalid email address').max(255),
  password: z.string().min(6, 'Password must be at least 6 characters long').max(100),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export class AuthService {
  constructor(private userRepo: UserRepository = userRepository) {}

  generateToken(userId: string, email: string): string {
    const payload: AuthPayload = { userId, email };
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn as any,
    });
  }

  verifyToken(token: string): AuthPayload {
    return jwt.verify(token, config.jwt.secret) as AuthPayload;
  }

  private sanitizeUser(user: User): UserResponse {
    const { passwordHash, ...rest } = user;
    return rest;
  }

  async register(input: RegisterInput): Promise<AuthResult> {
    const validated = registerSchema.parse(input);
    const normalizedEmail = validated.email.toLowerCase().trim();

    const exists = await this.userRepo.emailExists(normalizedEmail);
    if (exists) {
      const error: any = new Error('An account with this email already exists');
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);
    const user = await this.userRepo.createUser({
      name: validated.name.trim(),
      email: normalizedEmail,
      passwordHash,
      isActive: true,
    });

    const token = this.generateToken(user.id, user.email);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const validated = loginSchema.parse(input);
    const normalizedEmail = validated.email.toLowerCase().trim();

    const user = await this.userRepo.findByEmail(normalizedEmail);
    if (!user) {
      const error: any = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    if (!user.isActive) {
      const error: any = new Error('Your account has been deactivated');
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isMatch) {
      const error: any = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const token = this.generateToken(user.id, user.email);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async getProfile(userId: string): Promise<UserResponse> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      const error: any = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return this.sanitizeUser(user);
  }
}

export const authService = new AuthService();
