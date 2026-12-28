import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeterministicThreadId,
  buildSellerThreadId,
  computeTotalUnread,
  extractMentions,
  filterThreadsByQuery,
  formatCallDuration,
  formatLastSeen,
  moderatePublicText,
  normalizeHandle,
  sortThreadsForUser,
  validateSafeMediaUrl,
} from './inboxHelpers';
import type { InboxThread } from '../types/inbox';

test('normalizeHandle & deterministic DM room IDs match in either order', () => {
  assert.equal(normalizeHandle('Raka.Dev'), '@raka.dev');
  assert.equal(normalizeHandle('@@Admin!'), '@admin');
  assert.equal(
    buildDeterministicThreadId('@raka.dev', '@nabila'),
    buildDeterministicThreadId('@nabila', '@raka.dev')
  );
  assert.equal(
    buildSellerThreadId('@nabila', '@admintoko', 'prod-1'),
    'seller:nabila__admintoko__prod-1'
  );
});

test('moderatePublicText masks harsh words without breaking normal sentences', () => {
  const clean = moderatePublicText('Mohon perbaiki lampu jalan di Sukabumi');
  assert.equal(clean.hadProfanity, false);
  assert.equal(clean.cleanText, 'Mohon perbaiki lampu jalan di Sukabumi');

  const dirty = moderatePublicText('Dasar goblok dan anjing pelayanannya');
  assert.equal(dirty.hadProfanity, true);
  assert.equal(dirty.maskedCount, 2);
  assert.ok(dirty.cleanText.includes('g*****'));
  assert.ok(dirty.cleanText.includes('a*****'));
});

test('validateSafeMediaUrl allows safe links/media and blocks javascript: schemes', () => {
  assert.equal(validateSafeMediaUrl('javascript:alert(1)'), null);
  assert.equal(validateSafeMediaUrl('data:text/html;base64,PHNjcmlwdD4='), null);
  assert.equal(validateSafeMediaUrl('https://example.com/foto.jpg'), 'https://example.com/foto.jpg');
  assert.equal(validateSafeMediaUrl('/assets/aistudio/demo.png'), '/assets/aistudio/demo.png');
});

test('formatLastSeen and formatCallDuration format cleanly in Indonesian', () => {
  const now = 1_700_000_000_000;
  assert.equal(formatLastSeen(now - 5000, true, now), 'Online');
  assert.equal(formatLastSeen(now - 30_000, false, now), 'Terakhir aktif baru saja');
  assert.equal(formatLastSeen(now - 5 * 60_000, false, now), 'Terakhir aktif 5 mnt lalu');
  assert.equal(formatLastSeen(now - 3 * 3600_000, false, now), 'Terakhir aktif 3 jam lalu');
  assert.equal(formatCallDuration(84), '01:24');
  assert.equal(formatCallDuration(3665), '1:01:05');
});

test('sortThreadsForUser, filterThreadsByQuery, computeTotalUnread, and extractMentions work accurately', () => {
  const threads: InboxThread[] = [
    {
      id: 't1',
      kind: 'dm',
      name: 'Raka Pratama',
      handleOrLabel: '@raka.dev',
      avatarColor: '#38bdf8',
      participants: ['@me', '@raka.dev'],
      admins: [],
      pinnedBy: [],
      archivedBy: [],
      lockedBy: [],
      unreadBy: { '@me': 2 },
      updatedAt: 100,
      messages: [
        {
          id: 'm1',
          threadId: 't1',
          senderHandle: '@raka.dev',
          senderName: 'Raka',
          text: 'Paket kopi siap kirim besok',
          type: 'text',
          timestamp: '10:00',
          createdAt: 100,
          status: 'delivered',
          readBy: [],
          deliveredTo: ['@me'],
        },
      ],
    },
    {
      id: 't2',
      kind: 'dm',
      name: 'Dina',
      handleOrLabel: '@dina',
      avatarColor: '#f59e0b',
      participants: ['@me', '@dina'],
      admins: [],
      pinnedBy: ['@me'],
      archivedBy: [],
      lockedBy: [],
      unreadBy: { '@me': 3 },
      updatedAt: 50,
      messages: [],
    },
    {
      id: 't3',
      kind: 'dm',
      name: 'Arsip',
      handleOrLabel: '@arsip',
      avatarColor: '#10b981',
      participants: ['@me', '@arsip'],
      admins: [],
      pinnedBy: [],
      archivedBy: ['@me'],
      lockedBy: [],
      unreadBy: { '@me': 9 },
      updatedAt: 200,
      messages: [],
    },
  ];

  const sorted = sortThreadsForUser(threads, '@me');
  assert.equal(sorted[0].id, 't2'); // pinned first
  assert.equal(sorted[1].id, 't3'); // newer updatedAt next

  const foundByMessage = filterThreadsByQuery(threads, 'kopi');
  assert.equal(foundByMessage.length, 1);
  assert.equal(foundByMessage[0].thread.id, 't1');
  assert.equal(foundByMessage[0].matchedMessage?.id, 'm1');

  const unread = computeTotalUnread({
    meHandle: '@me',
    threads,
    unreadSystem: 1,
    unreadActivity: 2,
    pendingIncomingFriends: 1,
  });
  // archived thread (9) must NOT inflate main unread badge
  assert.equal(unread, 2 + 3 + 1 + 2 + 1);

  assert.deepEqual(extractMentions('Halo @raka.dev dan @Dina!'), ['@raka.dev', '@dina']);
});
