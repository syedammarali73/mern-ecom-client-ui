'use client';

import { useState, useTransition } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';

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
import { addAddress } from '@/http/api';
import type { Customer } from '@/lib/types';

export default function AddAddress({
    customerId,
    onAddressAdded,
}: {
    customerId?: string;
    onAddressAdded: (address: string) => void;
}) {
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [address, setAddress] = useState('');
    const [error, setError] = useState('');
    const [isSaving, startSaving] = useTransition();

    const handleSave = () => {
        const text = address.trim();
        if (!customerId || !text) return;

        setError('');
        startSaving(async () => {
            try {
                const { data: customer } = await addAddress(customerId, text);
                queryClient.setQueryData<Customer>(['customer'], customer);
                onAddressAdded(text);
                setAddress('');
                setIsOpen(false);
            } catch {
                setError('Could not save the address. Please try again.');
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger
                type="button"
                disabled={!customerId}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
                <span>Add address</span>
                <Plus className="mr-1.5 size-4" />
            </DialogTrigger>

            <DialogContent className="sm:max-w-106.25">
                <DialogHeader>
                    <DialogTitle>Add new address</DialogTitle>
                    <DialogDescription>
                        Save an address for your future orders.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-2 py-4">
                    <Label htmlFor="new-address">Address</Label>
                    <Textarea
                        id="new-address"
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
                        {isSaving ? 'Saving…' : 'Save address'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
