import { useMutation, useQueryClient } from "@tanstack/react-query";
import { machineService } from "@/services/machine/machineService";
import { CreateMachinePayload } from "@/types/machine";
import { MACHINE_QUERY_KEYS } from "@/services/api/queries/useMachineQueries";

export const useCreateMachineMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMachinePayload) => machineService.createMachine(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.lists() });
    },
  });
};

export const useApproveMachineMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => machineService.approveMachine(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.detail(id) });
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
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.detail(id) });
    },
  });
};

export const useUpdateMachineRegistrationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number | string;
      status: string;
    }) => machineService.updateMachineRegistration(id, status),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.detail(id) });
    },
  });
};

export const useDeleteMachineMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => machineService.deleteMachine(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.detail(id) });
    },
  });
};
