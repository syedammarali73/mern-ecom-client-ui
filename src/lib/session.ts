import 'server-only';
import { cookies } from "next/headers";

interface User {
    id: number,
    firstName: string,
    lastName: string,
    email: string,
    role: 'admin' | 'customer' | 'manager',
    tenant: number | null
}

interface Session {
    user: User
}

export const getSession = async () => {
    return getSelf();
}

const getSelf = async (): Promise<Session | null> => {
    const accessToken = (await cookies()).get('accessToken')?.value;
    const backendUrl = process.env.BACKEND_URL;

    if (!accessToken || !backendUrl) {
        return null;
    }

    try {
        const response = await fetch(`${backendUrl}/api/auth/auth/self`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
            cache: 'no-store',
        });

        if (!response.ok) {
            return null;
        }

        return {
            user: await response.json() as User,
        };
    } catch {
        return null;
    }
}
