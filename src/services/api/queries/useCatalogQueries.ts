import { useQuery } from "@tanstack/react-query";
import { classificationService } from "@/services/classification/classificationService";
import {
  MachineClassification,
  MachineSubClassification,
  Manufacturer,
  MachineModel,
} from "@/types";

export const CATALOG_QUERY_KEYS = {
  classifications: ["classifications"] as const,
  classificationDetail: (id: string | number) => ["classification", String(id)] as const,
  subClassifications: ["subClassifications"] as const,
  subClassificationDetail: (id: string | number) => ["subClassification", String(id)] as const,
  manufacturers: ["manufacturers"] as const,
  machineModelTypes: ["machineModelTypes"] as const,
  machineModels: ["machineModels"] as const,
  machineModelsByType: (type: string) => ["machineModels", "byType", type] as const,
  machineModelsByClassification: (id: string | number) => ["machineModels", "byClassification", String(id)] as const,
};

// 1. Hook for list of machine classifications
export const useGetClassifications = () => {
  return useQuery<MachineClassification[]>({
    queryKey: CATALOG_QUERY_KEYS.classifications,
    queryFn: () => classificationService.getClassifications(),
    staleTime: 1000 * 60 * 10, // 10 minutes cache
  });
};

// 2. Hook for classification detail
export const useGetClassificationDetail = (id: string | number | null) => {
  return useQuery<MachineClassification | null>({
    queryKey: CATALOG_QUERY_KEYS.classificationDetail(id || ""),
    queryFn: () => (id ? classificationService.getClassificationDetail(id) : null),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 10,
  });
};

// 3. Hook for list of sub-classifications
export const useGetSubClassifications = () => {
  return useQuery<MachineSubClassification[]>({
    queryKey: CATALOG_QUERY_KEYS.subClassifications,
    queryFn: () => classificationService.getSubClassifications(),
    staleTime: 1000 * 60 * 10,
  });
};

// 4. Hook for sub-classification detail
export const useGetSubClassificationDetail = (id: string | number | null) => {
  return useQuery<MachineSubClassification | null>({
    queryKey: CATALOG_QUERY_KEYS.subClassificationDetail(id || ""),
    queryFn: () => (id ? classificationService.getSubClassificationDetail(id) : null),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 10,
  });
};

// 5. Hook for list of manufacturers
export const useGetManufacturers = () => {
  return useQuery<Manufacturer[]>({
    queryKey: CATALOG_QUERY_KEYS.manufacturers,
    queryFn: () => classificationService.getManufacturers(),
    staleTime: 1000 * 60 * 15,
  });
};

// 6. Hook for machine model types
export const useGetMachineModelTypes = () => {
  return useQuery<string[]>({
    queryKey: CATALOG_QUERY_KEYS.machineModelTypes,
    queryFn: () => classificationService.getMachineModelTypes(),
    staleTime: 1000 * 60 * 30,
  });
};

// 7. Hook for machine models with dynamic type/classification filter
export const useGetMachineModels = (typeFilter: string = "all", classificationFilter: string = "all") => {
  return useQuery<MachineModel[]>({
    queryKey: ["machineModels", { typeFilter, classificationFilter }],
    queryFn: async () => {
      if (typeFilter !== "all") {
        return classificationService.getModelsByMachineType(typeFilter);
      }
      if (classificationFilter !== "all") {
        return classificationService.getModelsByClassification(classificationFilter);
      }
      return classificationService.getMachineModels();
    },
    staleTime: 1000 * 60 * 10,
  });
};
