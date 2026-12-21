import type { BlogPost, BlogPostInput } from '../types';

export interface StarterBlogSeed extends BlogPostInput {
  id: string;
}

export const STARTER_BLOG_POSTS: StarterBlogSeed[] = [
  {
    id: 'best-anc-wireless-headphones-pakistan',
    title: 'How to Choose Wireless ANC Headphones in Pakistan (2026 Buying Guide)',
    slug: 'best-anc-wireless-headphones-pakistan',
    excerpt:
      'Compare battery life, active noise cancellation, mic clarity, and local warranty options before ordering wireless headphones with Cash on Delivery in Pakistan.',
    content: `Shopping for wireless over-ear headphones in Pakistan has changed rapidly. Whether you commute in Karachi, work remotely from Lahore, or study in Islamabad, active noise cancellation (ANC) and dependable battery life matter far more than flashy bass claims.

Start with driver quality and passive isolation. Well-sealed memory-protein ear cushions block mid-frequency office chatter and traffic rumble even before turning ANC on. Pair that with 40mm dynamic drivers so vocals, podcasts, and music stay balanced at lower listening volumes.

Battery capacity should last at least 30 to 38 hours per charge with USB-C fast charging. Look for dual-device Bluetooth pairing so you can switch smoothly between your laptop calls and phone without re-pairing every afternoon.

Finally, always verify local stock, Cash on Delivery inspection terms, and return coverage. Ordering from verified Pakistani inventory ensures same-day or next-day dispatch without weeks of customs delays.`,
    category: 'Electronics',
    seoKeywords:
      'wireless headphones Pakistan, ANC headphones price in Pakistan, noise cancelling headphones Karachi Lahore Islamabad',
    authorName: 'bazaar.pk Editorial',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/product_headphones_1797848624658.jpg',
    published: true,
  },
  {
    id: 'long-lasting-oud-perfume-guide-pakistan',
    title: 'Why Amber Oud Perfumes Last Longer in Pakistan’s Climate',
    slug: 'long-lasting-oud-perfume-guide-pakistan',
    excerpt:
      'Learn how saffron, cedarwood, and amber oud notes perform across warm summers and crisp winter evenings, plus tips for all-day fragrance projection.',
    content: `Many fresh citrus sprays fade within two hours in Pakistan’s warm weather. That is why woody amber and oud-based Eau de Parfum blends remain favorites across every season — their heavier base molecules anchor onto skin and fabric for 10 to 12 hours.

For balanced daily wear, choose compositions that pair smoked cedarwood and agarwood with bright saffron and soft musk. This gives you unmistakable presence during office hours or evening dinners without becoming overpowering.

Application makes a real difference: spray twice on moisturized pulse points (behind the ears and wrists) and once lightly on clothing fabric from 15 centimeters away. Avoid rubbing your wrists together, which crushes top notes and shortens wear time.

Store your perfume bottle inside its box or away from direct window sunlight so heat does not degrade the natural oils over time.`,
    category: 'Fragrance',
    seoKeywords:
      'oud perfume Pakistan, long lasting amber oud, best men perfume Pakistan, eau de parfum COD',
    authorName: 'bazaar.pk Editorial',
    readTimeMinutes: 3,
    imageUrl: '/src/assets/images/product_fragrance_1797848625356.jpg',
    published: true,
  },
  {
    id: 'minimalist-watch-and-daily-style-guide',
    title: 'Brushed Steel Chronograph Watches: Pairing Classic Craft with Everyday Style',
    slug: 'minimalist-watch-and-daily-style-guide',
    excerpt:
      'From 316L stainless steel cases and sapphire glass to full-grain leather straps, discover what defines a dependable everyday watch in Pakistan.',
    content: `A well-proportioned 40mm chronograph fits effortlessly with both tailored kurtas and weekday office wear. Rather than chasing oversized dials, focus on build fundamentals that still look sharp five years later.

First, look for brushed 316L stainless steel casing paired with sapphire crystal glass. Sapphire resists everyday desk scratches dramatically better than standard mineral glass, keeping your matte dial crisp and legible in bright daylight.

Second, inspect the strap and water resistance. Full-grain espresso leather molds comfortably to the wrist and develops a subtle patina, while a 5 ATM rating protects against rain, handwashing, and humid summers.

When buying online in Pakistan, confirm SKU authenticity, warranty documentation, and express courier tracking so your watch arrives safely cushioned and ready to wear.`,
    category: 'Watches',
    seoKeywords:
      'chronograph watch Pakistan, stainless steel watch price PKR, minimalist leather strap watch Pakistan',
    authorName: 'bazaar.pk Editorial',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/product_watch_1797848625034.jpg',
    published: true,
  },
];

export const PREVIEW_BLOG_POSTS: BlogPost[] = STARTER_BLOG_POSTS.map((post) => ({
  ...post,
  isPreview: true,
}));
