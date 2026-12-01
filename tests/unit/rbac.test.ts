import { describe, it, expect } from "vitest";
import {
  canAccessAdminArea,
  canCreateProduct,
  canEditProduct,
  canManageProductsList,
  canViewOrders,
  canUpdateOrderStatus,
  canViewUsers,
  canModerateReviews,
  canViewNewsletter,
  canViewAnalytics,
  canManageAdmins,
  canViewAuditLogs,
  canManageSettings,
} from "@/lib/auth/rbac";

describe("Role-Based Access Control (RBAC)", () => {
  it("grants full administrative privileges to SUPER_ADMIN", () => {
    expect(canAccessAdminArea("SUPER_ADMIN")).toBe(true);
    expect(canCreateProduct("SUPER_ADMIN")).toBe(true);
    expect(canEditProduct("SUPER_ADMIN")).toBe(true);
    expect(canManageProductsList("SUPER_ADMIN")).toBe(true);
    expect(canViewOrders("SUPER_ADMIN")).toBe(true);
    expect(canUpdateOrderStatus("SUPER_ADMIN")).toBe(true);
    expect(canViewUsers("SUPER_ADMIN")).toBe(true);
    expect(canModerateReviews("SUPER_ADMIN")).toBe(true);
    expect(canViewNewsletter("SUPER_ADMIN")).toBe(true);
    expect(canViewAnalytics("SUPER_ADMIN")).toBe(true);
    expect(canManageAdmins("SUPER_ADMIN")).toBe(true);
    expect(canViewAuditLogs("SUPER_ADMIN")).toBe(true);
    expect(canManageSettings("SUPER_ADMIN")).toBe(true);
  });

  it("restricts PRODUCT_ADMIN strictly to product creation", () => {
    expect(canAccessAdminArea("PRODUCT_ADMIN")).toBe(true);
    expect(canCreateProduct("PRODUCT_ADMIN")).toBe(true);

    // Denied sections
    expect(canEditProduct("PRODUCT_ADMIN")).toBe(false);
    expect(canManageProductsList("PRODUCT_ADMIN")).toBe(false);
    expect(canViewOrders("PRODUCT_ADMIN")).toBe(false);
    expect(canUpdateOrderStatus("PRODUCT_ADMIN")).toBe(false);
    expect(canViewUsers("PRODUCT_ADMIN")).toBe(false);
    expect(canModerateReviews("PRODUCT_ADMIN")).toBe(false);
    expect(canViewNewsletter("PRODUCT_ADMIN")).toBe(false);
    expect(canViewAnalytics("PRODUCT_ADMIN")).toBe(false);
    expect(canManageAdmins("PRODUCT_ADMIN")).toBe(false);
    expect(canViewAuditLogs("PRODUCT_ADMIN")).toBe(false);
    expect(canManageSettings("PRODUCT_ADMIN")).toBe(false);
  });

  it("denies all admin capabilities to CUSTOMER and anonymous roles", () => {
    for (const role of ["CUSTOMER", null, undefined]) {
      expect(canAccessAdminArea(role)).toBe(false);
      expect(canCreateProduct(role)).toBe(false);
      expect(canViewUsers(role)).toBe(false);
      expect(canViewOrders(role)).toBe(false);
    }
  });
});
