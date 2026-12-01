import { describe, it, expect } from "vitest";
import {
  passwordSchema,
  evaluatePasswordStrength,
  productCreateSchema,
  checkoutSchema,
  reviewSchema,
} from "@/lib/validation/schemas";
import { stripHtml } from "@/lib/utils";

describe("Validation & Security Schemas", () => {
  it("enforces password complexity (length, number, special char)", () => {
    expect(passwordSchema.safeParse("weak").success).toBe(false);
    expect(passwordSchema.safeParse("allletters123").success).toBe(false);
    expect(passwordSchema.safeParse("NoNumber!@#").success).toBe(false);
    expect(passwordSchema.safeParse("Sohfan@2026!").success).toBe(true);
  });

  it("evaluates live password strength states Weak / Medium / Strong", () => {
    expect(evaluatePasswordStrength("abc").label).toBe("Weak");
    expect(evaluatePasswordStrength("sohfan1!").label).toBe("Medium");
    expect(evaluatePasswordStrength("SohfanStudio#2026").label).toBe("Strong");
  });

  it("rejects non-Cloudinary product image URLs", () => {
    const res = productCreateSchema.safeParse({
      name: "Linen Cushion Cover",
      shortDescription: "Soft stone-washed linen cushion cover.",
      description:
        "Crafted from 100% natural stone-washed linen with concealed zip.",
      category: "Cushions",
      images: [
        {
          cloudinaryPublicId: "evil/1",
          secureUrl: "https://evil.example.com/payload.png",
          alt: "Cushion",
        },
      ],
      price: 2500,
      discountPercent: 10,
      stock: 10,
    });
    expect(res.success).toBe(false);
  });

  it("validates checkout COD schema and strips HTML from review comments", () => {
    const okCheckout = checkoutSchema.safeParse({
      firstName: "Areeba",
      lastName: "Khan",
      email: "areeba@example.com",
      phone: "+92 300 1234567",
      address: "House 12, Street 4, Gulberg III, Lahore",
      postalCode: "54660",
      idempotencyKey: "req-12345678",
    });
    expect(okCheckout.success).toBe(true);

    const rev = reviewSchema.safeParse({
      productId: "prod-1",
      rating: 5,
      comment: "Lovely fabric quality!",
    });
    expect(rev.success).toBe(true);

    expect(stripHtml("<script>alert(1)</script>Warm throw")).toBe(
      "alert(1)Warm throw"
    );
  });
});
