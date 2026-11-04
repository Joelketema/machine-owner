import { initialMockDB } from "./db";
import { Machine, RentalRequest, Account } from "@/types";

export class MockError extends Error {
  status: number;
  data: any;
  constructor(status: number, message: string, data?: any) {
    super(message);
    this.status = status;
    this.data = data || { message };
  }
}

// In-memory state clone so mutations persist in current browser session
let currentDB = JSON.parse(JSON.stringify(initialMockDB));

interface RequestContext {
  method: string;
  path: string;
  params: Record<string, string>;
  body: any;
  account: any;
}

export function accountForToken(token: string | null) {
  if (!token) return null;
  return {
    id: "admin-1",
    name: "Fetann Machine Fleet Admin",
    email: "admin@fetann.com",
    role: "admin",
  };
}

export function handle(ctx: RequestContext) {
  const { method, path, params, body } = ctx;

  // 1. Auth: POST public/user/login
  if (method === "POST" && path.includes("public/user/login") && !path.includes("otp")) {
    const email = body?.email || "admin@fetann.com";
    return {
      preAuthJwtToken: `mock-preauth-token-${Date.now()}`,
      email,
      message: "Credentials accepted. OTP dispatched.",
    };
  }

  // 2. Auth: POST public/user/login/otp
  if (method === "POST" && path.includes("public/user/login/otp")) {
    const otp = params?.otp || "123456";
    return {
      token: `mock-jwt-admin-token-${Date.now()}`,
      jwt: `mock-jwt-admin-token-${Date.now()}`,
      status: 200,
      user: {
        id: "usr-admin-01",
        name: "Fetann Machine Fleet Director",
        email: "admin@fetann.com",
        role: "admin",
        avatar: "/logo_mac.png",
      },
      message: "OTP authenticated successfully.",
    };
  }

  // 3. Auth: POST public/user/register
  if (method === "POST" && path.includes("public/user/register")) {
    return {
      status: 200,
      message: "Account created successfully. Please verify your email.",
      user: {
        name: body?.name || "New Admin",
        email: body?.email || "newadmin@fetann.com",
      },
    };
  }

  // 4. Auth: POST public/user/verify-email
  if (method === "POST" && path.includes("public/user/verify-email")) {
    return {
      status: 200,
      message: "Email verified successfully.",
    };
  }

  // 5. Dashboard Stats: GET admin/dashboard/stats
  if (method === "GET" && path.includes("admin/dashboard/stats")) {
    return currentDB.stats;
  }

  // 6. Machines: GET admin/machines
  if (method === "GET" && (path === "admin/machines" || path.includes("admin/machines"))) {
    return currentDB.machines;
  }

  // 7. Machines status update: PUT or PATCH or POST admin/machines/:id/status
  if ((method === "PUT" || method === "PATCH" || method === "POST") && path.includes("admin/machines") && (path.includes("status") || path.includes("approve") || path.includes("reject"))) {
    const match = path.match(/admin\/machines\/([^/]+)/);
    const id = match ? match[1] : null;
    const targetStatus = path.includes("approve")
      ? "approved"
      : path.includes("reject")
      ? "rejected"
      : body?.status || "approved";

    if (id) {
      currentDB.machines = currentDB.machines.map((m: Machine) =>
        m.id === id ? { ...m, status: targetStatus } : m
      );
    }
    return { success: true, message: `Machine ${id} status set to ${targetStatus}` };
  }

  // 8. Rentals: GET admin/rentals
  if (method === "GET" && (path === "admin/rentals" || path.includes("admin/rentals"))) {
    return currentDB.rentals;
  }

  // 9. Rentals status update
  if ((method === "PUT" || method === "PATCH" || method === "POST") && path.includes("admin/rentals")) {
    const match = path.match(/admin\/rentals\/([^/]+)/);
    const id = match ? match[1] : null;
    const newStatus = body?.status || "active";

    if (id) {
      currentDB.rentals = currentDB.rentals.map((r: RentalRequest) =>
        r.id === id ? { ...r, status: newStatus } : r
      );
    }
    return { success: true, message: `Rental ${id} updated` };
  }

  // 10. Accounts: GET admin/accounts
  if (method === "GET" && (path === "admin/accounts" || path.includes("admin/accounts"))) {
    return currentDB.accounts;
  }

  // 11. Accounts status update
  if ((method === "PUT" || method === "PATCH") && path.includes("admin/accounts")) {
    const match = path.match(/admin\/accounts\/([^/]+)/);
    const id = match ? match[1] : null;
    const newStatus = body?.status || "active";

    if (id) {
      currentDB.accounts = currentDB.accounts.map((a: Account) =>
        a.id === id ? { ...a, status: newStatus } : a
      );
    }
    return { success: true, message: `Account ${id} status set to ${newStatus}` };
  }

  // Fallback for profile / sync
  if (path.includes("profile") || path.includes("user/me")) {
    return {
      body: {
        id: "usr-admin-01",
        name: "Fetann Machine Fleet Director",
        email: "admin@fetann.com",
        role: "admin",
      },
    };
  }

  return { success: true, data: [] };
}
