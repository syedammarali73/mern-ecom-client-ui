'use server';

import axios from 'axios';
import { cookies } from 'next/headers';
import { login as loginRequest } from '@/http/api';

export type LoginState = {
    type: 'idle' | 'error' | 'success';
    message: string;
};

export default async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
    const email = formData.get('email');
    const password = formData.get('password');
    const remember = formData.get('remember') === 'true';

    if (typeof email !== 'string' || typeof password !== 'string') {
        return { type: 'error', message: 'Email and password are required.' };
    }

    try {
        const response = await loginRequest({ email, password });
        const rawSetCookies = response.headers['set-cookie'] ?? [];
        const setCookies = Array.isArray(rawSetCookies) ? rawSetCookies : [rawSetCookies];
        const accessTokenCookie = setCookies.find((cookie) => cookie.startsWith('accessToken='));
        const refreshTokenCookie = setCookies.find((cookie) => cookie.startsWith('refreshToken='));

        if (!accessTokenCookie || !refreshTokenCookie) {
            return { type: 'error', message: 'Authentication cookies were not returned by the gateway.' };
        }

        const accessToken = accessTokenCookie.split(';')[0].split('=').slice(1).join('=');
        const refreshToken = refreshTokenCookie.split(';')[0].split('=').slice(1).join('=');
        const cookieStore = await cookies();
        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict' as const,
            path: '/',
            ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}),
        };

        cookieStore.set('accessToken', accessToken, options);
        cookieStore.set('refreshToken', refreshToken, options);

        return { type: 'success', message: 'Login successful.' };
    } catch (error) {
        if (axios.isAxiosError(error)) {
            const body = error.response?.data as {
                message?: unknown;
                errors?: Array<{ msg?: unknown }>;
            } | undefined;
            const message = body?.errors?.[0]?.msg ?? body?.message;

            return {
                type: 'error',
                message: typeof message === 'string'
                    ? message
                    : `Login failed${error.response?.status ? ` (${error.response.status})` : ''}. Check the gateway route and credentials.`,
            };
        }

        console.error(
            'Login request failed:',
            error instanceof Error ? error.message : 'Unexpected error',
        );
        return { type: 'error', message: 'Unable to reach the authentication service.' };
    }
}
