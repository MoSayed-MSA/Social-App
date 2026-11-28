import { OAuth2Client, type TokenPayload } from 'google-auth-library';
import { AppError } from '../../pkg/error/error.js';
import { env } from '../config/env.js';

const client = new OAuth2Client({ clientId: env.google.webClientId });

export interface GoogleAccount extends TokenPayload {
    email: string;
}

export async function verifyGoogleAccount(idToken: string): Promise<GoogleAccount> {
    try {
        const ticket = await client.verifyIdToken({
            idToken,
            audience: env.google.webClientId
        });

        const payload = ticket.getPayload();
        if (!payload?.email) {
            throw new AppError('Google account has no email', 403);
        }

        return payload as GoogleAccount;
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError('invalid Google Token', 403);
    }
}
