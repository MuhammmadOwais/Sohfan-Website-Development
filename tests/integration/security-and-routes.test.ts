import { describe, it, expect, vi, afterEach } from "vitest";
import { NextRequest } from "next/server";
import * as sessionMod from "@/lib/auth/session";
import * as clientMod from "@/lib/db/client";
import { GET as getCart, POST as postCart } from "@/app/api/cart/route";
import { POST as toggleFav } from "@/app/api/favourites/toggle/route";
import { POST as createOrder } from "@/app/api/orders/route";
import { GET as getUsers, PATCH as patchUser } from "@/app/api/admin/users/route";
import { GET as getProducts, POST as createProduct } from "@/app/api/admin/products/route";
import { PATCH as patchOrder } from "@/app/api/admin/orders/[id]/route";
import { GET as getAdmins, POST as inviteAdmin } from "@/app/api/admin/admins/route";
import { GET as getSettings, PATCH as patchSettings } from "@/app/api/admin/settings/route";
import { PATCH as moderateReview } from "@/app/api/admin/reviews/[id]/route";
import { POST as signUpload } from "@/app/api/admin/cloudinary/sign/route";
import { POST as runCron } from "@/app/api/jobs/run/route";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("API Route Security, CSRF & Authorization Guards", () => {
  it("rejects unauthenticated access to cart, favourites, checkout, and admin endpoints", async () => {
    const cartRes = await getCart();
    expect([401, 503]).toContain(cartRes.status);

    const favRes = await toggleFav(
      new NextRequest("http://localhost:3000/api/favourites/toggle", {
        method: "POST",
        body: JSON.stringify({ productId: "123" }),
      })
    );
    expect([401, 503]).toContain(favRes.status);

    const orderRes = await createOrder(
      new NextRequest("http://localhost:3000/api/orders", {
        method: "POST",
        body: JSON.stringify({}),
      })
    );
    expect([401, 503]).toContain(orderRes.status);

    const clRes = await signUpload(
      new NextRequest("http://localhost:3000/api/admin/cloudinary/sign", {
        method: "POST",
        body: JSON.stringify({}),
      })
    );
    expect(clRes.status).toBe(401);
  });

  it("blocks cross-origin CSRF attempts with 403 on state-changing routes", async () => {
    const evilHeaders = {
      host: "localhost:3000",
      origin: "https://evil-site.example",
    };

    expect(
      (
        await postCart(
          new NextRequest("http://localhost:3000/api/cart", {
            method: "POST",
            headers: evilHeaders,
            body: JSON.stringify({ productId: "p1", quantity: 1 }),
          })
        )
      ).status
    ).toBe(403);

    expect(
      (
        await createOrder(
          new NextRequest("http://localhost:3000/api/orders", {
            method: "POST",
            headers: evilHeaders,
            body: JSON.stringify({}),
          })
        )
      ).status
    ).toBe(403);

    expect(
      (
        await createProduct(
          new NextRequest("http://localhost:3000/api/admin/products", {
            method: "POST",
            headers: evilHeaders,
            body: JSON.stringify({}),
          })
        )
      ).status
    ).toBe(403);
  });

  it("enforces strict RBAC denial for PRODUCT_ADMIN on Super Admin endpoints", async () => {
    vi.spyOn(clientMod, "isMongoConfigured").mockReturnValue(true);
    vi.spyOn(sessionMod, "getServerSession").mockResolvedValue({
      user: {
        id: "prod-admin-1",
        email: "catalog@sohfan.com",
        name: "Catalog Editor",
        firstName: "Catalog",
        lastName: "Editor",
        emailVerified: true,
        role: "PRODUCT_ADMIN",
        status: "ACTIVE",
        newsletterSubscribed: false,
      },
    });

    expect((await getUsers()).status).toBe(403);
    expect(
      (
        await patchUser(
          new NextRequest("http://localhost:3000/api/admin/users", {
            method: "PATCH",
            body: JSON.stringify({ userId: "u1", status: "DISABLED" }),
          })
        )
      ).status
    ).toBe(403);

    expect((await getProducts()).status).toBe(403);
    expect(
      (
        await patchOrder(
          new NextRequest("http://localhost:3000/api/admin/orders/o1", {
            method: "PATCH",
            body: JSON.stringify({ status: "CONFIRMED" }),
          }),
          { params: Promise.resolve({ id: "o1" }) }
        )
      ).status
    ).toBe(403);

    expect((await getAdmins()).status).toBe(403);
    expect(
      (
        await inviteAdmin(
          new NextRequest("http://localhost:3000/api/admin/admins", {
            method: "POST",
            body: JSON.stringify({}),
          })
        )
      ).status
    ).toBe(403);

    expect((await getSettings()).status).toBe(403);
    expect(
      (
        await patchSettings(
          new NextRequest("http://localhost:3000/api/admin/settings", {
            method: "PATCH",
            body: JSON.stringify({}),
          })
        )
      ).status
    ).toBe(403);

    expect(
      (
        await moderateReview(
          new NextRequest("http://localhost:3000/api/admin/reviews/r1", {
            method: "PATCH",
            body: JSON.stringify({ status: "HIDDEN" }),
          }),
          { params: Promise.resolve({ id: "r1" }) }
        )
      ).status
    ).toBe(403);
  });

  it("rejects unauthorized cron invocation without valid Bearer CRON_SECRET", async () => {
    const cronRes = await runCron(
      new NextRequest("http://localhost:3000/api/jobs/run", {
        method: "POST",
        headers: { authorization: "Bearer wrong-secret" },
      })
    );
    expect(cronRes.status).toBe(401);
  });
});
