import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  calculateDeliveryFee,
  DEFAULT_STORE_SETTINGS,
  MAX_LENGTHS,
  PATTERNS,
  type BlogPost,
  type BlogPostInput,
  type DeliveryMethod,
  type Order,
  type OrderItem,
  type OrderStatus,
  type PageViewRecord,
  type PaymentMethod,
  type PaymentStatus,
  type Product,
  type ProductInput,
  type SitePageContent,
  type SitePageId,
  type SitePagesMap,
  type StoreSettings,
  type TrafficSource,
  type UserProfile,
} from '../types';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { STARTER_PRODUCTS } from './starterCatalog';
import { STARTER_BLOG_POSTS } from './starterBlog';
import { DEFAULT_SITE_PAGES } from './defaultSitePages';
import { MEDIA_PREFIX, makeMediaId, type SiteMediaMap } from './mediaCache';

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function sanitizeSku(raw: string): string {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, MAX_LENGTHS.productSku);
  return cleaned.length >= 2 ? cleaned : 'BPK-ITEM-01';
}

function sanitizeProductPayload(input: ProductInput) {
  const title = clampString(input.title, MAX_LENGTHS.productTitle);
  const sku = sanitizeSku(input.sku);
  const brand = clampString(input.brand, MAX_LENGTHS.productBrand);
  const description = clampString(
    input.description,
    MAX_LENGTHS.productDescription
  );
  const imageUrl = clampString(input.imageUrl, MAX_LENGTHS.imageUrl);
  const price = Math.max(1, Math.min(50000000, Math.round(Number(input.price) || 0)));
  const stock = Math.max(0, Math.min(100000, Math.round(Number(input.stock) || 0)));
  const rating = Math.max(0, Math.min(5, Number((input.rating ?? 4.8).toFixed(1))));
  const reviewCount = Math.max(0, Math.min(1000000, Math.round(Number(input.reviewCount) || 0)));

  const payload: Record<string, unknown> = {
    title,
    sku,
    brand,
    category: input.category,
    price,
    stock,
    description,
    imageUrl,
    deliveryTag: input.deliveryTag,
    featured: Boolean(input.featured),
    active: Boolean(input.active),
    rating,
    reviewCount,
  };

  if (
    typeof input.compareAtPrice === 'number' &&
    Number.isFinite(input.compareAtPrice) &&
    input.compareAtPrice > 0
  ) {
    payload.compareAtPrice = Math.min(
      50000000,
      Math.round(input.compareAtPrice)
    );
  }

  if (input.visualKey && input.visualKey.trim().length > 0) {
    payload.visualKey = clampString(input.visualKey, MAX_LENGTHS.visualKey);
  }
  if (input.seoTitle !== undefined) {
    payload.seoTitle = clampString(input.seoTitle, MAX_LENGTHS.seoTitle);
  }
  if (input.seoDescription !== undefined) {
    payload.seoDescription = clampString(
      input.seoDescription,
      MAX_LENGTHS.seoDescription
    );
  }
  if (input.seoKeywords !== undefined) {
    payload.seoKeywords = clampString(
      input.seoKeywords,
      MAX_LENGTHS.seoKeywords
    );
  }

  return payload;
}

export async function checkIsAdmin(
  uid: string | undefined,
  email: string | null | undefined,
  emailVerified: boolean | undefined
): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Product, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProduct(input: ProductInput): Promise<string> {
  const path = 'products';
  const safeId = `p-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
  try {
    const payload = sanitizeProductPayload(input);
    await setDoc(doc(db, path, safeId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${safeId}`);
  }
}

