import { useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORIES,
  MAX_LENGTHS,
  type BlogPost,
  type BlogPostInput,
  type Category,
} from '../types';

interface BlogFormModalProps {
  post: BlogPost | null;
  onClose: () => void;
  onSave: (input: BlogPostInput, existingId?: string) => Promise<void>;
}

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_LENGTHS.blogSlug);
}

export function BlogFormModal({ post, onClose, onSave }: BlogFormModalProps) {
  const [title, setTitle] = useState(post?.title ?? '');
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [category, setCategory] = useState<Category>(
    post?.category ?? 'Electronics'
  );
  const [authorName, setAuthorName] = useState(
    post?.authorName ?? 'bazaar.pk Editorial'
  );
  const [readTimeMinutes, setReadTimeMinutes] = useState(
    post ? String(post.readTimeMinutes) : '3'
  );
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '');
  const [seoKeywords, setSeoKeywords] = useState(post?.seoKeywords ?? '');
  const [imageUrl, setImageUrl] = useState(post?.imageUrl ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [published, setPublished] = useState(post?.published ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setError('Title must be at least 4 characters.');
      return;
    }
    if (excerpt.trim().length < 10) {
      setError('Excerpt (SEO meta description) must be at least 10 characters.');
      return;
    }
    if (content.trim().length < 20) {
      setError('Article content must be at least 20 characters.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const finalSlug = toSlug(slug || title);
      await onSave(
        {
          title: title.trim(),
          slug: finalSlug,
          category,
          authorName: authorName.trim() || 'bazaar.pk Editorial',
          readTimeMinutes: Math.max(
            1,
            Math.min(60, Math.round(Number(readTimeMinutes) || 3))
          ),
          excerpt: excerpt.trim(),
          seoKeywords: seoKeywords.trim() || undefined,
          imageUrl: imageUrl.trim(),
          content: content.trim(),
          published,
        },
        post?.isPreview ? undefined : post?.id
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save blog article.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={post ? 'Edit blog post' : 'New blog post'}
    >
      <div
        className="bg-surface border border-border-hairline rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-rise-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-surface px-6 py-4 border-b border-border-hairline flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">
            {post ? 'Edit blog post' : 'Write new blog post'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close blog form"
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-stone text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1.5">
              Article title (SEO H1)
            </label>
            <input
              type="text"
              required
              maxLength={MAX_LENGTHS.blogTitle}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!post) setSlug(toSlug(e.target.value));
              }}
              placeholder="e.g. Best Wireless Headphones in Pakistan (2026)"
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                required
                maxLength={MAX_LENGTHS.blogSlug}
                value={slug}
                onChange={(e) => setSlug(toSlug(e.target.value))}
                placeholder="best-wireless-headphones-pakistan"
                className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Related product category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none cursor-pointer"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Author name
              </label>
              <input
                type="text"
                maxLength={MAX_LENGTHS.blogAuthor}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">
                Read time (minutes)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={readTimeMinutes}
                onChange={(e) => setReadTimeMinutes(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono-num bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1.5">
              Short summary / Google meta description
            </label>
            <textarea
              rows={2}
              required
              maxLength={MAX_LENGTHS.blogExcerpt}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Write 1–2 sentences summarizing what readers will learn..."
              className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1.5">
              SEO keywords (comma-separated, optional)
            </label>
            <input
              type="text"
              maxLength={MAX_LENGTHS.blogKeywords}
              value={seoKeywords}
              onChange={(e) => setSeoKeywords(e.target.value)}
              placeholder="headphones Pakistan, price PKR, wireless audio COD"
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1.5">
              Cover image URL (optional)
            </label>
            <input
              type="text"
              maxLength={MAX_LENGTHS.imageUrl}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/src/assets/images/product_headphones_..."
              className="w-full h-10 px-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1.5">
              Article body (separate paragraphs with a blank line)
            </label>
            <textarea
              rows={7}
              required
              maxLength={MAX_LENGTHS.blogContent}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your buying guide, product tips, or store update here..."
              className="w-full p-3 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:border-emerald-brand focus:outline-none resize-y"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="w-4 h-4 accent-[#0c5b42]"
            />
            Publish immediately on bazaar.pk Blog
          </label>

          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="pt-4 border-t border-border-hairline flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-medium bg-emerald-brand text-white rounded-md hover:bg-emerald-brand-hover transition-colors disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : post ? 'Save article' : 'Publish article'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
