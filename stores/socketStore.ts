import { create } from 'zustand';
import { Socket } from 'socket.io-client';

import { NotificationItem } from '@/utils/types';
export type { NotificationItem };

const NOTIF_STORAGE_PREFIX = '1pooja_notifications_';
const MAX_NOTIFICATIONS = 20;

interface PersistedNotifications {
  notifications: NotificationItem[];
  unreadCount: number;
}

const resolveNotificationStorageKey = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const rawUser =
      sessionStorage.getItem('user') || localStorage.getItem('user');
    if (!rawUser) return null;
    const user = JSON.parse(rawUser);
    const userId = user?.id || user?._id || user?.userId || user?.email;
    if (!userId) return null;
    const role = String(
      user?.role ||
        sessionStorage.getItem('activeRole') ||
        sessionStorage.getItem('role') ||
        'USER',
    ).toUpperCase();
    return `${NOTIF_STORAGE_PREFIX}${role}_${String(userId)}`;
  } catch {
    return null;
  }
};

const readPersistedNotifications = (key: string | null): PersistedNotifications => {
  if (typeof window === 'undefined' || !key) {
    return { notifications: [], unreadCount: 0 };
  }
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { notifications: [], unreadCount: 0 };
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed?.notifications)
      ? parsed.notifications.slice(0, MAX_NOTIFICATIONS)
      : [];
    const count =
      typeof parsed?.unreadCount === 'number' && parsed.unreadCount >= 0
        ? parsed.unreadCount
        : 0;
    return { notifications: list, unreadCount: count };
  } catch {
    return { notifications: [], unreadCount: 0 };
  }
};

const writePersistedNotifications = (
  key: string | null,
  data: PersistedNotifications,
) => {
  if (typeof window === 'undefined' || !key) return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota or serialization errors
  }
};

interface SocketState {
  socket: Socket | null;
  unreadCount: number;
  refreshTrigger: number;
  notifications: NotificationItem[];
  lastAddedId: string | number | null;
  storageKey: string | null;
  setSocket: (socket: Socket | null) => void;
  hydrateNotifications: () => void;
  setUnreadCount: (count: number) => void;
  incrementUnread: () => void;
  decrementUnread: () => void;
  markAllAsRead: () => void;
  triggerRefresh: () => void;
  addNotification: (message: string) => void;
  clearNotifications: () => void;
}

const syncUnreadCount = (
  state: SocketState,
  computeNext: (current: number) => number,
) => {
  const key = state.storageKey || resolveNotificationStorageKey();
  const baseList =
    state.storageKey === key || state.notifications.length > 0
      ? state.notifications
      : readPersistedNotifications(key).notifications;
  const nextCount = Math.max(0, computeNext(state.unreadCount));
  writePersistedNotifications(key, {
    notifications: baseList,
    unreadCount: nextCount,
  });
  return {
    notifications: baseList,
    unreadCount: nextCount,
    storageKey: key,
  };
};

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  unreadCount: 0,
  refreshTrigger: 0,
  notifications: [],
  lastAddedId: null,
  storageKey: null,
  setSocket: (socket) => set({ socket }),
  hydrateNotifications: () => {
    const key = resolveNotificationStorageKey();
    if (!key) return;
    if (get().storageKey === key && get().notifications.length > 0) return;
    const { notifications, unreadCount } = readPersistedNotifications(key);
    set({
      storageKey: key,
      notifications,
      unreadCount,
    });
  },
  setUnreadCount: (count) => set((state) => syncUnreadCount(state, () => count)),
  incrementUnread: () =>
    set((state) => syncUnreadCount(state, (current) => current + 1)),
  decrementUnread: () =>
    set((state) => syncUnreadCount(state, (current) => current - 1)),
  markAllAsRead: () =>
    set((state) => {
      const nextList = state.notifications.map((n) =>
        n.read ? n : { ...n, read: true },
      );
      const key = state.storageKey || resolveNotificationStorageKey();
      writePersistedNotifications(key, {
        notifications: nextList,
        unreadCount: 0,
      });
      return {
        notifications: nextList,
        unreadCount: 0,
        storageKey: key,
      };
    }),
  triggerRefresh: () =>
    set((state) => ({ refreshTrigger: state.refreshTrigger + 1 })),
  addNotification: (message) =>
    set((state) => {
      const cleanMessage = String(message || '').trim();
      if (!cleanMessage) return state;

      const key = state.storageKey || resolveNotificationStorageKey();
      const baseList =
        state.storageKey === key || state.notifications.length > 0
          ? state.notifications
          : readPersistedNotifications(key).notifications;

      const newNotif: NotificationItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        message: cleanMessage,
        time: new Date().toLocaleTimeString(),
        read: false,
      };
      const nextList = [newNotif, ...baseList].slice(0, MAX_NOTIFICATIONS);
      writePersistedNotifications(key, {
        notifications: nextList,
        unreadCount: state.unreadCount,
      });
      return {
        notifications: nextList,
        lastAddedId: newNotif.id,
        storageKey: key,
      };
    }),
  clearNotifications: () =>
    set((state) => {
      const key = state.storageKey || resolveNotificationStorageKey();
      if (typeof window !== 'undefined' && key) {
        try {
          localStorage.removeItem(key);
        } catch {
          // Ignore storage removal errors
        }
      }
      return {
        notifications: [],
        unreadCount: 0,
        lastAddedId: null,
        storageKey: key,
      };
    }),
}));
