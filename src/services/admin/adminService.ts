import { apiClient } from "../api/apiClient";
import { Machine, RentalRequest, DashboardStats } from "@/types";

function extractArray<T>(resData: any): T[] {
  if (!resData) return [];
  if (Array.isArray(resData)) return resData;
  if (Array.isArray(resData.body)) return resData.body;
  if (Array.isArray(resData.result)) return resData.result;
  if (Array.isArray(resData.content)) return resData.content;
  if (Array.isArray(resData.data)) return resData.data;
  if (Array.isArray(resData.items)) return resData.items;
  if (Array.isArray(resData.machines)) return resData.machines;
  if (Array.isArray(resData.rentals)) return resData.rentals;
  if (Array.isArray(resData.accounts)) return resData.accounts;
  return [];
}

function extractObject<T>(resData: any, fallback: T): T {
  if (!resData) return fallback;
  if (resData.body && typeof resData.body === "object" && !Array.isArray(resData.body)) {
    return resData.body;
  }
  if (resData.result && typeof resData.result === "object" && !Array.isArray(resData.result)) {
    return resData.result;
  }
  if (resData.data && typeof resData.data === "object" && !Array.isArray(resData.data)) {
    return resData.data;
  }
  if (typeof resData === "object" && !Array.isArray(resData)) {
    return resData;
  }
  return fallback;
}

const EMPTY_STATS: DashboardStats = {
  totalMachines: 0,
  pendingMachineApprovals: 0,
  activeRentals: 0,
  pendingRentalApprovals: 0,
  totalRevenue: 0,
  revenueChangeMonth: 0,
  totalAccounts: 0,
  systemStatus: "operational",
};

export const adminService = {
  // Dashboard stats
  getDashboardStats: async (): Promise<DashboardStats> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "admin/dashboard/stats",
        },
        true
      );
      return extractObject<DashboardStats>(response.data, EMPTY_STATS);
    } catch {
      return EMPTY_STATS;
    }
  },

  // Machines fleet management
  getMachines: async (): Promise<Machine[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "admin/machines",
        },
        true
      );
      return extractArray<Machine>(response.data);
    } catch {
      return [];
    }
  },

  updateMachineStatus: async (
    id: string,
    status: "approved" | "rejected" | "maintenance"
  ) => {
    const response = await apiClient<{ status: string }, any>(
      {
        method: "PUT",
        url: `admin/machines/${id}/status`,
        data: { status },
      },
      true
    );
    return response.data;
  },

  // Rental requests and contracts
  getRentals: async (): Promise<RentalRequest[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "admin/rentals",
        },
        true
      );
      return extractArray<RentalRequest>(response.data);
    } catch {
      return [];
    }
  },

  updateRentalStatus: async (
    id: string,
    status: "active" | "completed" | "cancelled"
  ) => {
    const response = await apiClient<{ status: string }, any>(
      {
        method: "PUT",
        url: `admin/rentals/${id}/status`,
        data: { status },
      },
      true
    );
    return response.data;
  },
};
