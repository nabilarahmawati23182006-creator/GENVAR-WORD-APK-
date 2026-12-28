import type express from 'express';
import { AccountStore } from './accountStore';

export function attachAccountRoutes(app: express.Express) {
  const store = new AccountStore();

  app.get('/api/account/bootstrap', (req, res) => {
    try {
      const handle = String(req.query.handle || '@kreator.genvar');
      const name = typeof req.query.name === 'string' ? req.query.name : undefined;
      return res.json(store.getBootstrap(handle, name));
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat akun.' });
    }
  });

  app.put('/api/account/profile', (req, res) => {
    try {
      const currentHandle = String(req.body?.currentHandle || '');
      if (!currentHandle) return res.status(400).json({ error: 'Handle akun aktif wajib disertakan.' });
      const payload = store.updateProfile(currentHandle, req.body?.patch || {});
      return res.json(payload);
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan profil.' });
    }
  });

  app.put('/api/account/settings', (req, res) => {
    try {
      const handle = String(req.body?.handle || '');
      if (!handle) return res.status(400).json({ error: 'Handle akun wajib disertakan.' });
      return res.json(store.updateSettings(handle, req.body?.patch || {}));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.' });
    }
  });

  app.post('/api/account/cache/clear', (req, res) => {
    try {
      return res.json(store.clearCache(String(req.body?.handle || '')));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal membersihkan cache.' });
    }
  });

  app.post('/api/account/highlights', (req, res) => {
    try {
      return res.json(
        store.addHighlight(
          String(req.body?.handle || ''),
          String(req.body?.label || ''),
          String(req.body?.description || ''),
          typeof req.body?.color === 'string' ? req.body.color : '#10b981'
        )
      );
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menambah sorotan.' });
    }
  });

  app.post('/api/account/close-friends', (req, res) => {
    try {
      return res.json(
        store.toggleCloseFriend(
          String(req.body?.handle || ''),
          String(req.body?.targetHandle || ''),
          String(req.body?.targetName || '')
        )
      );
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui Teman Dekat.' });
    }
  });

  app.post('/api/account/blocked', (req, res) => {
    try {
      return res.json(
        store.toggleBlocked(
          String(req.body?.handle || ''),
          String(req.body?.targetHandle || ''),
          String(req.body?.targetName || '')
        )
      );
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui blokir.' });
    }
  });

  app.post('/api/account/activities/read', (req, res) => {
    try {
      const id = typeof req.body?.id === 'string' ? req.body.id : undefined;
      return res.json(store.markActivitiesRead(String(req.body?.handle || ''), id));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menandai aktivitas.' });
    }
  });

  app.delete('/api/account/activities/:id', (req, res) => {
    try {
      const handle = String(req.query.handle || req.body?.handle || '');
      return res.json(store.deleteActivity(handle, req.params.id));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menghapus aktivitas.' });
    }
  });

  app.post('/api/account/security/2fa', (req, res) => {
    try {
      return res.json(store.toggle2FA(String(req.body?.handle || '')));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengubah 2FA.' });
    }
  });

  app.post('/api/account/security/sessions/revoke', (req, res) => {
    try {
      return res.json(store.revokeSession(String(req.body?.handle || ''), String(req.body?.sessionId || '')));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mencabut sesi.' });
    }
  });

  app.post('/api/account/security/deactivate', (req, res) => {
    try {
      return res.json(store.deactivateAccount(String(req.body?.handle || ''), Boolean(req.body?.deactivated)));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengubah status akun.' });
    }
  });

  app.get('/api/account/export', (req, res) => {
    try {
      const handle = String(req.query.handle || '@kreator.genvar');
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="genvar-word-data-akun.json"');
      return res.send(JSON.stringify(store.exportAccountData(handle), null, 2));
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengekspor data.' });
    }
  });

  app.post('/api/account/offline-videos', (req, res) => {
    try {
      return res.json(
        store.addOfflineVideo(
          String(req.body?.handle || ''),
          String(req.body?.title || ''),
          String(req.body?.creator || ''),
          Number(req.body?.sizeMb) || 14
        )
      );
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan video offline.' });
    }
  });

  app.delete('/api/account/offline-videos/:id', (req, res) => {
    try {
      const handle = String(req.query.handle || req.body?.handle || '');
      return res.json(store.removeOfflineVideo(handle, req.params.id));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menghapus video offline.' });
    }
  });

  // ── Wallet Endpoints ──
  app.post('/api/account/wallet/pin/set', (req, res) => {
    try {
      return res.json(store.setWalletPin(String(req.body?.handle || ''), String(req.body?.pin || '')));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'PIN transaksi tidak valid.' });
    }
  });

  app.post('/api/account/wallet/pin/verify', (req, res) => {
    const ok = store.verifyWalletPin(String(req.body?.handle || ''), String(req.body?.pin || ''));
    return res.json({ ok });
  });

  app.post('/api/account/wallet/banks', (req, res) => {
    try {
      return res.json(
        store.addSavedBank(String(req.body?.handle || ''), {
          bankId: String(req.body?.bankId || ''),
          bankName: String(req.body?.bankName || ''),
          accountName: String(req.body?.accountName || ''),
          accountNumber: String(req.body?.accountNumber || ''),
        })
      );
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menambah rekening.' });
    }
  });

  app.delete('/api/account/wallet/banks/:id', (req, res) => {
    try {
      const handle = String(req.query.handle || req.body?.handle || '');
      return res.json(store.deleteSavedBank(handle, req.params.id));
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menghapus rekening.' });
    }
  });

  app.post('/api/account/wallet/tx', (req, res) => {
    try {
      const result = store.executeWalletTx(String(req.body?.handle || ''), {
        idempotencyKey: String(req.body?.idempotencyKey || ''),
        kind: req.body?.kind,
        amount: Number(req.body?.amount),
        recipient: typeof req.body?.recipient === 'string' ? req.body.recipient : undefined,
        methodLabel: typeof req.body?.methodLabel === 'string' ? req.body.methodLabel : undefined,
        note: typeof req.body?.note === 'string' ? req.body.note : undefined,
        pin: typeof req.body?.pin === 'string' ? req.body.pin : undefined,
      });
      return res.json(result);
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Transaksi gagal diproses.' });
    }
  });

  return { store };
}
