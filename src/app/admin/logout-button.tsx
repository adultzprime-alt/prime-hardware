'use client';

import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();
  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  };
  return (
    <button onClick={logout} className="rounded-xl border px-4 py-2 text-sm font-black text-red-600 hover:bg-red-50">
      Sign out
    </button>
  );
}
