import type { Credentials, Customer } from "@/lib/types";
import { api, internalApi } from "./client";

export const AUTH_SERVICE = '/api/auth';
export const CATALOG_SERVICE = '/api/catalog';
export const ORDER_SERVICE_PREFIX = '/api/order';

export const login = (credentials: Credentials) =>
    api.post(`${AUTH_SERVICE}/auth/login`, credentials);

export const self = () => api.get(`${AUTH_SERVICE}/auth/self`);
export const logout = () => api.post(`${AUTH_SERVICE}/auth/logout`);

export const getCustomer = () =>
    internalApi.get<Customer>(`${ORDER_SERVICE_PREFIX}/customer`);

export const addAddress = (customerId: string, address: string) =>
    internalApi.patch<Customer>(`${ORDER_SERVICE_PREFIX}/customer`, {
        customerId,
        address,
    });

export const updateAddress = (customerId: string, addressId: string, address: string) =>
    internalApi.patch<Customer>(`${ORDER_SERVICE_PREFIX}/customer`, {
        customerId,
        addressId,
        address,
    });

export const deleteAddress = (customerId: string, addressId: string) =>
    internalApi.delete<Customer>(`${ORDER_SERVICE_PREFIX}/customer`, {
        data: { customerId, addressId },
    });
