'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const REFRESH_BUFFER_MS = 5_000;
const MAX_TIMEOUT_MS = 2_147_483_647;

type TokenSchedule = {
    exp: number | null;
    hasRefreshToken: boolean;
};

function Refresher({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        let timeoutId: ReturnType<typeof setTimeout> | null = null;
        let cancelled = false;

        const getTokenSchedule = async (): Promise<TokenSchedule | null> => {
            const response = await fetch('/api/auth/accessToken', { cache: 'no-store' });
            if (!response.ok) return null;
            return response.json() as Promise<TokenSchedule>;
        };

        const refreshAndReschedule = async () => {
            const response = await fetch('/api/auth/refresh', { method: 'POST' });
            if (!response.ok) {
                console.error('Access token refresh failed:', response.status);
                return;
            }
            router.refresh();
            await scheduleRefresh();
        };

        const scheduleRefresh = async () => {
            try {
                const schedule = await getTokenSchedule();
                if (!schedule || cancelled) return;

                if (schedule.exp === null) {
                    if (schedule.hasRefreshToken) {
                        await refreshAndReschedule();
                    }
                    return;
                }

                const refreshAt = schedule.exp * 1000 - REFRESH_BUFFER_MS;
                const delay = Math.max(0, refreshAt - Date.now());
                const timeoutDelay = Math.min(delay, MAX_TIMEOUT_MS);

                timeoutId = setTimeout(() => {
                    if (delay > MAX_TIMEOUT_MS) {
                        void scheduleRefresh();
                    } else {
                        void refreshAndReschedule();
                    }
                }, timeoutDelay);
            } catch (error) {
                console.error('Could not schedule access token refresh:', error);
            }
        };

        void scheduleRefresh();

        return () => {
            cancelled = true;
            if (timeoutId !== null) clearTimeout(timeoutId);
        };
    }, [pathname, router]);

    return <>{children}</>;
}

export default Refresher;
