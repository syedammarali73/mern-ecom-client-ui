import 'server-only';

import { cookies } from 'next/headers';

import type { Customer } from '@/lib/types';

export async function getOrderCustomer(): Promise<Customer | null> {
    const accessToken = (await cookies()).get('accessToken')?.value;
    const backendUrl = process.env.BACKEND_URL;

    if (!accessToken || !backendUrl) {
        return null;
    }

    try {
        const response = await fetch(`${backendUrl}/api/order/customers`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
            cache: 'no-store',
        });

        if (!response.ok) {
            console.error('Order service customer request failed:', response.status);
            return null;
        }

        const customer: unknown = await response.json();
        if (
            typeof customer !== 'object' ||
            customer === null ||
            !('addresses' in customer) ||
            !Array.isArray(customer.addresses)
        ) {
            console.error('Order service returned an invalid customer response.');
            return null;
        }

        return customer as Customer;
    } catch (error) {
        console.error('Could not reach the order service:', error);
        return null;
    }
}