export async function updateProduct(
  productId: string,
  input: ProductInput
): Promise<void> {
  const path = `products/${productId}`;
  try {
    const payload = sanitizeProductPayload(input);
    await updateDoc(doc(db, 'products', productId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateProductStock(
  productId: string,
  newStock: number
): Promise<void> {
  const path = `products/${productId}`;
  const clamped = Math.max(0, Math.min(100000, Math.round(newStock)));
  try {
    await updateDoc(doc(db, 'products', productId), {
      stock: clamped,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateProductSeo(
  productId: string,
  seo: { seoTitle: string; seoDescription: string; seoKeywords: string }
): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      seoTitle: clampString(seo.seoTitle || '', MAX_LENGTHS.seoTitle),
      seoDescription: clampString(
        seo.seoDescription || '',
        MAX_LENGTHS.seoDescription
      ),
      seoKeywords: clampString(seo.seoKeywords || '', MAX_LENGTHS.seoKeywords),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterCatalog(): Promise<number> {
  const metaRef = doc(db, 'storeMeta', 'catalogSeed');
  try {
    const batch = writeBatch(db);
    for (const item of STARTER_PRODUCTS) {
      const { id, ...rest } = item;
      const payload = sanitizeProductPayload(rest);
      batch.set(doc(db, 'products', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(metaRef, {
      seeded: true,
      productCount: STARTER_PRODUCTS.length,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return STARTER_PRODUCTS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function fetchSeedMeta(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'storeMeta', 'catalogSeed'));
    return snap.exists() && Boolean(snap.data()?.seeded);
  } catch {
    return false;
  }
}

export interface PlaceOrderInput {
  items: { product: Product; quantity: number }[];
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  postalCode?: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export async function placeOrder(input: PlaceOrderInput): Promise<Order> {
  const user = auth.currentUser;
  const isSignedInVerified = Boolean(user && user.email && user.emailVerified);
  const orderUserId = isSignedInVerified && user ? user.uid : 'guest';
  const orderEmail =
    isSignedInVerified && user?.email ? user.email : 'guest@bazaar.pk';

  const orderItems: OrderItem[] = input.items
    .slice(0, MAX_LENGTHS.maxOrderItems)
    .map(({ product, quantity }) => {
      const base: OrderItem = {
        productId: PATTERNS.id.test(product.id)
          ? product.id
          : `prod-${Date.now()}`,
        title: clampString(product.title, MAX_LENGTHS.productTitle),
        sku: sanitizeSku(product.sku),
        price: Math.max(1, Math.round(product.price)),
        quantity: Math.max(1, Math.min(99, Math.round(quantity))),
        imageUrl: clampString(product.imageUrl || '', MAX_LENGTHS.imageUrl),
      };
      if (product.visualKey) {
        base.visualKey = clampString(product.visualKey, MAX_LENGTHS.visualKey);
      }
      return base;
    });

  if (orderItems.length === 0) {
    throw new Error('Your shopping bag is empty.');
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee = calculateDeliveryFee(input.deliveryMethod, subtotal);
  const total = subtotal + deliveryFee;
  const orderId = `ord-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
  const orderNumber = `BPK-${Math.floor(100000 + Math.random() * 899999)}`;
  const paymentStatus: PaymentStatus =
    input.paymentMethod === 'cod' ? 'Awaiting COD' : 'Pending';

  const docData: Record<string, unknown> = {
    orderNumber,
    userId: orderUserId,
    customerEmail: orderEmail,
    shippingName: clampString(input.shippingName, MAX_LENGTHS.shippingName),
    shippingPhone: clampString(input.shippingPhone, MAX_LENGTHS.shippingPhone),
    shippingAddress: clampString(
      input.shippingAddress,
      MAX_LENGTHS.shippingAddress
    ),
    shippingCity: clampString(input.shippingCity, MAX_LENGTHS.shippingCity),
    deliveryMethod: input.deliveryMethod,
    deliveryFee,
    paymentMethod: input.paymentMethod,
    paymentStatus,
    subtotal,
    total,
    status: 'Pending' as OrderStatus,
    items: orderItems,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.postalCode && input.postalCode.trim()) {
    docData.postalCode = clampString(input.postalCode, MAX_LENGTHS.postalCode);
  }
  if (input.notes && input.notes.trim()) {
    docData.notes = clampString(input.notes, MAX_LENGTHS.notes);
  }

  try {
    await setDoc(doc(db, 'orders', orderId), docData);
    return {
      id: orderId,
      orderNumber,
      userId: orderUserId,
      customerEmail: orderEmail,
      shippingName: docData.shippingName as string,
      shippingPhone: docData.shippingPhone as string,
      shippingAddress: docData.shippingAddress as string,
      shippingCity: docData.shippingCity as string,
      postalCode: docData.postalCode as string | undefined,
      deliveryMethod: input.deliveryMethod,
      deliveryFee,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      subtotal,
      total,
      status: 'Pending',
      notes: docData.notes as string | undefined,
      items: orderItems,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function fetchMyOrders(uid: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Order, 'id'>),
    }));
    rows.sort((a, b) => {
      const tA =
        a.createdAt && typeof (a.createdAt as { toMillis?: () => number }).toMillis === 'function'
          ? (a.createdAt as { toMillis: () => number }).toMillis()
          : 0;
      const tB =
        b.createdAt && typeof (b.createdAt as { toMillis?: () => number }).toMillis === 'function'
          ? (b.createdAt as { toMillis: () => number }).toMillis()
          : 0;
      return tB - tA;
    });
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllOrders(): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Order, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelMyOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'Cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOrderFulfillment(
  order: Order,
  updates: {
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    trackingNumber: string;
    notes: string;
    deductInventory?: boolean;
  },
  currentProducts: Product[]
): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const batch = writeBatch(db);
    const updatePayload: Record<string, unknown> = {
      status: updates.status,
      paymentStatus: updates.paymentStatus,
      trackingNumber: clampString(
        updates.trackingNumber,
        MAX_LENGTHS.trackingNumber
      ),
      notes: clampString(updates.notes, MAX_LENGTHS.notes),
      updatedAt: serverTimestamp(),
    };
    batch.update(doc(db, 'orders', order.id), updatePayload);

    if (updates.deductInventory) {
      for (const item of order.items) {
        const prod = currentProducts.find((p) => p.id === item.productId);
        if (prod && !prod.isPreview) {
          const nextStock = Math.max(0, prod.stock - item.quantity);
          batch.update(doc(db, 'products', prod.id), {
            stock: nextStock,
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  uid: string,
  email: string,
  profile: {
    displayName: string;
    phone?: string;
    defaultAddress?: string;
    defaultCity?: string;
    postalCode?: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const existing = await getDoc(ref);
    const cleanData: Record<string, unknown> = {
      displayName: clampString(profile.displayName || 'Customer', 100),
      updatedAt: serverTimestamp(),
    };
    if (profile.phone !== undefined) {
      cleanData.phone = clampString(profile.phone, MAX_LENGTHS.shippingPhone);
    }
    if (profile.defaultAddress !== undefined) {
      cleanData.defaultAddress = clampString(
        profile.defaultAddress,
        MAX_LENGTHS.shippingAddress
      );
    }
    if (profile.defaultCity !== undefined) {
      cleanData.defaultCity = clampString(
        profile.defaultCity,
        MAX_LENGTHS.shippingCity
      );
    }
    if (profile.postalCode !== undefined) {
      cleanData.postalCode = clampString(
        profile.postalCode,
        MAX_LENGTHS.postalCode
      );
    }

    if (!existing.exists()) {
      await setDoc(ref, {
        ...cleanData,
        email,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, cleanData);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_LENGTHS.blogSlug);
  return cleaned.length >= 2 ? cleaned : `post-${Date.now().toString(36)}`;
}

function sanitizeBlogPayload(input: BlogPostInput) {
  const payload: Record<string, unknown> = {
    title: clampString(input.title, MAX_LENGTHS.blogTitle),
    slug: sanitizeSlug(input.slug || input.title),
    excerpt: clampString(input.excerpt, MAX_LENGTHS.blogExcerpt),
    content: clampString(input.content, MAX_LENGTHS.blogContent),
    category: input.category,
    authorName: clampString(input.authorName || 'bazaar.pk Editorial', MAX_LENGTHS.blogAuthor),
    readTimeMinutes: Math.max(1, Math.min(60, Math.round(Number(input.readTimeMinutes) || 3))),
    imageUrl: clampString(input.imageUrl || '', MAX_LENGTHS.imageUrl),
    published: Boolean(input.published),
  };

  if (input.seoKeywords && input.seoKeywords.trim().length > 0) {
    payload.seoKeywords = clampString(input.seoKeywords, MAX_LENGTHS.blogKeywords);
  }

  return payload;
}

export async function fetchBlogPosts(includeDrafts = false): Promise<BlogPost[]> {
  const path = 'blogPosts';
  try {
    const q = includeDrafts
      ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(50))
      : query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    const posts = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BlogPost, 'id'>),
    }));
    if (!includeDrafts) {
      posts.sort((a, b) => {
        const tA =
          a.createdAt && typeof (a.createdAt as { toMillis?: () => number }).toMillis === 'function'
            ? (a.createdAt as { toMillis: () => number }).toMillis()
            : 0;
        const tB =
          b.createdAt && typeof (b.createdAt as { toMillis?: () => number }).toMillis === 'function'
            ? (b.createdAt as { toMillis: () => number }).toMillis()
            : 0;
        return tB - tA;
      });
    }
    return posts;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBlogPost(input: BlogPostInput): Promise<string> {
  const path = 'blogPosts';
  const safeId = sanitizeSlug(input.slug || input.title);
  try {
    const payload = sanitizeBlogPayload(input);
    await setDoc(doc(db, path, safeId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${safeId}`);
  }
}

export async function updateBlogPost(
  postId: string,
  input: BlogPostInput
): Promise<void> {
  const path = `blogPosts/${postId}`;
  try {
    const payload = sanitizeBlogPayload(input);
    await updateDoc(doc(db, 'blogPosts', postId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBlogPost(postId: string): Promise<void> {
  const path = `blogPosts/${postId}`;
  try {
    await deleteDoc(doc(db, 'blogPosts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterBlog(): Promise<number> {
  try {
    const batch = writeBatch(db);
    for (const post of STARTER_BLOG_POSTS) {
      const { id, ...rest } = post;
      const payload = sanitizeBlogPayload(rest);
      batch.set(doc(db, 'blogPosts', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return STARTER_BLOG_POSTS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'blogPosts');
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  const path = 'storeSettings/contact';
  try {
    const snap = await getDoc(doc(db, 'storeSettings', 'contact'));
    if (!snap.exists()) return DEFAULT_STORE_SETTINGS;
    const data = snap.data() as Partial<StoreSettings>;
    return {
      whatsappNumber:
        data.whatsappNumber?.trim() || DEFAULT_STORE_SETTINGS.whatsappNumber,
      supportPhone:
        data.supportPhone?.trim() || DEFAULT_STORE_SETTINGS.supportPhone,
      supportEmail:
        data.supportEmail?.trim() || DEFAULT_STORE_SETTINGS.supportEmail,
      defaultSeoTitle: data.defaultSeoTitle ?? '',
      defaultSeoDescription: data.defaultSeoDescription ?? '',
      defaultSeoKeywords: data.defaultSeoKeywords ?? '',
      ogImageUrl: data.ogImageUrl ?? '',
      storeName: data.storeName?.trim() || DEFAULT_STORE_SETTINGS.storeName,
      liveDomain: data.liveDomain?.trim() || DEFAULT_STORE_SETTINGS.liveDomain,
      googleSiteVerification: data.googleSiteVerification ?? '',
      robotsTxt: data.robotsTxt ?? '',
      seoNoIndex: Boolean(data.seoNoIndex),
      localSeoCity:
        data.localSeoCity?.trim() || DEFAULT_STORE_SETTINGS.localSeoCity,
      themePreset: data.themePreset || 'mono',
      themeAccent: data.themeAccent || '#0a0a0a',
      themeCanvas: data.themeCanvas || '#fafafa',
      themeSurface: data.themeSurface || '#ffffff',
      themeInk: data.themeInk || '#0a0a0a',
      themeRadius:
        data.themeRadius === 'sharp' || data.themeRadius === 'soft'
          ? data.themeRadius
          : 'rounded',
      collectionConfigJson: data.collectionConfigJson ?? '',
      storeLogoUrl: data.storeLogoUrl ?? '',
      announcementEnabled: data.announcementEnabled !== false,
      heroBannerUrl: data.heroBannerUrl ?? '',
      heroEyebrow:
        data.heroEyebrow !== undefined
          ? data.heroEyebrow
          : DEFAULT_STORE_SETTINGS.heroEyebrow,
      heroOverlayTitle:
        data.heroOverlayTitle !== undefined
          ? data.heroOverlayTitle
          : DEFAULT_STORE_SETTINGS.heroOverlayTitle,
      heroOverlaySubtitle:
        data.heroOverlaySubtitle !== undefined
          ? data.heroOverlaySubtitle
          : DEFAULT_STORE_SETTINGS.heroOverlaySubtitle,
      heroAutoPlay: data.heroAutoPlay !== false,
      brandPromiseKicker:
        data.brandPromiseKicker !== undefined
          ? data.brandPromiseKicker
          : DEFAULT_STORE_SETTINGS.brandPromiseKicker,
      brandPromiseHeading:
        data.brandPromiseHeading !== undefined
          ? data.brandPromiseHeading
          : DEFAULT_STORE_SETTINGS.brandPromiseHeading,
      footerDescription:
        data.footerDescription !== undefined
          ? data.footerDescription
          : DEFAULT_STORE_SETTINGS.footerDescription,
      footerPaymentsLine:
        data.footerPaymentsLine !== undefined
          ? data.footerPaymentsLine
          : DEFAULT_STORE_SETTINGS.footerPaymentsLine,
      footerLocationLine:
        data.footerLocationLine !== undefined
          ? data.footerLocationLine
          : DEFAULT_STORE_SETTINGS.footerLocationLine,
      whatsappCtaTitle:
        data.whatsappCtaTitle !== undefined
          ? data.whatsappCtaTitle
          : DEFAULT_STORE_SETTINGS.whatsappCtaTitle,
      whatsappCtaSubtitle:
        data.whatsappCtaSubtitle !== undefined
          ? data.whatsappCtaSubtitle
          : DEFAULT_STORE_SETTINGS.whatsappCtaSubtitle,
      trust1Title:
        data.trust1Title !== undefined
          ? data.trust1Title
          : DEFAULT_STORE_SETTINGS.trust1Title,
      trust1Subtitle:
        data.trust1Subtitle !== undefined
          ? data.trust1Subtitle
          : DEFAULT_STORE_SETTINGS.trust1Subtitle,
      trust2Title:
        data.trust2Title !== undefined
          ? data.trust2Title
          : DEFAULT_STORE_SETTINGS.trust2Title,
      trust2Subtitle:
        data.trust2Subtitle !== undefined
          ? data.trust2Subtitle
          : DEFAULT_STORE_SETTINGS.trust2Subtitle,
      trust3Title:
        data.trust3Title !== undefined
          ? data.trust3Title
          : DEFAULT_STORE_SETTINGS.trust3Title,
      trust3Subtitle:
        data.trust3Subtitle !== undefined
          ? data.trust3Subtitle
          : DEFAULT_STORE_SETTINGS.trust3Subtitle,
      trust4Title:
        data.trust4Title !== undefined
          ? data.trust4Title
          : DEFAULT_STORE_SETTINGS.trust4Title,
      trust4Subtitle:
        data.trust4Subtitle !== undefined
          ? data.trust4Subtitle
          : DEFAULT_STORE_SETTINGS.trust4Subtitle,
      ordersEnabled: data.ordersEnabled !== false,
      maintenanceMode: Boolean(data.maintenanceMode),
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

function cleanHex(val?: string): string {
  if (!val) return '';
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '';
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const path = 'storeSettings/contact';
  const cleanPhone = (val: string, max: number) =>
    val.trim().replace(/[^0-9+\-\s]/g, '').slice(0, max);
  const radius =
    settings.themeRadius === 'sharp' || settings.themeRadius === 'soft'
      ? settings.themeRadius
      : 'rounded';
  try {
    await setDoc(doc(db, 'storeSettings', 'contact'), {
      whatsappNumber: cleanPhone(settings.whatsappNumber, 20),
      supportPhone: cleanPhone(settings.supportPhone, 24),
      supportEmail: clampString(
        settings.supportEmail || DEFAULT_STORE_SETTINGS.supportEmail,
        120
      ),
      defaultSeoTitle: clampString(
        settings.defaultSeoTitle || '',
        MAX_LENGTHS.seoTitle
      ),
      defaultSeoDescription: clampString(
        settings.defaultSeoDescription || '',
        MAX_LENGTHS.seoDescription
      ),
      defaultSeoKeywords: clampString(
        settings.defaultSeoKeywords || '',
        MAX_LENGTHS.seoKeywords
      ),
      ogImageUrl: clampString(settings.ogImageUrl || '', MAX_LENGTHS.imageUrl),
      storeName: clampString(
        settings.storeName || DEFAULT_STORE_SETTINGS.storeName || 'bazaar.pk',
        80
      ),
      liveDomain: clampString(
        settings.liveDomain || DEFAULT_STORE_SETTINGS.liveDomain || '',
        160
      ),
      googleSiteVerification: clampString(
        settings.googleSiteVerification || '',
        160
      ),
      robotsTxt: clampString(settings.robotsTxt || '', 1200),
      seoNoIndex: Boolean(settings.seoNoIndex),
      localSeoCity: clampString(settings.localSeoCity || 'Karachi, Pakistan', 80),
      themePreset: clampString(settings.themePreset || 'mono', 32),
      themeAccent: cleanHex(settings.themeAccent),
      themeCanvas: cleanHex(settings.themeCanvas),
      themeSurface: cleanHex(settings.themeSurface),
      themeInk: cleanHex(settings.themeInk),
      themeRadius: radius,
      collectionConfigJson: (settings.collectionConfigJson || '').slice(0, 10000),
      storeLogoUrl: clampString(settings.storeLogoUrl || '', MAX_LENGTHS.imageUrl),
      announcementEnabled: settings.announcementEnabled !== false,
      heroBannerUrl: clampString(settings.heroBannerUrl || '', MAX_LENGTHS.imageUrl),
      heroEyebrow: clampString(settings.heroEyebrow ?? '', 80),
      heroOverlayTitle: clampString(settings.heroOverlayTitle ?? '', 120),
      heroOverlaySubtitle: clampString(settings.heroOverlaySubtitle ?? '', 200),
      heroAutoPlay: settings.heroAutoPlay !== false,
      brandPromiseKicker: clampString(settings.brandPromiseKicker ?? '', 80),
      brandPromiseHeading: clampString(settings.brandPromiseHeading ?? '', 160),
      footerDescription: clampString(settings.footerDescription ?? '', 320),
      footerPaymentsLine: clampString(settings.footerPaymentsLine ?? '', 160),
      footerLocationLine: clampString(settings.footerLocationLine ?? '', 120),
      whatsappCtaTitle: clampString(settings.whatsappCtaTitle ?? '', 120),
      whatsappCtaSubtitle: clampString(settings.whatsappCtaSubtitle ?? '', 200),
      trust1Title: clampString(settings.trust1Title ?? '', 60),
      trust1Subtitle: clampString(settings.trust1Subtitle ?? '', 100),
      trust2Title: clampString(settings.trust2Title ?? '', 60),
      trust2Subtitle: clampString(settings.trust2Subtitle ?? '', 100),
      trust3Title: clampString(settings.trust3Title ?? '', 60),
      trust3Subtitle: clampString(settings.trust3Subtitle ?? '', 100),
      trust4Title: clampString(settings.trust4Title ?? '', 60),
      trust4Subtitle: clampString(settings.trust4Subtitle ?? '', 100),
      ordersEnabled: settings.ordersEnabled !== false,
      maintenanceMode: Boolean(settings.maintenanceMode),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllSiteMedia(): Promise<SiteMediaMap> {
  const path = 'siteMedia';
  try {
    const snap = await getDocs(collection(db, path));
    const map: SiteMediaMap = {};
    snap.docs.forEach((d) => {
      const data = d.data() as { dataUrl?: unknown };
      if (typeof data.dataUrl === 'string' && data.dataUrl.startsWith('data:image/')) {
        map[d.id] = data.dataUrl;
      }
    });
    return map;
  } catch {
    return {};
  }
}

export async function uploadSiteMedia(params: {
  label: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  dataUrl: string;
  prefix?: string;
}): Promise<{ id: string; ref: string; dataUrl: string }> {
  const id = makeMediaId(params.prefix || 'img');
  const path = `siteMedia/${id}`;
  try {
    await setDoc(doc(db, 'siteMedia', id), {
      label: clampString(params.label || 'Custom Image', 80) || 'Custom Image',
      mimeType: params.mimeType,
      dataUrl: params.dataUrl,
      updatedAt: serverTimestamp(),
    });
    return { id, ref: `${MEDIA_PREFIX}${id}`, dataUrl: params.dataUrl };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSiteMedia(mediaId: string): Promise<void> {
  const path = `siteMedia/${mediaId}`;
  try {
    await deleteDoc(doc(db, 'siteMedia', mediaId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

const SITE_PAGE_IDS: SitePageId[] = ['home', 'about', 'policy', 'returns'];

export async function fetchAllSitePages(): Promise<SitePagesMap> {
  const result: SitePagesMap = {
    home: { ...DEFAULT_SITE_PAGES.home },
    about: { ...DEFAULT_SITE_PAGES.about },
    policy: { ...DEFAULT_SITE_PAGES.policy },
    returns: { ...DEFAULT_SITE_PAGES.returns },
  };
  await Promise.all(
    SITE_PAGE_IDS.map(async (pageId) => {
      try {
        const snap = await getDoc(doc(db, 'sitePages', pageId));
        if (!snap.exists()) return;
        const data = snap.data() as Partial<SitePageContent>;
        result[pageId] = {
          title: data.title?.trim() || DEFAULT_SITE_PAGES[pageId].title,
          subtitle: data.subtitle ?? DEFAULT_SITE_PAGES[pageId].subtitle,
          badge: data.badge ?? DEFAULT_SITE_PAGES[pageId].badge,
          ctaLabel: data.ctaLabel ?? DEFAULT_SITE_PAGES[pageId].ctaLabel,
          body: data.body ?? DEFAULT_SITE_PAGES[pageId].body,
          seoTitle: data.seoTitle ?? '',
          seoDescription: data.seoDescription ?? '',
          seoKeywords: data.seoKeywords ?? '',
        };
      } catch {
        // Gracefully fall back to default copy if doc is missing or offline
      }
    })
  );
  return result;
}

export async function saveSitePage(
  pageId: SitePageId,
  content: SitePageContent
): Promise<void> {
  const path = `sitePages/${pageId}`;
  const title = clampString(
    content.title || DEFAULT_SITE_PAGES[pageId].title,
    MAX_LENGTHS.pageTitle
  );
  try {
    await setDoc(doc(db, 'sitePages', pageId), {
      title: title.length >= 2 ? title : DEFAULT_SITE_PAGES[pageId].title,
      subtitle: clampString(content.subtitle || '', MAX_LENGTHS.pageSubtitle),
      badge: clampString(content.badge || '', MAX_LENGTHS.pageBadge),
      ctaLabel: clampString(content.ctaLabel || '', MAX_LENGTHS.pageCta),
      body: clampString(content.body || '', MAX_LENGTHS.pageBody),
      seoTitle: clampString(content.seoTitle || '', MAX_LENGTHS.seoTitle),
      seoDescription: clampString(
        content.seoDescription || '',
        MAX_LENGTHS.seoDescription
      ),
      seoKeywords: clampString(
        content.seoKeywords || '',
        MAX_LENGTHS.seoKeywords
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------------------------------------------------
// Anonymous Traffic & Visitor Analytics (No PII)
// ---------------------------------------------------------
const VISITOR_STORAGE_KEY = 'bazaar_pk_vid_v1';

function getOrCreateVisitorKey(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) {
      return existing;
    }
    const created = `v-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return `v-${Date.now().toString(36)}`;
  }
}

function detectTrafficSource(): TrafficSource {
  try {
    const ref = (document.referrer || '').toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const utm = (params.get('utm_source') || '').toLowerCase();
    const combined = `${ref} ${utm}`;
    if (!ref && !utm) return 'Direct';
    if (combined.includes('google.')) return 'Google';
    if (combined.includes('whatsapp') || combined.includes('wa.me')) return 'WhatsApp';
    if (combined.includes('instagram')) return 'Instagram';
    if (combined.includes('facebook') || combined.includes('fb.')) return 'Facebook';
    if (combined.includes('tiktok')) return 'TikTok';
    return 'Other';
  } catch {
    return 'Direct';
  }
}

function detectDevice(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  return window.innerWidth < 768 ? 'mobile' : 'desktop';
}

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function recordPageView(
  rawPath: string,
  rawLabel: string
): Promise<void> {
  const cleanPath = (rawPath || '/').trim().slice(0, 120) || '/';
  const cleanLabel = (rawLabel || 'Home').trim().slice(0, 60) || 'Home';
  const viewId = `pv-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'pageViews', viewId), {
      path: cleanPath,
      pageLabel: cleanLabel,
      device: detectDevice(),
      source: detectTrafficSource(),
      visitorKey: getOrCreateVisitorKey(),
      dayKey: getTodayKey(),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Analytics must never interrupt shopping or surface user errors
  }
}

export async function fetchRecentPageViews(
  maxRows = 250
): Promise<PageViewRecord[]> {
  const path = 'pageViews';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(maxRows)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PageViewRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function clearPageViews(viewIds: string[]): Promise<void> {
  if (viewIds.length === 0) return;
  try {
    const chunk = viewIds.slice(0, 200);
    const batch = writeBatch(db);
    for (const id of chunk) {
      batch.delete(doc(db, 'pageViews', id));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'pageViews');
  }
}
