import { useCallback, useEffect, useState } from 'react';
import type {
  AccountBootstrapPayload,
  FullAccountSettings,
  WalletTransaction,
} from '../types/account';

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Terjadi kendala menghubungi server.');
  }
  return data;
}

export function useAccountStore(activeHandle: string, activeName?: string) {
  const [data, setData] = useState<AccountBootstrapPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!activeHandle) return;
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ handle: activeHandle });
      if (activeName) qs.set('name', activeName);
      const payload = await apiJson<AccountBootstrapPayload>(`/api/account/bootstrap?${qs.toString()}`);
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data akun.');
    } finally {
      setLoading(false);
    }
  }, [activeHandle, activeName]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const updateProfile = useCallback(
    async (patch: Record<string, unknown>) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/profile', {
        method: 'PUT',
        body: JSON.stringify({ currentHandle: data?.handle || activeHandle, patch }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const updateSettings = useCallback(
    async (patch: Partial<FullAccountSettings>) => {
      // Optimistic update for snappy Redmi A5 feel
      setData((prev) => (prev ? { ...prev, settings: { ...prev.settings, ...patch } } : prev));
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/settings', {
        method: 'PUT',
        body: JSON.stringify({ handle: data?.handle || activeHandle, patch }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const clearCache = useCallback(async () => {
    const payload = await apiJson<AccountBootstrapPayload>('/api/account/cache/clear', {
      method: 'POST',
      body: JSON.stringify({ handle: data?.handle || activeHandle }),
    });
    setData(payload);
    return payload;
  }, [data?.handle, activeHandle]);

  const addHighlight = useCallback(
    async (label: string, description: string, color?: string) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/highlights', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, label, description, color }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const toggleCloseFriend = useCallback(
    async (targetHandle: string, targetName: string) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/close-friends', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, targetHandle, targetName }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const toggleBlocked = useCallback(
    async (targetHandle: string, targetName: string) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/blocked', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, targetHandle, targetName }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const markActivitiesRead = useCallback(
    async (id?: string) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/activities/read', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, id }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const deleteActivity = useCallback(
    async (id: string) => {
      const qs = encodeURIComponent(data?.handle || activeHandle);
      const payload = await apiJson<AccountBootstrapPayload>(`/api/account/activities/${encodeURIComponent(id)}?handle=${qs}`, {
        method: 'DELETE',
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const toggle2FA = useCallback(async () => {
    const payload = await apiJson<AccountBootstrapPayload>('/api/account/security/2fa', {
      method: 'POST',
      body: JSON.stringify({ handle: data?.handle || activeHandle }),
    });
    setData(payload);
    return payload;
  }, [data?.handle, activeHandle]);

  const revokeSession = useCallback(
    async (sessionId: string) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/security/sessions/revoke', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, sessionId }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const setDeactivated = useCallback(
    async (deactivated: boolean) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/security/deactivate', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, deactivated }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const addOfflineVideo = useCallback(
    async (title: string, creator: string, sizeMb = 14) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/offline-videos', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, title, creator, sizeMb }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const removeOfflineVideo = useCallback(
    async (id: string) => {
      const qs = encodeURIComponent(data?.handle || activeHandle);
      const payload = await apiJson<AccountBootstrapPayload>(`/api/account/offline-videos/${encodeURIComponent(id)}?handle=${qs}`, {
        method: 'DELETE',
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const setWalletPin = useCallback(
    async (pin: string) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/wallet/pin/set', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, pin }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const verifyWalletPin = useCallback(
    async (pin: string) => {
      const res = await apiJson<{ ok: boolean }>('/api/account/wallet/pin/verify', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, pin }),
      });
      return res.ok;
    },
    [data?.handle, activeHandle]
  );

  const addSavedBank = useCallback(
    async (input: { bankId: string; bankName: string; accountName: string; accountNumber: string }) => {
      const payload = await apiJson<AccountBootstrapPayload>('/api/account/wallet/banks', {
        method: 'POST',
        body: JSON.stringify({ handle: data?.handle || activeHandle, ...input }),
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const deleteSavedBank = useCallback(
    async (id: string) => {
      const qs = encodeURIComponent(data?.handle || activeHandle);
      const payload = await apiJson<AccountBootstrapPayload>(`/api/account/wallet/banks/${encodeURIComponent(id)}?handle=${qs}`, {
        method: 'DELETE',
      });
      setData(payload);
      return payload;
    },
    [data?.handle, activeHandle]
  );

  const executeWalletTx = useCallback(
    async (input: {
      idempotencyKey: string;
      kind: 'topup' | 'transfer_out' | 'withdraw' | 'payment' | 'bill';
      amount: number;
      recipient?: string;
      methodLabel?: string;
      note?: string;
      pin?: string;
    }) => {
      const res = await apiJson<{ bootstrap: AccountBootstrapPayload; transaction: WalletTransaction; duplicate: boolean }>(
        '/api/account/wallet/tx',
        {
          method: 'POST',
          body: JSON.stringify({ handle: data?.handle || activeHandle, ...input }),
        }
      );
      setData(res.bootstrap);
      return res;
    },
    [data?.handle, activeHandle]
  );

  const exportUrl = `/api/account/export?handle=${encodeURIComponent(data?.handle || activeHandle)}`;

  return {
    data,
    loading,
    error,
    refresh,
    updateProfile,
    updateSettings,
    clearCache,
    addHighlight,
    toggleCloseFriend,
    toggleBlocked,
    markActivitiesRead,
    deleteActivity,
    toggle2FA,
    revokeSession,
    setDeactivated,
    addOfflineVideo,
    removeOfflineVideo,
    setWalletPin,
    verifyWalletPin,
    addSavedBank,
    deleteSavedBank,
    executeWalletTx,
    exportUrl,
  };
}
