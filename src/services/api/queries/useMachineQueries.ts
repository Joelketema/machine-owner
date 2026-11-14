import { useQuery } from "@tanstack/react-query";
import { machineService } from "@/services/machine/machineService";
import { Machine, MachinePageRequest, MachineImageResponse } from "@/types/machine";

export const MACHINE_QUERY_KEYS = {
  all: ["machine"] as const,
  lists: () => [...MACHINE_QUERY_KEYS.all, "list"] as const,
  list: (params?: Partial<MachinePageRequest>) =>
    [...MACHINE_QUERY_KEYS.lists(), params] as const,
  byClassification: (id: number | string, params?: Partial<MachinePageRequest>) =>
    [...MACHINE_QUERY_KEYS.all, "by-classification", id, params] as const,
  bySubClassification: (id: number | string, params?: Partial<MachinePageRequest>) =>
    [...MACHINE_QUERY_KEYS.all, "by-sub-classification", id, params] as const,
  byModel: (id: number | string, params?: Partial<MachinePageRequest>) =>
    [...MACHINE_QUERY_KEYS.all, "by-model", id, params] as const,
  details: () => [...MACHINE_QUERY_KEYS.all, "detail"] as const,
  image: (id: number | string) => [...MACHINE_QUERY_KEYS.details(), String(id), "image"] as const,
  detail: (id: number | string) =>
    [...MACHINE_QUERY_KEYS.details(), String(id)] as const,
  properties: ["machine", "properties"] as const,
  statuses: ["machine", "statuses"] as const,
  attachmentTypes: ["machine", "attachment-types"] as const,
};

export const useGetMachineList = (params?: Partial<MachinePageRequest>) => {
  return useQuery<Machine[]>({
    queryKey: MACHINE_QUERY_KEYS.list(params),
    queryFn: () => machineService.getMachineList(params),
    staleTime: 1000 * 60 * 3, // 3 minutes
  });
};

export const useGetMachineDetail = (id: number | string | null) => {
  return useQuery<Machine | null>({
    queryKey: MACHINE_QUERY_KEYS.detail(id || ""),
    queryFn: () => (id ? machineService.getMachineDetail(id) : null),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 3,
  });
};

export const useGetMachineProperties = () => {
  return useQuery<string[]>({
    queryKey: MACHINE_QUERY_KEYS.properties,
    queryFn: () => machineService.getMachineProperties(),
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

/** Attachment types for machines (GET machine/list/attachments); fetched only when wanted. */
export const useGetMachineAttachmentTypes = (enabled = true) => {
  return useQuery<string[]>({
    queryKey: MACHINE_QUERY_KEYS.attachmentTypes,
    queryFn: () => machineService.getAttachmentTypes(),
    staleTime: 1000 * 60 * 60,
    enabled,
  });
};

export const useGetMachineStatuses = (enabled = true) => {
  return useQuery<string[]>({
    queryKey: MACHINE_QUERY_KEYS.statuses,
    queryFn: () => machineService.getMachineStatuses(),
    staleTime: 1000 * 60 * 60, // 1 hour
    enabled,
  });
};

export const useGetMachinesByClassification = (
  classificationId: number | string | null,
  params?: Partial<MachinePageRequest>
) => {
  return useQuery<Machine[]>({
    queryKey: MACHINE_QUERY_KEYS.byClassification(classificationId || "", params),
    queryFn: () =>
      classificationId
        ? machineService.getMachineListByClassification(classificationId, params)
        : [],
    enabled: Boolean(classificationId),
    staleTime: 1000 * 60 * 3,
  });
};

export const useGetMachinesByModel = (
  modelId: number | string | null,
  params?: Partial<MachinePageRequest>
) => {
  return useQuery<Machine[]>({
    queryKey: MACHINE_QUERY_KEYS.byModel(modelId || "", params),
    queryFn: () =>
      modelId ? machineService.getMachineListByModel(modelId, params) : [],
    enabled: Boolean(modelId),
    staleTime: 1000 * 60 * 3,
  });
};

export const useGetMachineImage = (id: number | string | null) => {
  return useQuery<MachineImageResponse | null>({
    queryKey: MACHINE_QUERY_KEYS.image(id || ""),
    queryFn: () => (id ? machineService.getMachineImage(id) : null),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 3,
  });
};
