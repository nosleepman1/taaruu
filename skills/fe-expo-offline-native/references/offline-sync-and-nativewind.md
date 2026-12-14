# Offline-First Sync & NativeWind Reusables Setup

## 1. MMKV + TanStack Query Persister + NetInfo Wiring

```ts
import { AppState, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { MMKV } from 'react-native-mmkv';
import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

export const appStorage = new MMKV({ id: 'taaruu-cache' });

export const mmkvPersister = createSyncStoragePersister({
  storage: {
    getItem: (key) => appStorage.getString(key) ?? null,
    setItem: (key, value) => appStorage.set(key, value),
    removeItem: (key) => appStorage.delete(key),
  },
});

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

export const mobileQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 60 * 24,
      networkMode: 'offlineFirst',
      retry: 2,
    },
    mutations: {
      networkMode: 'offlineFirst',
      retry: 3,
    },
  },
});
```

## 2. Resumable Offline Mutations

Register `mutationFn` defaults outside components so paused mutations still execute after the OS kills and relaunches the app:

```ts
mobileQueryClient.setMutationDefaults(['invoices', 'create'], {
  mutationFn: createInvoiceApi,
});
```

Inside the root layout, wrap with `<PersistQueryClientProvider client={mobileQueryClient} persistOptions={{ persister: mmkvPersister, maxAge: 1000 * 60 * 60 * 24 }} onSuccess={() => mobileQueryClient.resumePausedMutations()}>`.

## 3. NativeWind v4 + React Native Reusables Parity

- Keep `global.css` CSS variables aligned with web shadcn (`--background`, `--foreground`, `--primary`, `--muted`, `--destructive`, `--border`).
- Install primitives selectively via React Native Reusables (`@rn-primitives/dialog`, `select`, `tabs`, `accordion`) so keyboard/screen-reader focus works natively on iOS VoiceOver and Android TalkBack.
- Use `className` with `cn()` (`clsx` + `tailwind-merge`) identically to web components, avoiding inline `style={{}}` except for Reanimated animated styles (`useAnimatedStyle`).
