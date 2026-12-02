'use client';

import { useState, useTransition } from 'react';

import { deleteAddress } from '@/http/api';
import type { Customer } from '@/lib/types';
import { useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

function DeleteAddress({
    customerId,
    addressId,
    addressText,
    onDeleted,
}: {
    customerId: string;
    addressId: string;
    addressText: string;
    onDeleted: (customer: Customer) => void;
}) {
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [isDeleting, startDeleting] = useTransition();
    const [error, setError] = useState('');

    const handleDelete = () => {
        setError('');
        startDeleting(async () => {
            try {
                const { data: customer } = await deleteAddress(customerId, addressId);
                queryClient.setQueryData<Customer>(['customer'], customer);
                onDeleted(customer);
                setIsOpen(false);
            } catch {
                setError('Could not delete the address. Please try again.');
            }
        });
    };

    return (
        <div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger
                    type="button"
                    aria-label="Delete address"
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                    <Trash2 className="size-4" />
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete saved address?</DialogTitle>
                        <DialogDescription>
                            This will remove “{addressText}” from your saved addresses.
                        </DialogDescription>
                    </DialogHeader>
                    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isDeleting}>
                            Cancel
                        </Button>
                        <Button type="button" variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                            {isDeleting ? 'Deleting…' : 'Delete address'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default DeleteAddress;
