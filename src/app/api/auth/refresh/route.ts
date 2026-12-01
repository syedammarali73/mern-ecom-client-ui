import { cookies } from "next/headers";

export async function POST() {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('accessToken')?.value;
    const refreshToken = cookieStore.get('refreshToken')?.value;

    if (!refreshToken) {
        return Response.json({ success: false, message: 'No refresh token' }, { status: 401 });
    }

    let response: Response;

    try {
        response = await fetch(`${process.env.BACKEND_URL}/api/auth/auth/refresh`, {
            method: 'POST',
            headers: {
                ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
                Cookie: `refreshToken=${refreshToken}`,
            },
            cache: 'no-store',
        })
    } catch (err) {
        console.error('Refresh gateway unreachable', err);
        return Response.json({ success: false }, { status: 502 });
    }

    if (!response.ok) {
        console.log('Refresh failed', response.status);
        // Real error status so the client's `res.ok` check works.
        return Response.json({ success: false }, { status: response.status });
    }

    const setCookies = response.headers.getSetCookie();

    const accessTokenCookie = setCookies.find((c) => c.startsWith('accessToken='));
    const refreshTokenCookie = setCookies.find((c) => c.startsWith('refreshToken='));


    if (!accessTokenCookie || !refreshTokenCookie) {
        return Response.json(
            { success: false, message: 'Tokens not found in gateway response' },
            { status: 502 },
        );
    }

    const parse = (c: string) => c.split(';')[0].split('=').slice(1).join('=');

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict' as const,
        path: '/',
    };

    cookieStore.set('accessToken', parse(accessTokenCookie), options);
    cookieStore.set('refreshToken', parse(refreshTokenCookie), options);

    return Response.json({ success: true })
}