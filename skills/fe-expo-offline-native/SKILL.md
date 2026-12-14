---
name: fe-expo-offline-native
description: >-
  Production Expo SDK 52+ and React Native engineering covering Expo Router typed
  navigation, NativeWind v4 + React Native Reusables, 60/120fps native libraries
  (FlashList, expo-image, Reanimated, keyboard-controller), SecureStore auth,
  and full MMKV/SQLite offline-first synchronization. Use when building or
  reviewing Expo / React Native apps.
metadata:
  domain: frontend
  stacks:
    - expo
  version: "1.0.0"
---

# Expo & React Native — Offline-First & Native Performance

Deliver 60/120fps native feel with **NativeWind v4**, **React Native Reusables**, and resilient **offline-first** synchronization.

For detailed MMKV/TanStack persist setup, offline mutation queues, and NativeWind + Reusables configuration, read [offline-sync-and-nativewind.md](./references/offline-sync-and-nativewind.md).

## 1. Recommended Production Library Stack

| Concern | Required Package | Why (Avoid Anti-Pattern) |
|---|---|---|
| Navigation | `expo-router` (typed routes) | Deep links, native stacks/tabs, modals out of the box |
| Styling & UI | `nativewind` v4 + `react-native-reusables` (`@rn-primitives`) | Tailwind class parity + accessible shadcn-like primitives |
| Icons | `lucide-react-native` | Exact icon parity with web shadcn/ui |
| Lists (> 15 items) | `@shopify/flash-list` | Recycles native views; replaces sluggish `FlatList` |
| Images | `expo-image` | Native disk/memory cache, blurhash, smooth transitions |
| Animations & Gestures | `react-native-reanimated` + `react-native-gesture-handler` | Runs on UI thread (60/120fps), never JS `Animated` |
| Keyboard & SafeArea | `react-native-keyboard-controller` + `react-native-safe-area-context` | Reliable iOS/Android keyboard transitions |
| Bottom Sheets & Toasts | `@gorhom/bottom-sheet` + `burnt` | Native gesture sheets and platform-native toasts |
| Fast Persistence | `react-native-mmkv` (or `expo-sqlite` + Drizzle for relational data) | Synchronous C++/JSI storage (~30x faster than `AsyncStorage`) |
| Token Storage | `expo-secure-store` | Keychain (iOS) / Keystore (Android) encrypted tokens |
| Connectivity | `@react-native-community/netinfo` | Drives TanStack Query `onlineManager` & offline banners |

## 2. Offline-First Architecture Rules

1. **Instant Cold Boot from Cache**: Persist TanStack Query dehydrated cache to MMKV via `@tanstack/react-query-persist-client` (`createSyncStoragePersister`) so screens render immediately offline.
2. **Online & Focus Wiring**: Wire `onlineManager.setEventListener(...)` to `NetInfo` and `focusManager.setFocused(...)` to React Native `AppState`.
3. **Offline Mutation Queue**:
   - Configure `networkMode: 'offlineFirst'` and register serializable `queryClient.setMutationDefaults([key], { mutationFn })` at startup so paused mutations survive app restarts and auto-sync upon reconnection.
   - Surface pending sync state clearly in UI (`mutation.isPaused` -> "Saved offline — syncing when online").
4. **Auth Tokens on Mobile**: Never use `AsyncStorage` or plain MMKV for tokens. Always store `accessToken` / `refreshToken` in `expo-secure-store` and attach via `Authorization: Bearer` with single-flight 401 refresh.

## 3. Native Rendering & UX Rules

- Always wrap root screens safely (`SafeAreaView` / `useSafeAreaInsets()`) and avoid hardcoded top/bottom pixel offsets.
- Validate all incoming Expo Router deep link params with Zod before acting.
- Keep `FlashList` `renderItem` components memoized with stable props (`useCallback`) and `estimatedItemSize` configured accurately.
- Respect reduced motion (`useReducedMotion()` from `react-native-reanimated`).
