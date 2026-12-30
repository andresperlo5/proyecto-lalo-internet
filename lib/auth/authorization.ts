export type AppRole =
  | "ADMIN"
  | "SUPPORT"
  | "SELLER"
  | "TECHNICIAN"
  | "CUSTOMER";

export type Permission =
  | "customer:create"
  | "customer:read"
  | "customer:update"
  | "customer:manage-status"
  | "customer:delete"
  | "order:read"
  | "order:update"
  | "order:read-own";

const permissions: Record<AppRole, Permission[]> = {
  ADMIN: [
    "customer:create",
    "customer:read",
    "customer:update",
    "customer:manage-status",
    "customer:delete",
    "order:read",
    "order:update",
    "order:read-own",
  ],

  SUPPORT: [
    "customer:create",
    "customer:read",
    "customer:update",
    "customer:manage-status",
    "order:read",
    "order:update",
  ],

  SELLER: ["customer:create", "customer:read", "order:read-own"],

  TECHNICIAN: [
    "customer:create",
    "customer:read",
    "order:read",
    "order:update",
  ],

  CUSTOMER: [],
};

export function hasPermission(role: string, permission: Permission): boolean {
  if (!Object.hasOwn(permissions, role)) {
    return false;
  }

  return permissions[role as AppRole].includes(permission);
}

export function isStaffRole(
  role: string,
): role is Exclude<AppRole, "CUSTOMER"> {
  return Object.hasOwn(permissions, role) && role !== "CUSTOMER";
}
