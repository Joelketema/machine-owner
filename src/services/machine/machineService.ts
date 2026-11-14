import { apiClient } from "@/services/api/apiClient";
import {
  Machine,
  CreateMachinePayload,
  MachinePageRequest,
  MachineImageResponse,
} from "@/types/machine";

/**
 * Path value for machine/update/{id}/{property}/{value}. Every value is a string; a list
 * (attachments) goes as plain comma-separated items. Each item is encoded but the commas
 * are kept literal, so the backend receives e.g. MACHINE_BUCKETS,MACHINE_SAFETY.
 */
const updateValue = (property: string, value: string): string =>
  property.trim() === "attachments"
    ? value
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
        .map(encodeURIComponent)
        .join(",")
    : encodeURIComponent(value.trim());

function extractList<T>(data: any): T[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.result)) return data.result;
  if (data && Array.isArray(data.content)) return data.content;
  return [];
}

function extractItem<T>(data: any): T | null {
  if (!data) return null;
  if (data && typeof data === "object" && !Array.isArray(data)) {
    if (data.result && typeof data.result === "object" && !Array.isArray(data.result)) {
      return data.result;
    }
    return data;
  }
  return null;
}

export const machineService = {
  // GET /machine/list
  getMachineList: async (params?: Partial<MachinePageRequest>): Promise<Machine[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "machine/list",
          params,
        },
        true
      );
      return extractList<Machine>(response.data);
    } catch {
      return [];
    }
  },

  // GET /machine/detail/{id}
  getMachineDetail: async (id: number | string): Promise<Machine | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `machine/detail/${id}`,
        },
        true
      );
      return extractItem<Machine>(response.data);
    } catch {
      return null;
    }
  },

  // POST /machine/create
  createMachine: async (payload: CreateMachinePayload): Promise<Machine> => {
    const response = await apiClient<CreateMachinePayload, Machine>(
      {
        method: "POST",
        url: "machine/create",
        data: payload,
      },
      true
    );
    return response.data;
  },

  // GET /machine/update/{id}/{property}/{value}
  updateMachineProperty: async (
    id: number | string,
    property: string,
    value: string
  ): Promise<Machine> => {
    const cleanProp = encodeURIComponent(property.trim());
    const cleanVal = updateValue(property, value);
    const response = await apiClient<null, Machine>(
      {
        method: "GET",
        url: `machine/update/${id}/${cleanProp}/${cleanVal}`,
      },
      true
    );
    return response.data;
  },

  // GET /machine/update/status/{id}/{status}
  updateMachineStatus: async (
    id: number | string,
    status: string
  ): Promise<Machine> => {
    const cleanStatus = encodeURIComponent(status.trim());
    const response = await apiClient<null, Machine>(
      {
        method: "GET",
        url: `machine/update/status/${id}/${cleanStatus}`,
      },
      true
    );
    return response.data;
  },

  // POST /machine/delete/{id}
  deleteMachine: async (id: number | string): Promise<any> => {
    const response = await apiClient<any, any>(
      {
        method: "POST",
        url: `machine/delete/${id}`,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
      true
    );
    return response.data;
  },

  // GET /machine/list/properties
  getMachineProperties: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "machine/list/properties",
        },
        true
      );
      const list = extractList<string>(response.data);
      if (list.length > 0) return list;
      return [
        "license",
        "currentStatus",
        "activeLocation",
        "description",
        "yearManufactured",
        "manufacturer",
        "model",
        "type",
      ];
    } catch {
      return [
        "license",
        "currentStatus",
        "activeLocation",
        "description",
        "yearManufactured",
        "manufacturer",
        "model",
        "type",
      ];
    }
  },

  // GET /machine/list/statuses
  // GET /machine/list/attachments: the attachment types a machine can carry.
  getAttachmentTypes: async (): Promise<string[]> => {
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: "machine/list/attachments",
      },
      true
    );
    return extractList<string>(response.data).filter((a) => typeof a === "string" && a.trim() !== "");
  },

  getMachineStatuses: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "machine/list/statuses",
        },
        true
      );
      const list = extractList<string>(response.data);
      if (list.length > 0) return list;
      return ["AVAILABLE", "RENTED", "MAINTENANCE", "UNAVAILABLE"];
    } catch {
      return ["AVAILABLE", "RENTED", "MAINTENANCE", "UNAVAILABLE"];
    }
  },


  // GET /machine/image/{id}
  getMachineImage: async (id: number | string): Promise<MachineImageResponse | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `machine/image/${id}`,
        },
        true
      );
      if (response.data && typeof response.data === "object" && response.data.content) {
        return response.data as MachineImageResponse;
      }
      return null;
    } catch {
      return null;
    }
  },

  // POST /machine/image/{id}/upload
  uploadMachineImage: async (id: number | string, file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient<FormData, any>(
      {
        method: "POST",
        url: `machine/image/${id}/upload`,
        data: formData,
      },
      true
    );
    return response.data;
  },

  // GET /machine/image/{id}/delete
  deleteMachineImage: async (id: number | string): Promise<any> => {
    const response = await apiClient<null, any>(
      {
        method: "GET",
        url: `machine/image/${id}/delete`,
      },
      true
    );
    return response.data;
  },

  // Compatibility helpers
  getMachineListByClassification: async (
    classificationId: number | string,
    params?: Partial<MachinePageRequest>
  ): Promise<Machine[]> => {
    const all = await machineService.getMachineList(params);
    return all.filter(
      (m: any) =>
        String(m.classificationId || m.classification?.id) === String(classificationId)
    );
  },

  getMachineListByModel: async (
    modelId: number | string,
    params?: Partial<MachinePageRequest>
  ): Promise<Machine[]> => {
    const all = await machineService.getMachineList(params);
    return all.filter(
      (m: any) => String(m.modelId || m.model?.id) === String(modelId)
    );
  },
};
