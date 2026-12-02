'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Coins,
    CreditCard,
    MapPin,
    ShoppingBag
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { getCustomer } from '@/http/api';
import type { Customer } from '@/lib/types';
import AddAddress from './addAddress';
import DeleteAddress from './deleteAddress';

function CustomerForm({
    user,
}: {
    user: { firstName: string; lastName: string; email: string };
}) {
    const { data: customer, isPending: isCustomerLoading, isError: customerLoadFailed } = useQuery<Customer>({
        queryKey: ['customer'],
        queryFn: async () => (await getCustomer()).data,
        retry: 1,
    });
    const addresses = customer?.addresses ?? [];
    const defaultAddress = addresses.find((address) => address.isDefault)?.text
        ?? addresses[0]?.text
        ?? '';
    const [selectedAddress, setSelectedAddress] = useState('');
    const [paymentMode, setPaymentMode] = useState('card');
    const profile = customer ?? user;

    useEffect(() => {
        if (!selectedAddress && defaultAddress) {
            setSelectedAddress(defaultAddress);
        }
    }, [defaultAddress, selectedAddress]);

    return (
        <main className="container mx-auto mt-8 px-4 pb-16 md:mt-12">
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Checkout</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Enter your details and choose how you'd like to pay.
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-5">
                {/* Customer details */}
                <Card className="border-none shadow-sm lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Customer details</CardTitle>
                    </CardHeader>

                    <CardContent>
                        <div className="grid gap-6">
                            {/* Name */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="first-name">
                                        First Name
                                    </Label>
                                    <Input
                                        id="first-name"
                                        name="firstName"
                                        type="text"
                                        value={profile.firstName}
                                        disabled
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="last-name">
                                        Last Name
                                    </Label>
                                    <Input
                                        id="last-name"
                                        name="lastName"
                                        type="text"
                                        value={profile.lastName}
                                        disabled
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={profile.email}
                                    disabled
                                />
                            </div>

                            {/* Address */}
                            <div className="grid gap-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <Label>Delivery address</Label>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            Choose where you'd like your order
                                            delivered.
                                        </p>
                                    </div>

                                    <AddAddress
                                        customerId={customer?._id}
                                        onAddressAdded={setSelectedAddress}
                                    />
                                </div>

                                {customerLoadFailed && (
                                    <p role="status" className="text-sm text-muted-foreground">
                                        Saved customer details could not be loaded. Showing your account details instead.
                                    </p>
                                )}

                                {isCustomerLoading ? (
                                    <p role="status" className="text-sm text-muted-foreground">
                                        Loading saved addresses…
                                    </p>
                                ) : customer && addresses.length > 0 ? (
                                    <RadioGroup
                                        value={selectedAddress}
                                        onValueChange={setSelectedAddress}
                                        className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2"
                                    >
                                        {addresses.map((address, index) => {
                                            const addressId = `address-${address._id ?? index}`;
                                            const addressMongoId = address._id;

                                            return (
                                                <Card
                                                    key={address._id ?? `${address.text}-${index}`}
                                                    className="h-full w-full min-w-0 border-2 transition-colors hover:border-primary/50 has-[[data-checked]]:border-primary"
                                                >
                                                    <CardContent className="flex min-h-28 items-start gap-3 p-4">
                                                        <Label
                                                            htmlFor={addressId}
                                                            className="flex min-w-0 flex-1 cursor-pointer items-start gap-3"
                                                        >
                                                            <RadioGroupItem
                                                                value={address.text}
                                                                id={addressId}
                                                                className="mt-1"
                                                            />
                                                            <div className="min-w-0 flex-1 space-y-1">
                                                                <div className="flex items-center gap-2 font-medium">
                                                                    <MapPin className="size-4" />
                                                                    {address.isDefault ? 'Default address' : `Address ${index + 1}`}
                                                                </div>
                                                                <p className="break-words text-sm leading-6 text-muted-foreground">
                                                                    {address.text}
                                                                </p>
                                                            </div>
                                                        </Label>
                                                        {addressMongoId && (
                                                            <>
                                                                <AddAddress
                                                                    customerId={customer?._id}
                                                                    addressToEdit={address}
                                                                    onAddressUpdated={setSelectedAddress}
                                                                />
                                                                {customer?._id && (
                                                                    <DeleteAddress
                                                                        customerId={customer._id}
                                                                        addressId={addressMongoId}
                                                                        addressText={address.text}
                                                                        onDeleted={(updatedCustomer) => {
                                                                            if (selectedAddress !== address.text) return;
                                                                            setSelectedAddress(
                                                                                updatedCustomer.addresses.find((savedAddress) => savedAddress.isDefault)?.text
                                                                                ?? updatedCustomer.addresses[0]?.text
                                                                                ?? '',
                                                                            );
                                                                        }}
                                                                    />
                                                                )}
                                                            </>
                                                        )}
                                                    </CardContent>
                                                </Card>
                                            );
                                        })}
                                    </RadioGroup>
                                ) : customer ? (
                                    <p className="text-sm text-muted-foreground">
                                        No saved addresses yet.
                                    </p>
                                ) : null}
                            </div>

                            {/* Payment */}
                            <div className="grid gap-3">
                                <div>
                                    <Label>Payment method</Label>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Select your preferred payment method.
                                    </p>
                                </div>

                                <RadioGroup
                                    value={paymentMode}
                                    onValueChange={setPaymentMode}
                                    className="grid grid-cols-2 gap-4 w-fit"
                                >
                                    <Label
                                        htmlFor="payment-card"
                                        className="cursor-pointer"
                                    >
                                        <Card className="border-2 transition-colors hover:border-primary/50">
                                            <CardContent className="flex items-center justify-center gap-2 p-4">
                                                <RadioGroupItem
                                                    value="card"
                                                    id="payment-card"
                                                    className="peer sr-only"
                                                />

                                                <CreditCard className="size-5" />
                                                <span className="font-medium">
                                                    Card
                                                </span>
                                            </CardContent>
                                        </Card>
                                    </Label>

                                    <Label
                                        htmlFor="payment-cash"
                                        className="cursor-pointer"
                                    >
                                        <Card className="border-2 transition-colors hover:border-primary/50">
                                            <CardContent className="flex items-center justify-center gap-2 p-4">
                                                <RadioGroupItem
                                                    value="cash"
                                                    id="payment-cash"
                                                    className="peer sr-only"
                                                />

                                                <Coins className="size-5" />
                                                <span className="font-medium">
                                                    Cash
                                                </span>
                                            </CardContent>
                                        </Card>
                                    </Label>
                                </RadioGroup>
                            </div>

                            {/* Comment */}
                            <div className="grid gap-2">
                                <Label htmlFor="comment">
                                    Order instructions
                                </Label>
                                <Textarea
                                    id="comment"
                                    name="comment"
                                    placeholder="Any special instructions for your order?"
                                    className="min-h-24 resize-none"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Order summary */}
                <Card className="h-fit border-none shadow-sm lg:sticky lg:top-6 lg:col-span-2">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <ShoppingBag className="size-5" />
                            <CardTitle>Order summary</CardTitle>
                        </div>
                    </CardHeader>

                    <CardContent className="grid gap-5">
                        {/* Price breakdown */}
                        <div className="grid gap-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Subtotal
                                </span>
                                <span>₹8,130</span>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Taxes
                                </span>
                                <span>₹82</span>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Delivery charges
                                </span>
                                <span>₹100</span>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Discount
                                </span>
                                <span>₹0</span>
                            </div>
                        </div>

                        <div className="border-t" />

                        {/* Total */}
                        <div className="flex items-center justify-between">
                            <span className="text-base font-semibold">
                                Order total
                            </span>

                            <span className="text-xl font-bold">
                                ₹8,312
                            </span>
                        </div>

                        {/* Coupon */}
                        <div className="grid gap-2">
                            <Label htmlFor="coupon">Have a coupon?</Label>

                            <div className="flex gap-2">
                                <Input
                                    id="coupon"
                                    name="coupon"
                                    placeholder="Coupon code"
                                />

                                <Button
                                    type="button"
                                    variant="outline"
                                    className="shrink-0"
                                >
                                    Apply
                                </Button>
                            </div>
                        </div>

                        <Button
                            type="button"
                            size="lg"
                            className="w-full"
                        >
                            Place order
                        </Button>

                        <p className="text-center text-xs leading-5 text-muted-foreground">
                            By placing your order, you agree to our terms and
                            conditions.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}

export default CustomerForm;
