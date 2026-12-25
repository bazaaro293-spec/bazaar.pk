import type {
  AppView,
  BlogPost,
  Category,
  Product,
  SitePagesMap,
  StoreSettings,
} from '../types';

const DEFAULT_IMAGE = '/src/assets/images/hero_banner_editorial_1798220027746.jpg';
const DEFAULT_TITLE = 'bazaar.pk – Online Shopping & Fast Delivery in Pakistan';
const DEFAULT_DESC =
  'Shop kitchenware, perfumes, jewelry, clothes hangers, t-shirts, and beauty essentials on bazaar.pk with Cash on Delivery and fast shipping across Pakistan.';

const CATEGORY_SEO: Record<Category, { title: string; desc: string }> = {
  Kitchen: {
    title: 'Kitchen Essentials & Utensil Sets in Pakistan | bazaar.pk',
    desc: 'Shop silicone kitchen sets, cookware, gooseneck kettles, and daily kitchen tools on bazaar.pk with Cash on Delivery across Pakistan.',
  },
  Perfume: {
    title: 'Perfumes & Oud Fragrances in Pakistan | bazaar.pk',
    desc: 'Explore long-lasting amber oud, eau de parfum, and daily fragrances on bazaar.pk with Cash on Delivery and fast nationwide dispatch.',
  },
  Jewelry: {
    title: 'Jewelry, Rings & Watches in Pakistan | bazaar.pk',
    desc: 'Discover minimalist rings, necklaces, earrings, and watches on bazaar.pk with secure checkout and nationwide delivery in Pakistan.',
  },
  Hangers: {
    title: 'Clothes Hangers & Wardrobe Organizers | bazaar.pk',
    desc: 'Buy sturdy non-slip wooden, steel, and velvet clothes hangers on bazaar.pk for neat closets with Cash on Delivery across Pakistan.',
  },
  'T-Shirts': {
    title: 'Cotton T-Shirts & Everyday Tees in Pakistan | bazaar.pk',
    desc: 'Shop breathable, minimalist cotton t-shirts and casual wear on bazaar.pk with 7-day easy returns and fast shipping across Pakistan.',
  },
  Beauty: {
    title: 'Beauty & Skincare Essentials in Pakistan | bazaar.pk',
    desc: 'Browse daily skincare serums, creams, and self-care essentials on bazaar.pk with verified quality and Cash on Delivery nationwide.',
  },
  Electronics: {
    title: 'Electronics & Audio in Pakistan – Shop Online | bazaar.pk',
    desc: 'Buy wireless ANC headphones, earbuds, and everyday tech on bazaar.pk with Cash on Delivery and fast shipping across Karachi, Lahore, and Islamabad.',
  },
  Watches: {
    title: 'Wristwatches & Chronographs in Pakistan | bazaar.pk',
    desc: 'Explore brushed steel and leather chronograph watches on bazaar.pk with warranty coverage, secure checkout, and nationwide delivery in Pakistan.',
  },
  Fragrance: {
    title: 'Oud & Luxury Perfumes in Pakistan | bazaar.pk',
    desc: 'Shop long-lasting amber oud and signature eau de parfum on bazaar.pk with Cash on Delivery and same-day dispatch in major cities.',
  },
  Fashion: {
    title: 'Kurta, Apparel & Leather Goods in Pakistan | bazaar.pk',
    desc: 'Shop handwoven cotton-linen kurtas and full-grain leather totes on bazaar.pk with 7-day easy returns and free shipping over Rs. 5,000.',
  },
  Home: {
    title: 'Home Decor & Architectural Lighting | bazaar.pk',
    desc: 'Upgrade your space with matte stoneware vases and LED desk lamps on bazaar.pk with secure checkout and fast delivery across Pakistan.',
  },
};

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  const el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (el) el.remove();
}

