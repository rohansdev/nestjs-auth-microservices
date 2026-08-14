import { Request } from 'express';

export interface AuthenticatedUser {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

export interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}
