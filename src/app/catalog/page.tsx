import { ProductCard, SectionHeader } from '@/components/product-card';
import { CatalogFilters } from './filters';
import { getCategories, getProducts } from '@/lib/db';

export const revalidate = 60;

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; sort?: string }> }) {
  const params = await searchParams;
  const category = params.category ?? 'All';
  const query = params.q ?? '';
  const sort = params.sort ?? 'Popular';

  let products: Awaited<ReturnType<typeof getProducts>> = [];
  let categories: { slug: string; name: string }[] = [];
  try {
    [products, categories] = await Promise.all([
      getProducts({ category, query, sort }),
      getCategories(),
    ]);
  } catch {
    products = [];
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <SectionHeader eyebrow="Shop the catalog" title="Hardware essentials, deals, and bulk packs" />
      <CatalogFilters categories={categories} category={category} query={query} sort={sort} />
      <div className="mb-4 flex items-center justify-between text-sm font-bold text-slate-600">
        <span>{products.length} products found</span>
        <span>PHP pricing</span>
      </div>
      {products.length ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
          {query ? `No products match "${query}".` : 'No products in this category yet.'}
        </div>
      )}
    </main>
  );
}
