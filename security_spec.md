# Security Specification — bazaar.pk

## 1. Data Invariants
1. **Default Deny**: All unmatched Firestore paths are denied read and write access.
2. **RBAC Admin Authority**: Admin privileges require `request.auth != null && request.auth.token.email_verified == true` AND either `request.auth.token.email == 'bazaaro293@gmail.com'` or an existing `/admins/$(request.auth.uid)` marker document. Clients can never write to `/admins`.
3. **Catalog Integrity**: Only admins may create, update, or delete `/products/{productId}`. Products require strict field allowlists, valid SKU regex (`^[A-Z0-9\-]+$`), valid category/delivery enums, bounded prices (`1..50000000`), bounded stock (`0..100000`), and server timestamps.
4. **Order Ownership & PII Isolation**: `/orders/{orderId}` contains customer PII (`customerEmail`, `shippingPhone`, `shippingAddress`, `shippingCity`, `postalCode`). Reads (`get` and `list`) are restricted to `resource.data.userId == request.auth.uid || isAdmin()`.
5. **No Order State Shortcutting**: Customers creating an order must set `status == 'Pending'`, `userId == request.auth.uid`, `customerEmail == request.auth.token.email`, `total == subtotal + deliveryFee`, valid `deliveryFee` matching `deliveryMethod` (or `0` when free delivery threshold is met), and `createdAt == request.time && updatedAt == request.time`.
6. **Terminal State Lock**: Once an order reaches `Delivered` or `Cancelled`, non-admin clients cannot update it. Customers may only cancel their own `Pending` order by changing `['status', 'updatedAt']`.
7. **User Profile Isolation & Anti-Self-Role**: `/users/{userId}` forbids `role`/`isAdmin` fields, allows reads only by owner or admin, and disallows non-admin `list`.
8. **Bounded Arrays & Strict Types**: `items` on orders is strictly bounded to `1 <= size() <= 20` and validates element types (`items[0] is map`). Every string field checks `.size()`.

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified Admin Email Spoof**: Token has `email: "bazaaro293@gmail.com"`, `email_verified: false` attempting `create /products/p1` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Role**: Signed-in user creating `/users/uid1` with extra key `{ role: "admin" }` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Product**: Admin creating product with unexpected key `{ isSponsored: true }` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Order**: Customer creating order with `{ discountApplied: 99999 }` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Order**: User `alice` creating order with `userId: "bob"` -> `PERMISSION_DENIED`.
6. **State Shortcutting on Order Create**: Customer creating order with `status: "Delivered"` or `paymentStatus: "Paid"` -> `PERMISSION_DENIED`.
7. **Price Math Tampering**: Customer creating order with `subtotal: 10000, deliveryFee: 0, total: 100` -> `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: Customer creating order with hardcoded past `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
9. **Blanket Order List Scraping**: User `alice` executing unrestricted `list /orders` without filtering to `userId == 'alice'` -> `PERMISSION_DENIED`.
10. **Cross-User Order Read**: User `alice` calling `get /orders/bobsOrder` -> `PERMISSION_DENIED`.
11. **ID Poisoning**: Creating `/orders/invalid$id!with*spaces` or a 200-char document ID -> `PERMISSION_DENIED`.
12. **Terminal State Re-Open**: Customer attempting to change a `Cancelled` or `Delivered` order back to `Pending` -> `PERMISSION_DENIED`.
