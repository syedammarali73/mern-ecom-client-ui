import { cookies } from "next/headers";
import { decodeJwt } from "jose";

export async function GET() {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('accessToken')?.value;
    const hasRefreshToken = Boolean(cookieStore.get('refreshToken')?.value);

    if (!accessToken) {
        return Response.json({ exp: null, hasRefreshToken }, {
            headers: { 'Cache-Control': 'no-store' },
        });
    }

    try {
        const { exp } = decodeJwt(accessToken);
        return Response.json({ exp: exp ?? null, hasRefreshToken }, {
            headers: { 'Cache-Control': 'no-store' },
        });
    } catch {
        return Response.json({ exp: null, hasRefreshToken }, {
            headers: { 'Cache-Control': 'no-store' },
        });
    }
}
