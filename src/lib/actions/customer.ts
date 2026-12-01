'use server';

import { cookies } from 'next/headers';

import type { Customer } from '@/lib/types';

export async function saveCustomerAddress(
    customerId: string,
    address: string,
): Promise<{ customer?: Customer; error?: string }> {
    const text = address.trim();
    if (!customerId || !text) {
        return { error: 'Enter an address before saving.' };
    }

    const accessToken = (await cookies()).get('accessToken')?.value;
    const backendUrl = process.env.BACKEND_URL;
    if (!accessToken || !backendUrl) {
        return { error: 'Your session has expired. Please sign in again.' };
    }

    try {
        const response = await fetch(
            `${backendUrl}/api/order/customers/addresses/${encodeURIComponent(customerId)}`,
            {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ addresses: text }),
                cache: 'no-store',
            },
        );

        if (!response.ok) {
            console.error('Order service address save failed:', response.status);
            return { error: 'Could not save the address. Please try again.' };
        }

        const customer: unknown = await response.json();
        if (
            typeof customer !== 'object' ||
            customer === null ||
            !('addresses' in customer) ||
            !Array.isArray(customer.addresses)
        ) {
            return { error: 'The customer profile could not be updated.' };
        }

        return { customer: customer as Customer };
    } catch (error) {
        console.error('Could not save the address through the order service:', error);
        return { error: 'Could not reach the order service. Please try again.' };
    }
}
