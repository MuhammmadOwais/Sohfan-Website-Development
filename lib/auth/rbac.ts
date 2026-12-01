import type { UserRole } from "@/types";

export function canAccessAdminArea(role?: string | null): boolean {
  return role === "SUPER_ADMIN" || role === "PRODUCT_ADMIN";
}

export function isSuperAdmin(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canCreateProduct(role?: string | null): boolean {
  return role === "SUPER_ADMIN" || role === "PRODUCT_ADMIN";
}

export function canEditProduct(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canManageProductsList(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canViewOrders(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canUpdateOrderStatus(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canViewUsers(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canModerateReviews(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canViewNewsletter(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canViewAnalytics(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canManageAdmins(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canViewAuditLogs(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canManageSettings(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function getDefaultAdminLanding(role: UserRole): string {
  if (role === "SUPER_ADMIN") return "/admin";
  if (role === "PRODUCT_ADMIN") return "/admin/products/new";
  return "/account";
}
