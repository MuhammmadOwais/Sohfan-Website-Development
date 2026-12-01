import { z } from "zod";

export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,128}$/;

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password cannot exceed 128 characters.")
  .regex(/\d/, "Password must contain at least one number.")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character.");

export const signUpSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required.").max(60),
    lastName: z.string().trim().min(1, "Last name is required.").max(60),
    email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
    password: passwordSchema,
    confirmPassword: z.string(),
    newsletterSubscribed: z.boolean().default(false),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is missing."),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(100),
  email: z.string().trim().email("Valid email address is required.").toLowerCase(),
  inquiryType: z.enum([
    "Product Inquiry",
    "Order Support",
    "Wholesale & Trade",
    "General Question",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters in your message.")
    .max(2000, "Message must be under 2000 characters."),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Valid email address is required.").toLowerCase(),
  source: z.enum(["signup", "footer", "home", "account"]).default("footer"),
});

export const productImageSchema = z.object({
  cloudinaryPublicId: z.string().trim().min(1).max(300),
  secureUrl: z
    .string()
    .url()
    .refine(
      (url) => url.startsWith("https://res.cloudinary.com/"),
      "Product images must be hosted on Cloudinary."
    ),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  alt: z.string().trim().min(1, "Alt text is required.").max(180),
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(140),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase hyphenated.")
    .max(160)
    .optional()
    .or(z.literal("")),
  shortDescription: z
    .string()
    .trim()
    .min(10, "Short description must be at least 10 characters.")
    .max(280),
  description: z
    .string()
    .trim()
    .min(20, "Full description must be at least 20 characters.")
    .max(5000),
  category: z.enum([
    "Cushions",
    "Bedding",
    "Throws",
    "Decor",
    "Tableware",
    "Bath & Spa",
  ]),
  colors: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  sizes: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  images: z
    .array(productImageSchema)
    .min(1, "At least one product image is required.")
    .max(10),
  price: z.number().int().min(1, "Price must be greater than 0.").max(10_000_000),
  discountPercent: z.number().min(0).max(95).default(0),
  stock: z.number().int().min(0).max(100_000).default(0),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
});

export const productUpdateSchema = productCreateSchema.partial();

export const cartMutationSchema = z.object({
  productId: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const checkoutSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required.").max(60),
  lastName: z.string().trim().min(1, "Last name is required.").max(60),
  email: z.string().trim().email("Valid email address is required.").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Enter a valid contact phone number."),
  address: z.string().trim().min(8, "Full delivery address is required.").max(300),
  postalCode: z.string().trim().min(3, "Postal code is required.").max(20),
  idempotencyKey: z.string().trim().min(8).max(120),
});

export const reviewSchema = z.object({
  productId: z.string().trim().min(1),
  rating: z.number().int().min(1, "Minimum rating is 1.").max(5, "Maximum rating is 5."),
  comment: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters.")
    .max(1000, "Review cannot exceed 1000 characters."),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "PLACED",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]),
  note: z.string().trim().max(300).optional(),
});

export const adminInviteSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  email: z.string().trim().email().toLowerCase(),
  role: z.enum(["PRODUCT_ADMIN", "SUPER_ADMIN"]).default("PRODUCT_ADMIN"),
});

export const acceptInviteSchema = z
  .object({
    token: z.string().min(10),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const siteSettingsSchema = z.object({
  currency: z.string().trim().min(3).max(5).default("PKR"),
  freeShippingThreshold: z.number().int().min(0).max(1_000_000),
  deliveryFee: z.number().int().min(0).max(100_000),
  estimatedDeliveryDaysMin: z.number().int().min(1).max(30),
  estimatedDeliveryDaysMax: z.number().int().min(1).max(60),
  policies: z
    .object({
      privacy: z.string().max(20000),
      terms: z.string().max(20000),
      shipping: z.string().max(20000),
      returns: z.string().max(20000),
    })
    .optional(),
});

export const analyticsEventSchema = z.object({
  eventType: z.enum([
    "PAGE_VIEW",
    "PRODUCT_VIEW",
    "SIGNUP",
    "LOGIN",
    "ADD_TO_CART",
    "REMOVE_FROM_CART",
    "FAVOURITE_ADD",
    "FAVOURITE_REMOVE",
    "CHECKOUT_STARTED",
    "ORDER_CREATED",
    "REVIEW_CREATED",
  ]),
  path: z.string().trim().min(1).max(300),
  productId: z.string().trim().max(80).nullable().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const pushTokenSchema = z.object({
  token: z.string().trim().min(20).max(1024),
  platform: z.string().trim().max(40).default("web"),
  browser: z.string().trim().max(80).default("unknown"),
});

export function evaluatePasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3;
  label: "Weak" | "Medium" | "Strong";
  checks: {
    minLength: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
    hasMixedCase: boolean;
  };
} {
  const checks = {
    minLength: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
    hasMixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  if (!checks.minLength || passedCount <= 2) {
    return { score: password.length ? 1 : 0, label: "Weak", checks };
  }
  if (passedCount === 3 || password.length < 10) {
    return { score: 2, label: "Medium", checks };
  }
  return { score: 3, label: "Strong", checks };
}