function setCanonical(url: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setJsonLd(data: Record<string, unknown>) {
  const id = 'bazaar-dynamic-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function applyPageSeo(params: {
  activeView: AppView;
  selectedCategory: Category | 'All';
  product: Product | null;
  blogPost?: BlogPost | null;
  sitePages?: SitePagesMap;
  storeSettings?: StoreSettings;
}) {
  const { activeView, selectedCategory, product, blogPost, sitePages, storeSettings } = params;
  const rawDomain = storeSettings?.liveDomain?.trim();
  const origin =
    rawDomain && /^https?:\/\//i.test(rawDomain)
      ? rawDomain.replace(/\/+$/, '')
      : window.location.origin;

  const storeName = storeSettings?.storeName?.trim() || 'bazaar.pk';
  const localCity = storeSettings?.localSeoCity?.trim() || 'Karachi, Pakistan';
  const verificationToken = storeSettings?.googleSiteVerification?.trim();
  if (verificationToken) {
    setMeta('name', 'google-site-verification', verificationToken);
  }

  const homeSeoTitle = sitePages?.home?.seoTitle?.trim();
  const homeSeoDesc = sitePages?.home?.seoDescription?.trim();
  const homeSeoKeywords = sitePages?.home?.seoKeywords?.trim();
  const globalTitle = storeSettings?.defaultSeoTitle?.trim();
  const globalDesc = storeSettings?.defaultSeoDescription?.trim();
  const globalKeywords = storeSettings?.defaultSeoKeywords?.trim();
  const globalOgImage = storeSettings?.ogImageUrl?.trim();
  const storeEmail = storeSettings?.supportEmail?.trim() || 'support@bazaar.pk';

  let title = homeSeoTitle || globalTitle || DEFAULT_TITLE;
  let description = homeSeoDesc || globalDesc || DEFAULT_DESC;
  let keywords =
    homeSeoKeywords ||
    globalKeywords ||
    `${storeName}, online shopping Pakistan, Cash on Delivery, kitchenware, perfume, jewelry, clothes hangers, t-shirts, beauty`;
  let robots = storeSettings?.seoNoIndex ? 'noindex, nofollow' : 'index, follow';
  let ogType = 'website';
  let ogImage =
    globalOgImage && !globalOgImage.startsWith('media:')
      ? globalOgImage
      : DEFAULT_IMAGE;
  let canonicalUrl = `${origin}/`;
  let schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'OnlineStore',
        name: storeName,
        url: `${origin}/`,
        description,
        email: storeEmail,
        telephone: storeSettings?.supportPhone?.trim() || '+92 306 5568912',
        address: {
          '@type': 'PostalAddress',
          addressLocality: localCity,
          addressCountry: 'PK',
        },
        areaServed: { '@type': 'Country', name: 'Pakistan' },
        currenciesAccepted: 'PKR',
        paymentAccepted: 'Cash, EasyPaisa, JazzCash, Credit Card',
      },
      {
        '@type': 'WebSite',
        name: storeName,
        url: `${origin}/`,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${origin}/?category={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  if (activeView === 'orders') {
    title = 'My Orders & Tracking – bazaar.pk';
    description =
      'Track your bazaar.pk orders, courier numbers, and Cash on Delivery status securely.';
    robots = 'noindex, nofollow';
    canonicalUrl = `${origin}/?view=orders`;
  } else if (activeView === 'admin') {
    title = 'cPanel & SEO Manager – bazaar.pk';
    description = 'Inventory, order, page, blog, and SEO control panel for bazaar.pk.';
    robots = 'noindex, nofollow';
    canonicalUrl = `${origin}/?view=admin`;
  } else if (activeView === 'about') {
    title = sitePages?.about?.seoTitle?.trim() || 'About Us – bazaar.pk';
    description =
      sitePages?.about?.seoDescription?.trim() ||
      'Learn about bazaar.pk — our story, quality promise, fast Pakistan-wide delivery, and Cash on Delivery shopping experience.';
    keywords =
      sitePages?.about?.seoKeywords?.trim() ||
      globalKeywords ||
      'about bazaar.pk, Pakistan online store, trusted shopping Pakistan';
    canonicalUrl = `${origin}/?view=about`;
  } else if (activeView === 'policy') {
    title =
      sitePages?.policy?.seoTitle?.trim() || 'Privacy & Store Policy – bazaar.pk';
    description =
      sitePages?.policy?.seoDescription?.trim() ||
      'Read bazaar.pk’s privacy, shipping, payment, and order cancellation terms for shoppers across Pakistan.';
    keywords =
      sitePages?.policy?.seoKeywords?.trim() ||
      globalKeywords ||
      'bazaar.pk privacy policy, store policy Pakistan, shipping terms';
    canonicalUrl = `${origin}/?view=policy`;
  } else if (activeView === 'returns') {
    title =
      sitePages?.returns?.seoTitle?.trim() ||
      '7-Day Return & Refund Policy – bazaar.pk';
    description =
      sitePages?.returns?.seoDescription?.trim() ||
      'Read bazaar.pk’s 7-day return, exchange, and refund policy for Cash on Delivery and online orders across Pakistan.';
    keywords =
      sitePages?.returns?.seoKeywords?.trim() ||
      globalKeywords ||
      'bazaar.pk return policy, refund policy Pakistan, Cash on Delivery returns, 7-day exchange policy';
    canonicalUrl = `${origin}/?view=returns`;
    schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      name: 'bazaar.pk 7-Day Return & Refund Policy',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How long do I have to request a return?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'You can request a return or exchange within 7 calendar days from the date your parcel was delivered.',
          },
        },
        {
          '@type': 'Question',
          name: 'How are Cash on Delivery (COD) orders refunded?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'COD refunds are transferred directly to your EasyPaisa, JazzCash, or Pakistani bank account within 3 to 5 business days after inspection.',
          },
        },
        {
          '@type': 'Question',
          name: 'What if my item arrives damaged or incorrect?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Contact support@bazaar.pk within 48 hours of delivery with photos for free courier pickup and a full refund or replacement.',
          },
        },
      ],
    };
  } else if (activeView === 'blog' && blogPost) {
    title = `${blogPost.title} | bazaar.pk Blog`;
    description = blogPost.excerpt;
    keywords =
      blogPost.seoKeywords ||
      `${blogPost.category} Pakistan, ${blogPost.title}, bazaar.pk`;
    ogType = 'article';
    if (blogPost.imageUrl && !blogPost.imageUrl.startsWith('media:')) {
      ogImage = blogPost.imageUrl;
    }
    canonicalUrl = `${origin}/?blog=${encodeURIComponent(blogPost.slug)}`;
    const absoluteImg = ogImage.startsWith('http')
      ? ogImage
      : `${origin}${ogImage}`;
    schema = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: blogPost.title,
      description: blogPost.excerpt,
      articleSection: blogPost.category,
      keywords,
      image: absoluteImg,
      author: {
        '@type': 'Organization',
        name: blogPost.authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: 'bazaar.pk',
        url: `${origin}/`,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    };
  } else if (activeView === 'blog') {
    title = 'bazaar.pk Blog – Buying Guides & Tips for Pakistan';
    description =
      'Read practical buying guides on electronics, watches, perfumes, kitchenware, and fast delivery in Pakistan on the bazaar.pk blog.';
    keywords =
      'bazaar.pk blog, buying guide Pakistan, best headphones Pakistan, oud perfume guide, online shopping tips';
    canonicalUrl = `${origin}/?view=blog`;
    schema = {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'bazaar.pk Blog',
      description,
      url: canonicalUrl,
      publisher: {
        '@type': 'Organization',
        name: 'bazaar.pk',
        url: `${origin}/`,
      },
    };
  } else if (product) {
    const trimmedDesc = product.description.slice(0, 120).trim();
    title =
      product.seoTitle?.trim() ||
      `${product.title} – Rs. ${Math.round(product.price).toLocaleString('en-PK')} | bazaar.pk`;
    description =
      product.seoDescription?.trim() ||
      `${product.brand} ${product.title} in Pakistan. ${trimmedDesc}. ${product.deliveryTag} & Cash on Delivery.`;
    keywords =
      product.seoKeywords?.trim() ||
      `${product.title}, ${product.brand}, ${product.category} Pakistan, buy ${product.title} online, ${product.sku}, bazaar.pk`;
    ogType = 'product';
    if (product.imageUrl && !product.imageUrl.startsWith('media:')) {
      ogImage = product.imageUrl;
    }
    canonicalUrl = `${origin}/?product=${encodeURIComponent(product.id)}`;
    const absoluteImg = ogImage.startsWith('http')
      ? ogImage
      : `${origin}${ogImage}`;
    schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: product.title,
          sku: product.sku,
          description,
          brand: { '@type': 'Brand', name: product.brand },
          category: product.category,
          image: absoluteImg,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'PKR',
            price: Math.round(product.price),
            availability:
              product.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            url: canonicalUrl,
            shippingDetails: {
              '@type': 'OfferShippingDetails',
              shippingDestination: {
                '@type': 'DefinedRegion',
                addressCountry: 'PK',
              },
              shippingRate: {
                '@type': 'MonetaryAmount',
                value: product.price >= 5000 ? '0' : '150',
                currency: 'PKR',
              },
            },
            hasMerchantReturnPolicy: {
              '@type': 'MerchantReturnPolicy',
              applicableCountry: 'PK',
              returnPolicyCategory:
                'https://schema.org/MerchantReturnFiniteReturnWindow',
              merchantReturnDays: 7,
            },
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: Math.max(1, product.reviewCount),
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${origin}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: product.category,
              item: `${origin}/?category=${encodeURIComponent(product.category)}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: product.title,
              item: canonicalUrl,
            },
          ],
        },
      ],
    };
  } else if (selectedCategory !== 'All') {
    const catMeta = CATEGORY_SEO[selectedCategory] || {
      title: `${selectedCategory} Online in Pakistan | ${storeName}`,
      desc: `Explore ${selectedCategory} products on ${storeName} with Cash on Delivery and fast nationwide shipping across Pakistan.`,
    };
    title = catMeta.title;
    description = catMeta.desc;
    keywords = `${selectedCategory} Pakistan, buy ${selectedCategory} online, Cash on Delivery ${selectedCategory}, bazaar.pk`;
    canonicalUrl = `${origin}/?category=${encodeURIComponent(selectedCategory)}`;
    schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `${selectedCategory} – bazaar.pk`,
          description,
          url: canonicalUrl,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: selectedCategory,
              item: canonicalUrl,
            },
          ],
        },
      ],
    };
  }

  const absoluteImage = ogImage.startsWith('http')
    ? ogImage
    : `${origin}${ogImage}`;

  document.title = title;
  setMeta('name', 'description', description);
  if (robots === 'noindex, nofollow') {
    removeMeta('name', 'keywords');
  } else {
    setMeta('name', 'keywords', keywords);
  }
  setMeta('name', 'robots', robots);
  setMeta('property', 'og:type', ogType);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:image', absoluteImage);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', absoluteImage);
  setCanonical(canonicalUrl);
  setJsonLd(schema);
}
