import jwt, { type JwtPayload, type Secret, type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';


export interface TokenPayload extends JwtPayload {
    userId: string;
    email: string;
}

export function generateToken(payload: TokenPayload, expTime: SignOptions['expiresIn']): string {
    return jwt.sign(payload, env.jwtSecret as Secret, { expiresIn: expTime });
}

export function verifyToken(token: string): TokenPayload {
    return jwt.verify(token, env.jwtSecret as Secret) as TokenPayload;
}

export function generateRefreshToken(payload: TokenPayload, expTime: SignOptions['expiresIn']): string {
    return jwt.sign(payload, env.jwtRefreshSecret as Secret, { expiresIn: expTime });
}

export function verifyRefreshToken(token: string): TokenPayload {
    return jwt.verify(token, env.jwtRefreshSecret as Secret) as TokenPayload;
}
