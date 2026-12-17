function buildExpoView(slug, pascal) {
  return `import { Pressable, Text, View } from 'react-native';
import { filter${pascal}ByQuery } from '../domain/${slug}.domain';
import { use${pascal}List } from '../hooks/use-${slug}';
import { use${pascal}UiStore } from '../stores/${slug}.store';

export function ${pascal}View() {
  const searchQuery = use${pascal}UiStore((state) => state.searchQuery);
  const setSearchQuery = use${pascal}UiStore((state) => state.setSearchQuery);
  const { data, isPending, isError, refetch } = use${pascal}List();

  if (isPending) {
    return (
      <View className="gap-3 p-4" accessibilityLabel="Loading ${slug}">
        <View className="h-14 rounded-xl bg-muted" />
        <View className="h-14 rounded-xl bg-muted" />
        <View className="h-14 rounded-xl bg-muted" />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="gap-3 rounded-xl border border-border bg-card p-5">
        <Text className="text-sm font-medium text-foreground">Unable to load ${slug}</Text>
        <Pressable
          onPress={() => { void refetch(); }}
          className="self-start rounded-lg bg-primary px-4 py-2.5 active:opacity-80"
        >
          <Text className="text-xs font-medium text-primary-foreground">Retry</Text>
        </Pressable>
      </View>
    );
  }

  const items = data ?? [];
  if (items.length === 0) {
    return (
      <View className="rounded-xl border border-border bg-card p-5">
        <Text className="text-sm font-medium text-foreground">No ${slug} yet</Text>
        <Text className="mt-1 text-xs text-muted-foreground">Create your first item to get started.</Text>
      </View>
    );
  }

  const filtered = filter${pascal}ByQuery(items, searchQuery);
  if (filtered.length === 0) {
    return (
      <View className="gap-3 rounded-xl border border-border bg-card p-5">
        <Text className="text-sm font-medium text-foreground">No matching ${slug}</Text>
        <Pressable
          onPress={() => setSearchQuery('')}
          className="self-start rounded-lg border border-border px-3 py-2 active:opacity-80"
        >
          <Text className="text-xs font-medium text-foreground">Reset filter</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="gap-2.5 p-4">
      {filtered.map((item) => (
        <View key={item.id} className="rounded-xl border border-border bg-card p-4">
          <Text className="text-sm font-medium text-foreground">{item.title}</Text>
        </View>
      ))}
    </View>
  );
}
`;
}

function buildWebView(slug, pascal) {
  return `import { filter${pascal}ByQuery } from '../domain/${slug}.domain';
import { use${pascal}List } from '../hooks/use-${slug}';
import { use${pascal}UiStore } from '../stores/${slug}.store';

export function ${pascal}View() {
  const searchQuery = use${pascal}UiStore((state) => state.searchQuery);
  const setSearchQuery = use${pascal}UiStore((state) => state.setSearchQuery);
  const { data, isPending, isError, refetch } = use${pascal}List();

  if (isPending) {
    return (
      <div role="status" aria-label="Loading ${slug}" className="space-y-3">
        <div className="h-14 rounded-xl bg-muted animate-pulse motion-reduce:animate-none" />
        <div className="h-14 rounded-xl bg-muted animate-pulse motion-reduce:animate-none" />
        <div className="h-14 rounded-xl bg-muted animate-pulse motion-reduce:animate-none" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <p className="text-sm font-medium text-foreground">Unable to load ${slug}.</p>
        <button
          type="button"
          onClick={() => { void refetch(); }}
          className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-[transform,opacity] duration-150 ease-out active:scale-[0.97]"
        >
          Retry
        </button>
      </div>
    );
  }

  const items = data ?? [];
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-sm font-medium text-foreground">No ${slug} yet</p>
        <p className="mt-1 text-xs text-muted-foreground">Create your first item to get started.</p>
      </div>
    );
  }

  const filtered = filter${pascal}ByQuery(items, searchQuery);
  if (filtered.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <p className="text-sm font-medium text-foreground">No matching ${slug}.</p>
        <button
          type="button"
          onClick={() => setSearchQuery('')}
          className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-xs font-medium text-foreground transition-[transform,background-color] duration-150 ease-out hover:bg-muted active:scale-[0.97]"
        >
          Reset filter
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-2.5">
      {filtered.map((item) => (
        <div key={item.id} className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
        </div>
      ))}
    </section>
  );
}
`;
}

/**
 * Generate the strict Feature-Sliced file set for a domain feature module.
 */
export function buildFeatureFiles(slug, pascal, isExpo) {
  const schemaContent = `import { z } from 'zod';

export const ${pascal}ItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  createdAt: z.string(),
});

export type ${pascal}Item = z.infer<typeof ${pascal}ItemSchema>;
export const ${pascal}ListSchema = z.array(${pascal}ItemSchema);
`;

  const apiContent = `import { httpRequest } from '@/shared/api/http-client';
import type { AppError, Result } from '@/shared/types/result';
import { ${pascal}ListSchema, type ${pascal}Item } from '../schemas/${slug}.schema';

export function fetch${pascal}List(signal?: AbortSignal): Promise<Result<readonly ${pascal}Item[], AppError>> {
  return httpRequest({ path: '/${slug}', schema: ${pascal}ListSchema, signal });
}
`;

  const domainContent = `import type { ${pascal}Item } from '../schemas/${slug}.schema';

export function filter${pascal}ByQuery(
  items: readonly ${pascal}Item[],
  query: string,
): readonly ${pascal}Item[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return items;
  return items.filter((item) => item.title.toLowerCase().includes(normalized));
}
`;

  const hooksContent = `import { useQuery } from '@tanstack/react-query';
import { fetch${pascal}List } from '../api/${slug}.api';

export const ${slug.replace(/-/g, '')}Keys = {
  all: ['${slug}'] as const,
  list: (query: string) => ['${slug}', 'list', query] as const,
};

export function use${pascal}List() {
  return useQuery({
    queryKey: ${slug.replace(/-/g, '')}Keys.all,
    queryFn: async ({ signal }) => {
      const result = await fetch${pascal}List(signal);
      if (!result.ok) throw result.error;
      return result.data;
    },
  });
}
`;

  const storeContent = `import { create } from 'zustand';

interface ${pascal}UiState {
  readonly searchQuery: string;
  readonly setSearchQuery: (query: string) => void;
}

export const use${pascal}UiStore = create<${pascal}UiState>()((set) => ({
  searchQuery: '',
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
`;

  const viewContent = isExpo ? buildExpoView(slug, pascal) : buildWebView(slug, pascal);
  const indexContent = `export { ${pascal}View } from './views/${pascal}View';
export { use${pascal}List, ${slug.replace(/-/g, '')}Keys } from './hooks/use-${slug}';
export type { ${pascal}Item } from './schemas/${slug}.schema';
`;

  return [
    [`schemas/${slug}.schema.ts`, schemaContent],
    [`api/${slug}.api.ts`, apiContent],
    [`domain/${slug}.domain.ts`, domainContent],
    [`hooks/use-${slug}.ts`, hooksContent],
    [`stores/${slug}.store.ts`, storeContent],
    [`views/${pascal}View.tsx`, viewContent],
    ['index.ts', indexContent],
  ];
}
