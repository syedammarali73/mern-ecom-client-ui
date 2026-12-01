import { redirect } from 'next/navigation';
import LoginForm from './LoginForm';
import { getSession } from '@/lib/session';

type LoginSearchParams = Record<string, string | string[] | undefined>;

function getSafeReturnTo(value: string | string[] | undefined) {
    const candidate = Array.isArray(value) ? value[0] : value;
    if (!candidate?.startsWith('/')) return '/';

    const baseUrl = 'http://localhost';
    const destination = new URL(candidate, baseUrl);
    if (destination.origin !== baseUrl) return '/';

    return `${destination.pathname}${destination.search}${destination.hash}`;
}

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<LoginSearchParams>;
}) {
    const [params, session] = await Promise.all([searchParams, getSession()]);
    const returnTo = getSafeReturnTo(params['return-to']);

    if (session) {
        redirect(returnTo);
    }

    return <LoginForm returnTo={returnTo} />;
}
