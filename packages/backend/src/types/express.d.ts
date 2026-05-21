import { AuthenticatedUser } from './index';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      csrfToken?: string;
    }
  }
}

export {};
