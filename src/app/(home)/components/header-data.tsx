import Header from "@/components/ui/custom/header";
import { getSession } from "@/lib/session";

export default async function HeaderData() {
    const [tenantsResponse, session] = await Promise.all([
        fetch(`${process.env.BACKEND_URL}/api/auth/tenants?perPage=100`, {
            cache: 'no-store',
        }),
        getSession(),
    ]);

    if (!tenantsResponse.ok) {
        throw new Error('Unable to load tenants');
    }

    const result = await tenantsResponse.json();


    return <Header tenants={result.data} isLoggedIn={session !== null} />;
}
