import axios from 'axios';
import { cookies } from 'next/headers';

import type { Customer } from '@/lib/types';

const backendApi = axios.create({
    baseURL: process.env.BACKEND_URL,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});
const CUSTOMER_ENDPOINT = '/api/order/customers';
const NO_STORE = { 'Cache-Control': 'no-store' };

function isCustomer(value: unknown): value is Customer {
    return (
        typeof value === 'object' &&
        value !== null &&
        'addresses' in value &&
        Array.isArray(value.addresses)
    );
}

async function getAccessToken() {
    return (await cookies()).get('accessToken')?.value;
}

function orderServiceError(error: unknown, message: string) {
    const status = axios.isAxiosError(error)
        ? error.response?.status ?? 502
        : 502;
    console.error(message, error instanceof Error ? error.message : 'Unexpected error');

    return Response.json({ message }, { status, headers: NO_STORE });
}

export async function GET() {
    const accessToken = await getAccessToken();
    if (!accessToken) {
        return Response.json({ message: 'Authentication required.' }, { status: 401, headers: NO_STORE });
    }

    try {
        const response = await backendApi.get<unknown>(CUSTOMER_ENDPOINT, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (!isCustomer(response.data)) {
            return Response.json(
                { message: 'The order service returned an invalid customer profile.' },
                { status: 502, headers: NO_STORE },
            );
        }

        return Response.json(response.data, { headers: NO_STORE });
    } catch (error) {
        return orderServiceError(error, 'Unable to load customer details from the order service.');
    }
}

export async function PATCH(request: Request) {
    const accessToken = await getAccessToken();
    if (!accessToken) {
        return Response.json({ message: 'Authentication required.' }, { status: 401, headers: NO_STORE });
    }

    let body: { customerId?: unknown; addressId?: unknown; address?: unknown };
    try {
        body = await request.json();
    } catch {
        return Response.json({ message: 'Invalid request body.' }, { status: 400, headers: NO_STORE });
    }

    if (
        typeof body.customerId !== 'string' ||
        typeof body.address !== 'string' ||
        !body.address.trim()
    ) {
        return Response.json({ message: 'Customer ID and address are required.' }, { status: 400, headers: NO_STORE });
    }

    try {
        const backendPath = typeof body.addressId === 'string' && body.addressId
            ? `${CUSTOMER_ENDPOINT}/${encodeURIComponent(body.customerId)}/addresses/${encodeURIComponent(body.addressId)}`
            : `${CUSTOMER_ENDPOINT}/addresses/${encodeURIComponent(body.customerId)}`;
        const backendBody = typeof body.addressId === 'string' && body.addressId
            ? { text: body.address.trim() }
            : { address: body.address.trim() };

        const response = await backendApi.patch<unknown>(
            backendPath,
            backendBody,
            { headers: { Authorization: `Bearer ${accessToken}` } },
        );

        if (!isCustomer(response.data)) {
            return Response.json(
                { message: 'The address could not be saved for this customer.' },
                { status: 404, headers: NO_STORE },
            );
        }

        return Response.json(response.data, { headers: NO_STORE });
    } catch (error) {
        return orderServiceError(error, 'Could not save the address through the order service.');
    }
}

export async function DELETE(request: Request) {
    const accessToken = await getAccessToken();
    if (!accessToken) {
        return Response.json({ message: 'Authentication required.' }, { status: 401, headers: NO_STORE });
    }

    let body: { customerId?: unknown; addressId?: unknown };
    try {
        body = await request.json();
    } catch {
        return Response.json({ message: 'Invalid request body.' }, { status: 400, headers: NO_STORE });
    }

    if (
        typeof body.customerId !== 'string' ||
        !body.customerId ||
        typeof body.addressId !== 'string' ||
        !body.addressId
    ) {
        return Response.json({ message: 'Customer ID and address ID are required.' }, { status: 400, headers: NO_STORE });
    }

    try {
        const response = await backendApi.delete<unknown>(
            `${CUSTOMER_ENDPOINT}/${encodeURIComponent(body.customerId)}/addresses/${encodeURIComponent(body.addressId)}`,
            { headers: { Authorization: `Bearer ${accessToken}` } },
        );

        if (!isCustomer(response.data)) {
            return Response.json(
                { message: 'The address could not be deleted for this customer.' },
                { status: 404, headers: NO_STORE },
            );
        }

        return Response.json(response.data, { headers: NO_STORE });
    } catch (error) {
        return orderServiceError(error, 'Could not delete the address through the order service.');
    }
}
