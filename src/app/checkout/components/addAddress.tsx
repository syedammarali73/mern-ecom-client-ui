'use client';

import { useState, useTransition } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { addAddress, updateAddress } from '@/http/api';
import type { Customer, CustomerAddress } from '@/lib/types';

export default function AddAddress({
    customerId,
    onAddressAdded,
    addressToEdit,
    onAddressUpdated,
}: {
    customerId?: string;
    onAddressAdded?: (address: string) => void;
    addressToEdit?: CustomerAddress;
    onAddressUpdated?: (address: string) => void;
}) {
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [address, setAddress] = useState(addressToEdit?.text ?? '');
    const [error, setError] = useState('');
    const [isSaving, startSaving] = useTransition();
    const addressInputId = `saved-address-${addressToEdit?._id ?? 'new'}`;

    const handleOpenChange = (open: boolean) => {
        setIsOpen(open);
        if (open) setAddress(addressToEdit?.text ?? '');
        if (!open) setError('');
    };

    const handleSave = () => {
        const text = address.trim();
        if (!customerId || !text) return;

        setError('');
        startSaving(async () => {
            try {
                const { data: customer } = addressToEdit?._id
                    ? await updateAddress(customerId, addressToEdit._id, text)
                    : await addAddress(customerId, text);
                queryClient.setQueryData<Customer>(['customer'], customer);
                if (addressToEdit) onAddressUpdated?.(text);
                else onAddressAdded?.(text);
                setAddress(addressToEdit?.text ?? '');
                setIsOpen(false);
            } catch {
                setError('Could not save the address. Please try again.');
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger
                type="button"
                disabled={!customerId || (addressToEdit !== undefined && !addressToEdit._id)}
                className={addressToEdit
                    ? 'inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground'
                    : 'inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium text-primary underline-offset-4 hover:underline'}
                aria-label={addressToEdit ? 'Edit address' : undefined}
            >
                {addressToEdit ? (
                    <Pencil className="size-4" />
                ) : (
                    <>
                        <span>Add address</span>
                        <Plus className="mr-1.5 size-4" />
                    </>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-106.25">
                <DialogHeader>
                    <DialogTitle>{addressToEdit ? 'Edit address' : 'Add new address'}</DialogTitle>
                    <DialogDescription>
                        {addressToEdit ? 'Update this saved delivery address.' : 'Save an address for your future orders.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-2 py-4">
                    <Label htmlFor={addressInputId}>Address</Label>
                    <Textarea
                        id={addressInputId}
                        value={address}
                        onChange={(event) => setAddress(event.target.value)}
                        placeholder="Enter your complete delivery address..."
                        className="min-h-28"
                        disabled={isSaving}
                    />
                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        onClick={handleSave}
                        disabled={isSaving || !customerId || !address.trim()}
                    >
                        {isSaving ? 'Saving…' : addressToEdit ? 'Update address' : 'Save address'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
