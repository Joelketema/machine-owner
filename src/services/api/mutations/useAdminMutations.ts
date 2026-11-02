import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminService } from "@/services/admin/adminService";
import { ADMIN_QUERY_KEYS } from "../queries/useAdminQueries";

export const useUpdateMachineStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "approved" | "rejected" | "maintenance";
    }) => adminService.updateMachineStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.machines });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.dashboardStats });
    },
  });
};

export const useUpdateRentalStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "active" | "completed" | "cancelled";
    }) => adminService.updateRentalStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.rentals });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.dashboardStats });
    },
  });
};
