'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

interface ProfileData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
}

/**
 * Fetches the current user's profile data for form autofill.
 * Returns null if not authenticated or request fails.
 */
export function useProfileAutofill(): ProfileData | null {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);

  useEffect(() => {
    if (!session?.user?.email) return;

    fetch('/api/users/me')
      .then((res) => {
        if (!res.ok) throw new Error(`Profile fetch failed: ${res.status}`);
        return res.json() as Promise<ProfileData>;
      })
      .then((data) => setProfile(data))
      .catch((err) => {
        console.error('[useProfileAutofill] fetch error:', err);
      });
  }, [session?.user?.email]);

  return profile;
}
