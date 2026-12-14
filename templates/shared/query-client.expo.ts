import { AppState, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { MMKV } from 'react-native-mmkv';
import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

export const mmkvCache = new MMKV({ id: 'taaruu-query-cache' });

export const mobilePersister = createSyncStoragePersister({
  storage: {
    getItem: (key) => mmkvCache.getString(key) ?? null,
    setItem: (key, value) => mmkvCache.set(key, value),
    removeItem: (key) => mmkvCache.delete(key),
  },
});

export function createMobileQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60_000,
        gcTime: 24 * 60 * 60_000,
        networkMode: 'offlineFirst',
        retry: 2,
      },
      mutations: {
        networkMode: 'offlineFirst',
        retry: 3,
      },
    },
  });
}

export function bindMobileQueryLifecycle(): () => void {
  const unsubscribeNetInfo = onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      setOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
    }),
  );

  const appStateSub = AppState.addEventListener('change', (status) => {
    if (Platform.OS !== 'web') {
      focusManager.setFocused(status === 'active');
    }
  });

  return () => {
    unsubscribeNetInfo();
    appStateSub.remove();
  };
}
