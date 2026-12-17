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

  const viewContent = isExpo
    ? `import { Text, View } from 'react-native';
import { use${pascal}List } from '../hooks/use-${slug}';

export function ${pascal}View() {
  const { data, isPending, isError } = use${pascal}List();
  if (isPending) return <View className="p-4"><Text>Loading...</Text></View>;
  if (isError) return <View className="p-4"><Text>Failed to load ${slug}</Text></View>;
  if (!data?.length) return <View className="p-4"><Text>No items yet</Text></View>;
  return <View className="p-4"><Text>{data.length} items</Text></View>;
}
`
    : `import { use${pascal}List } from '../hooks/use-${slug}';

export function ${pascal}View() {
  const { data, isPending, isError } = use${pascal}List();
  if (isPending) return <div className="p-4 text-sm text-muted-foreground">Loading...</div>;
  if (isError) return <div className="p-4 text-sm text-destructive">Failed to load ${slug}.</div>;
  if (!data?.length) return <div className="p-4 text-sm text-muted-foreground">No items yet.</div>;
  return <section className="space-y-3">{data.length} items loaded</section>;
}
`;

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
