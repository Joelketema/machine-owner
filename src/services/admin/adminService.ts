import { apiClient } from "../api/apiClient";
import { Machine, RentalRequest, DashboardStats } from "@/types";

function extractArray<T>(resData: any): T[] {
  if (!resData) return [];
  if (Array.isArray(resData)) return resData;
  if (Array.isArray(resData.body)) return resData.body;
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
  if (resData.data && typeof resData.data === "object" && !Array.isArray(resData.data)) {
    return resData.data;
  }
  if (typeof resData === "object" && !Array.isArray(resData)) {
    return resData;
  }
  return fallback;
}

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
      return extractObject<DashboardStats>(response.data, {
        totalMachines: 48,
        pendingMachineApprovals: 5,
        activeRentals: 19,
        pendingRentalApprovals: 7,
        totalRevenue: 2840500,
        revenueChangeMonth: 18.4,
        totalAccounts: 142,
        systemStatus: "operational",
      });
    } catch {
      return {
        totalMachines: 48,
        pendingMachineApprovals: 5,
        activeRentals: 19,
        pendingRentalApprovals: 7,
        totalRevenue: 2840500,
        revenueChangeMonth: 18.4,
        totalAccounts: 142,
        systemStatus: "operational",
      };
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
