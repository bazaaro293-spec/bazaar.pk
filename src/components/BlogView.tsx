import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import {
  formatDate,
  formatPKR,
  type BlogPost,
  type Category,
  type Product,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface BlogViewProps {
  posts: BlogPost[];
  loading: boolean;
  activePost: BlogPost | null;
  products: Product[];
  isPreviewBlog: boolean;
  isAdmin: boolean;
  onSelectPost: (post: BlogPost | null) => void;
  onShopCategory: (category: Category) => void;
  onViewProduct: (product: Product) => void;
  onOpenAdmin: () => void;
}

export function BlogView({
  posts,
  loading,
  activePost,
  products,
  isPreviewBlog,
  isAdmin,
  onSelectPost,
  onShopCategory,
  onViewProduct,
  onOpenAdmin,
}: BlogViewProps) {
  if (activePost) {
    const relatedProducts = products
      .filter((p) => p.active && p.category === activePost.category)
      .slice(0, 3);
    const paragraphs = activePost.content
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <article className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 min-h-[65vh]">
        <button
          type="button"
          onClick={() => onSelectPost(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to blog
        </button>

        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted uppercase tracking-wide mb-3">
            <button
              type="button"
              onClick={() => onShopCategory(activePost.category)}
              className="hover:text-emerald-brand cursor-pointer"
            >
              {activePost.category}
            </button>
            <span aria-hidden="true">·</span>
            <span>{activePost.readTimeMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(activePost.createdAt)}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-[1.15] text-balance mb-4">
            {activePost.title}
          </h1>

          <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
            {activePost.excerpt}
          </p>

          <p className="text-xs text-ink-muted mt-4">
            By <span className="font-medium text-ink">{activePost.authorName}</span>
          </p>
        </header>

        {activePost.imageUrl && (
          <div className="aspect-[16/9] w-full rounded-lg overflow-hidden bg-stone border border-border-hairline mb-10">
            <ProductVisual
              src={activePost.imageUrl}
              alt={activePost.title}
            />
          </div>
        )}

        <div className="space-y-5 text-[16px] text-ink leading-[1.75] max-w-[68ch]">
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Internal SEO link to related products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 pt-10 border-t border-border-hairline">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">
                  Shop {activePost.category}
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Fast delivery &amp; Cash on Delivery across Pakistan
                </p>
              </div>
              <button
                type="button"
                onClick={() => onShopCategory(activePost.category)}
                className="text-xs font-medium text-emerald-brand hover:underline whitespace-nowrap cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onViewProduct(item)}
                  className="group text-left bg-surface border border-border-hairline rounded-lg overflow-hidden hover:-translate-y-0.5 hover:shadow-sm transition-all cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-stone overflow-hidden">
                    <ProductVisual
                      src={item.imageUrl}
                      alt={item.title}
                      visualKey={item.visualKey}
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-xs font-semibold text-ink line-clamp-1 mb-1">
                      {item.title}
                    </p>
                    <p className="font-mono-num text-xs font-medium text-emerald-brand">
                      {formatPKR(item.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
    );
  }

  return (
    <main className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 min-h-[65vh]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-border-hairline mb-10">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted mb-2">
            Buying Guides &amp; Insights
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            bazaar.pk Blog
          </h1>
          <p className="text-sm text-ink-muted mt-2 max-w-[54ch]">
            Practical guides to help you pick authentic electronics, watches,
            fragrances, kitchenware, and daily essentials across Pakistan.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-sm font-medium text-emerald-brand hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            {isPreviewBlog ? 'Publish articles in Admin' : 'Manage blog posts'}
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-surface border border-border-hairline rounded-lg overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/10] bg-stone" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-stone rounded" />
                <div className="h-5 w-full bg-stone rounded" />
                <div className="h-4 w-3/4 bg-stone rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-surface border border-border-hairline rounded-lg p-12 text-center">
          <BookOpen
            className="w-10 h-10 text-ink-muted/50 mx-auto mb-4"
            strokeWidth={1.5}
          />
          <h2 className="font-display text-xl font-semibold text-ink mb-2">
            No articles published yet
          </h2>
          <p className="text-sm text-ink-muted mb-6">
            Buying guides and product tips will appear here once published from
            the Admin Dashboard.
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-5 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors cursor-pointer"
            >
              Add first blog post
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {posts.map((post) => (
            <article
              key={post.id}
              onClick={() => onSelectPost(post)}
              className="group bg-surface border border-border-hairline rounded-lg overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[16/10] w-full bg-stone overflow-hidden">
                <ProductVisual
                  src={post.imageUrl}
                  alt={post.title}
                />
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-ink-muted uppercase tracking-wide mb-2">
                  <span>{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTimeMinutes} min read</span>
                </div>

                <h2 className="font-display text-lg font-bold text-ink leading-snug mb-2.5 line-clamp-2">
                  {post.title}
                </h2>

                <p className="text-sm text-ink-muted leading-relaxed line-clamp-3 mb-5">
                  {post.excerpt}
                </p>

                <div className="mt-auto pt-4 border-t border-border-hairline flex items-center justify-between text-xs">
                  <span className="text-ink-muted">{formatDate(post.createdAt)}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-brand">
                    Read article
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
