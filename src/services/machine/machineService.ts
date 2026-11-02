import { apiClient } from "@/services/api/apiClient";
import {
  Machine,
  CreateMachinePayload,
  MachinePageRequest,
} from "@/types/machine";

export interface PagedResult<T> {
  result?: T[];
  content?: T[];
  apiPageRequest?: any;
}

function extractList<T>(data: any): T[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.result)) return data.result;
  if (data && Array.isArray(data.content)) return data.content;
  return [];
}

const defaultPageRequest: MachinePageRequest = {
  pageNumber: 0,
  pageSize: 20,
  sortBy: null,
  sortDirection: "DESC",
  keyword: null,
};

export const machineService = {
  getMachineList: async (params?: Partial<MachinePageRequest>): Promise<Machine[]> => {
    try {
      const response = await apiClient<MachinePageRequest, any>(
        {
          method: "POST",
          url: "machine/list",
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<Machine>(response.data);
    } catch {
      return [];
    }
  },

  getMachineListBy: async (
    key: string,
    property: string,
    params?: Partial<MachinePageRequest>
  ): Promise<Machine[]> => {
    try {
      const response = await apiClient<MachinePageRequest, any>(
        {
          method: "POST",
          url: `machine/list/by/${encodeURIComponent(key)}/${encodeURIComponent(property)}`,
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<Machine>(response.data);
    } catch {
      return [];
    }
  },

  getMachineListByClassification: async (
    id: number | string,
    params?: Partial<MachinePageRequest>
  ): Promise<Machine[]> => {
    try {
      const response = await apiClient<MachinePageRequest, any>(
        {
          method: "POST",
          url: `machine/list/by/classification/${id}`,
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<Machine>(response.data);
    } catch {
      return [];
    }
  },

  getMachineListBySubClassification: async (
    id: number | string,
    params?: Partial<MachinePageRequest>
  ): Promise<Machine[]> => {
    try {
      const response = await apiClient<MachinePageRequest, any>(
        {
          method: "POST",
          url: `machine/list/by/sub-classification/${id}`,
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<Machine>(response.data);
    } catch {
      return [];
    }
  },

  getMachineListByModel: async (
    id: number | string,
    params?: Partial<MachinePageRequest>
  ): Promise<Machine[]> => {
    try {
      const response = await apiClient<MachinePageRequest, any>(
        {
          method: "POST",
          url: `machine/list/by/model/${id}`,
          data: { ...defaultPageRequest, ...params },
        },
        true
      );
      return extractList<Machine>(response.data);
    } catch {
      return [];
    }
  },

  getMachineDetail: async (id: number | string): Promise<Machine | null> => {
    try {
      const response = await apiClient<any, Machine>(
        {
          method: "POST",
          url: `machine/detail/${id}`,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
        true
      );
      return response.data || null;
    } catch {
      return null;
    }
  },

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

  approveMachine: async (id: number | string): Promise<Machine> => {
    const response = await apiClient<any, Machine>(
      {
        method: "POST",
        url: `machine/approve/${id}`,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
      true
    );
    return response.data;
  },

  updateMachineProperty: async (
    id: number | string,
    property: string,
    value: string
  ): Promise<Machine> => {
    const response = await apiClient<any, Machine>(
      {
        method: "POST",
        url: `machine/update/${id}/${encodeURIComponent(property)}/${encodeURIComponent(value)}`,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
      true
    );
    return response.data;
  },

  updateMachineRegistration: async (
    id: number | string,
    status: string
  ): Promise<Machine> => {
    const response = await apiClient<any, Machine>(
      {
        method: "POST",
        url: `machine/update/registration/${id}/${encodeURIComponent(status)}`,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
      true
    );
    return response.data;
  },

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

  getMachineProperties: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "machine/list/properties",
        },
        true
      );
      return extractList<string>(response.data);
    } catch {
      return [
        "license",
        "currentStatus",
        "activeLocation",
        "description",
        "yearManufactured",
        "manufacturer",
        "model",
        "registrationStatus",
        "type",
        "owner",
      ];
    }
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
};
