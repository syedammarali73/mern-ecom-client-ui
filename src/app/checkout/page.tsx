import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import { getOrderCustomer } from '@/lib/order-service';
import CustomerForm from './components/customerForm';

type CheckoutSearchParams = Record<string, string | string[] | undefined>;

export default async function Checkout({
    searchParams,
}: {
    searchParams: Promise<CheckoutSearchParams>;
}) {
    const [params, session, customer] = await Promise.all([
        searchParams,
        getSession(),
        getOrderCustomer(),
    ]);

    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (Array.isArray(value)) {
            value.forEach((item) => query.append(key, item));
        } else if (value !== undefined) {
            query.append(key, value);
        }
    }

    if (!session) {
        const returnTo = `/checkout${query.size ? `?${query.toString()}` : ''}`;
        query.set('return-to', returnTo);
        redirect(`/login?${query.toString()}`);
    }

    return <CustomerForm customer={customer} user={session.user} />;
}
