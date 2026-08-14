import { Request } from 'express';

export interface GrpcAuthenticatedUser {
  valid: boolean;
  userId: number;
  email: string;
  error: string;
}

export interface RequestWithUser extends Request {
  user: GrpcAuthenticatedUser;
}
