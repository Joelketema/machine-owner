import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/services/admin/adminService";
import { Machine, RentalRequest, DashboardStats } from "@/types";

export const ADMIN_QUERY_KEYS = {
  dashboardStats: ["admin", "dashboardStats"] as const,
  machines: ["admin", "machines"] as const,
  rentals: ["admin", "rentals"] as const,
};

export const useGetDashboardStats = () => {
  return useQuery<DashboardStats>({
    queryKey: ADMIN_QUERY_KEYS.dashboardStats,
    queryFn: () => adminService.getDashboardStats(),
    staleTime: 1000 * 60 * 3, // 3 minutes cache
  });
};

export const useGetMachines = () => {
  return useQuery<Machine[]>({
    queryKey: ADMIN_QUERY_KEYS.machines,
    queryFn: () => adminService.getMachines(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetRentals = () => {
  return useQuery<RentalRequest[]>({
    queryKey: ADMIN_QUERY_KEYS.rentals,
    queryFn: () => adminService.getRentals(),
    staleTime: 1000 * 60 * 5,
  });
};
