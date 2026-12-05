export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  notifyOnStatus: boolean;
  role: AppRole;
  permissions: string[];
};
