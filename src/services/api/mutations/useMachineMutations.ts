import { useMutation, useQueryClient } from "@tanstack/react-query";
import { machineService } from "@/services/machine/machineService";
import { CreateMachinePayload } from "@/types/machine";
import { MACHINE_QUERY_KEYS } from "@/services/api/queries/useMachineQueries";

export const useCreateMachineMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMachinePayload) => machineService.createMachine(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.all });
    },
  });
};

export const useUpdateMachinePropertyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      property,
      value,
    }: {
      id: number | string;
      property: string;
      value: string;
    }) => machineService.updateMachineProperty(id, property, value),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.detail(variables.id) });
    },
  });
};

export const useUpdateMachineStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number | string;
      status: string;
    }) => machineService.updateMachineStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.detail(variables.id) });
    },
  });
};

export const useDeleteMachineMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => machineService.deleteMachine(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.all });
    },
  });
};

export const useUploadMachineImageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: number | string; file: File }) =>
      machineService.uploadMachineImage(id, file),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: MACHINE_QUERY_KEYS.image(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: MACHINE_QUERY_KEYS.detail(variables.id),
      });
    },
  });
};

export const useDeleteMachineImageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => machineService.deleteMachineImage(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: MACHINE_QUERY_KEYS.image(id),
      });
      queryClient.invalidateQueries({
        queryKey: MACHINE_QUERY_KEYS.detail(id),
      });
    },
  });
};
