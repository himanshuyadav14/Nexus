import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env.config";

interface TokenPayload {
  userId: string;
  email: string;
}

/**
 * Sign JWT Access Token
 */
export const generateToken = (payload: TokenPayload): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };

  // Convert payload object to plain object for jwt.sign compatibility
  return jwt.sign({ ...payload }, env.JWT_SECRET, options);
};

/**
 * Verify JWT Access Token
 */
export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
};
