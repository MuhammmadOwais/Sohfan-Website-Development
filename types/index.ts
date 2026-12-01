export type UserRole = "CUSTOMER" | "PRODUCT_ADMIN" | "SUPER_ADMIN";
export type AccountStatus = "ACTIVE" | "DISABLED";

export interface ProductImage {
  cloudinaryPublicId: string;
  secureUrl: string;
  width?: number;
  height?: number;
  alt: string;
}

export type ProductCategory =
  | "Cushions"
  | "Bedding"
  | "Throws"
  | "Decor"
  | "Tableware"
  | "Bath & Spa";

export interface ProductDoc {
  _id?: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: ProductCategory;
  colors: string[];
  sizes: string[];
  images: ProductImage[];
  price: number;
  discountPercent: number;
  salePrice: number;
  currency: string;
  stock: number;
  published: boolean;
  featured: boolean;
  ratingAverage: number;
  ratingCount: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfileDoc {
  _id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role: UserRole;
  status: AccountStatus;
  newsletterSubscribed: boolean;
  newsletterSubscribedAt?: Date | null;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FavouriteDoc {
  _id?: string;
  userId: string;
  productId: string;
  createdAt: Date;
}

export interface CartItemDoc {
  productId: string;
  quantity: number;
  priceSnapshot: number;
}

export interface CartDoc {
  _id?: string;
  userId: string;
  items: CartItemDoc[];
  updatedAt: Date;
}

export type OrderStatus =
  | "PLACED"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export interface TrackingEvent {
  status: OrderStatus;
  note: string;
  timestamp: Date;
}

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  slug: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  salePrice: number;
  lineTotal: number;
}

export interface OrderDoc {
  _id?: string;
  orderNumber: string;
  userId: string;
  idempotencyKey?: string;
  customerSnapshot: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    postalCode: string;
  };
  items: OrderItemSnapshot[];
  grossSubtotal: number;
  discountTotal: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
  paymentMethod: "CASH_ON_DELIVERY";
  trackingNumber: string;
  status: OrderStatus;
  estimatedDeliveryDate: Date;
  trackingEvents: TrackingEvent[];
  createdAt: Date;
  updatedAt: Date;
}

export type ReviewStatus = "PUBLISHED" | "HIDDEN" | "FLAGGED";

export interface ReviewDoc {
  _id?: string;
  userId: string;
  userName: string;
  productId: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewsletterSubscriberDoc {
  _id?: string;
  email: string;
  userId?: string | null;
  source: "signup" | "footer" | "home" | "account";
  unsubscribeToken: string;
  subscribedAt: Date;
  unsubscribedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PushTokenDoc {
  _id?: string;
  userId: string;
  token: string;
  platform: string;
  browser: string;
  active: boolean;
  lastSeenAt: Date;
  createdAt: Date;
}

export type AnalyticsEventType =
  | "PAGE_VIEW"
  | "PRODUCT_VIEW"
  | "SIGNUP"
  | "LOGIN"
  | "ADD_TO_CART"
  | "REMOVE_FROM_CART"
  | "FAVOURITE_ADD"
  | "FAVOURITE_REMOVE"
  | "CHECKOUT_STARTED"
  | "ORDER_CREATED"
  | "REVIEW_CREATED";

export interface AnalyticsEventDoc {
  _id?: string;
  userId?: string | null;
  sessionId: string;
  eventType: AnalyticsEventType;
  path: string;
  productId?: string | null;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

export interface AuditLogDoc {
  _id?: string;
  actorId: string;
  actorRole: UserRole | "SYSTEM";
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface SiteSettingsDoc {
  _id: string;
  currency: string;
  freeShippingThreshold: number;
  deliveryFee: number;
  estimatedDeliveryDaysMin: number;
  estimatedDeliveryDaysMax: number;
  policies: {
    privacy: string;
    terms: string;
    shipping: string;
    returns: string;
  };
  updatedAt: Date;
}

export interface AdminInvitationDoc {
  _id?: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "PRODUCT_ADMIN" | "SUPER_ADMIN";
  tokenHash: string;
  invitedBy: string;
  expiresAt: Date;
  acceptedAt?: Date | null;
  revokedAt?: Date | null;
  createdAt: Date;
}

export interface ContactMessageDoc {
  _id?: string;
  name: string;
  email: string;
  inquiryType: string;
  message: string;
  ip?: string;
  createdAt: Date;
}

export interface EmailJobDoc {
  _id?: string;
  type:
    | "WELCOME"
    | "VERIFY_EMAIL"
    | "RESET_PASSWORD"
    | "ORDER_CONFIRMATION"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED"
    | "NEW_PRODUCT"
    | "ADMIN_INVITATION"
    | "CONTACT_INQUIRY";
  to: string;
  subject: string;
  payload: Record<string, unknown>;
  status: "PENDING" | "SENT" | "FAILED";
  attempts: number;
  lastError?: string | null;
  nextRetryAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
