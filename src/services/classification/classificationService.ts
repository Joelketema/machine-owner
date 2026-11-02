import { apiClient } from "../api/apiClient";
import {
  MachineClassification,
  MachineSubClassification,
  Manufacturer,
  MachineModel,
} from "@/types";

function extractArray<T>(resData: any, keys: string[] = []): T[] {
  if (!resData) return [];
  if (Array.isArray(resData)) return resData;
  if (Array.isArray(resData.body)) return resData.body;
  if (Array.isArray(resData.data)) return resData.data;
  if (Array.isArray(resData.items)) return resData.items;
  for (const k of keys) {
    if (Array.isArray(resData[k])) return resData[k];
  }
  return [];
}

function extractItem<T>(resData: any): T | null {
  if (!resData) return null;
  if (resData.body && typeof resData.body === "object" && !Array.isArray(resData.body)) {
    return resData.body;
  }
  if (resData.data && typeof resData.data === "object" && !Array.isArray(resData.data)) {
    return resData.data;
  }
  if (typeof resData === "object" && !Array.isArray(resData)) {
    return resData;
  }
  return null;
}

// Fallback catalog in case backend endpoint is undergoing maintenance or offline
const MOCK_CLASSIFICATIONS: MachineClassification[] = [
  {
    id: 1,
    name: "Hydraulic Crawler Excavator",
    type: "Earthmoving",
    fuelType: "Diesel",
    fuelConsumptionHourly: 18.5,
    speedInKmh: 5.5,
    heightInMeter: 3.1,
    lengthInMeter: 9.5,
    weight: 22,
    description: "Heavy-duty tracked excavator for trenching, foundation digging, and mass earthmoving operations.",
    availableQty: 14,
  },
  {
    id: 2,
    name: "Wheel Loader",
    type: "Earthmoving",
    fuelType: "Diesel",
    fuelConsumptionHourly: 15.0,
    speedInKmh: 38,
    heightInMeter: 3.4,
    lengthInMeter: 8.2,
    weight: 18,
    description: "Articulated front wheel loader for moving bulk materials, aggregate stockpiles, and loadout operations.",
    availableQty: 11,
  },
  {
    id: 3,
    name: "Rough Terrain Mobile Crane",
    type: "Lifting",
    fuelType: "Diesel",
    fuelConsumptionHourly: 22.0,
    speedInKmh: 45,
    heightInMeter: 3.8,
    lengthInMeter: 12.8,
    weight: 48,
    description: "High-capacity rough terrain telescopic boom crane with off-road 4WD and crab steering.",
    availableQty: 6,
  },
  {
    id: 4,
    name: "Motor Grader",
    type: "Roadwork",
    fuelType: "Diesel",
    fuelConsumptionHourly: 16.2,
    speedInKmh: 42,
    heightInMeter: 3.3,
    lengthInMeter: 9.8,
    weight: 16,
    description: "Precision grading machine with 14ft moldboard for civil road construction and finish leveling.",
    availableQty: 8,
  },
  {
    id: 5,
    name: "Articulated Dump Truck (ADT)",
    type: "Hauling",
    fuelType: "Diesel",
    fuelConsumptionHourly: 24.5,
    speedInKmh: 52,
    heightInMeter: 3.7,
    lengthInMeter: 10.5,
    weight: 28,
    description: "All-terrain six-wheel drive articulated hauler with 30-ton payload capacity.",
    availableQty: 9,
  },
];

const MOCK_SUB_CLASSIFICATIONS: MachineSubClassification[] = [
  {
    id: 101,
    name: "20-Ton Standard Boom Crawler",
    classificationId: 1,
    classificationName: "Hydraulic Crawler Excavator",
    description: "Standard reach 5.7m boom with 2.9m stick and 1.2m³ rock bucket.",
  },
  {
    id: 102,
    name: "35-Ton Long Reach Excavator",
    classificationId: 1,
    classificationName: "Hydraulic Crawler Excavator",
    description: "Extended 16m high-reach boom suited for dredging, slope profiling, and deep excavation.",
  },
  {
    id: 201,
    name: "Medium 3.5m³ Wheel Loader",
    classificationId: 2,
    classificationName: "Wheel Loader",
    description: "High breakout force bucket with auto ride control and scale weighing system.",
  },
  {
    id: 301,
    name: "50-Ton 4-Axle Rough Terrain Crane",
    classificationId: 3,
    classificationName: "Rough Terrain Mobile Crane",
    description: "4-section telescopic boom reaching up to 43 meters with dual winch systems.",
  },
  {
    id: 401,
    name: "14ft All-Wheel-Drive Grader",
    classificationId: 4,
    classificationName: "Motor Grader",
    description: "Equipped with automated cross-slope controls and rear multi-shank ripper.",
  },
];

const MOCK_MANUFACTURERS: Manufacturer[] = [
  {
    id: 1,
    name: "Caterpillar Inc.",
    country: "United States",
    logo_url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=100&auto=format&fit=crop&q=80",
    description: "Global manufacturer of construction and mining equipment, diesel and natural gas engines.",
    website: "https://www.caterpillar.com",
  },
  {
    id: 2,
    name: "Komatsu Ltd.",
    country: "Japan",
    logo_url: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=100&auto=format&fit=crop&q=80",
    description: "Japanese multinational corporation that manufactures construction, mining, and forestry equipment.",
    website: "https://www.komatsu.com",
  },
  {
    id: 3,
    name: "Liebherr Group",
    country: "Germany",
    logo_url: "https://images.unsplash.com/photo-1581092162384-8987c1d64718?w=100&auto=format&fit=crop&q=80",
    description: "European equipment manufacturer specialized in heavy cranes, earthmoving, and mining machines.",
    website: "https://www.liebherr.com",
  },
  {
    id: 4,
    name: "Volvo Construction Equipment",
    country: "Sweden",
    logo_url: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=100&auto=format&fit=crop&q=80",
    description: "Premium manufacturer of articulated haulers, wheel loaders, and excavators.",
    website: "https://www.volvoce.com",
  },
  {
    id: 5,
    name: "Hitachi Construction Machinery",
    country: "Japan",
    logo_url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=100&auto=format&fit=crop&q=80",
    description: "Specialist in hydraulic excavation machinery, wheel loaders, and recycling machines.",
    website: "https://www.hitachicm.com",
  },
];

const MOCK_MODELS: MachineModel[] = [
  {
    id: 1,
    name: "CAT 320 GC",
    machineType: "Earthmoving",
    classificationId: 1,
    classificationName: "Hydraulic Crawler Excavator",
    subClassificationId: 101,
    manufacturerId: 1,
    manufacturerName: "Caterpillar Inc.",
    modelYear: 2023,
    specifications: { operatingWeight: "20,500 kg", enginePower: "107 kW / 143 hp", maxDigDepth: "6.72 m" },
  },
  {
    id: 2,
    name: "Komatsu PC210LC-11",
    machineType: "Earthmoving",
    classificationId: 1,
    classificationName: "Hydraulic Crawler Excavator",
    subClassificationId: 101,
    manufacturerId: 2,
    manufacturerName: "Komatsu Ltd.",
    modelYear: 2022,
    specifications: { operatingWeight: "22,990 kg", enginePower: "123 kW / 165 hp", maxDigDepth: "6.62 m" },
  },
  {
    id: 3,
    name: "Volvo L150H",
    machineType: "Earthmoving",
    classificationId: 2,
    classificationName: "Wheel Loader",
    subClassificationId: 201,
    manufacturerId: 4,
    manufacturerName: "Volvo Construction Equipment",
    modelYear: 2024,
    specifications: { bucketCapacity: "3.5 m³", staticTippingLoad: "16,400 kg", enginePower: "220 kW" },
  },
  {
    id: 4,
    name: "Liebherr LRT 1090-2.1",
    machineType: "Lifting",
    classificationId: 3,
    classificationName: "Rough Terrain Mobile Crane",
    subClassificationId: 301,
    manufacturerId: 3,
    manufacturerName: "Liebherr Group",
    modelYear: 2023,
    specifications: { maxLiftCapacity: "90 t", maxHoistHeight: "50 m", maxRadius: "44 m" },
  },
  {
    id: 5,
    name: "CAT 140 AWD",
    machineType: "Roadwork",
    classificationId: 4,
    classificationName: "Motor Grader",
    subClassificationId: 401,
    manufacturerId: 1,
    manufacturerName: "Caterpillar Inc.",
    modelYear: 2022,
    specifications: { bladeWidth: "4.2 m", operatingWeight: "19,135 kg", netPower: "147 kW" },
  },
];

function normalizeSubClassification(item: any): MachineSubClassification {
  if (!item) return item;
  return {
    ...item,
    classificationId: item.classification?.id || item.classificationId,
    classificationName: item.classification?.name || item.classificationName,
  };
}

function normalizeModel(item: any): MachineModel {
  if (!item) return item;
  const subClass = item.subClassificationDto;
  const classification = subClass?.classification;

  let manufacturerName = item.manufacturerName;
  if (!manufacturerName && item.name && typeof item.name === "string" && item.name.includes("|")) {
    const parts = item.name.split("|").map((p: string) => p.trim());
    if (parts.length >= 3) {
      manufacturerName = parts[parts.length - 1];
    }
  }

  return {
    ...item,
    machineType: classification?.type || item.machineType || "General",
    classificationId: classification?.id || item.classificationId,
    classificationName: classification?.name || item.classificationName,
    subClassificationId: subClass?.id || item.subClassificationId,
    subClassificationName: subClass?.name || item.subClassificationName,
    manufacturerName: manufacturerName || "OEM",
  };
}

export const classificationService = {
  // 1. GET /machine/list/classification
  getClassifications: async (): Promise<MachineClassification[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "machine/list/classification",
        },
        true
      );
      const list = extractArray<MachineClassification>(response.data, ["classifications"]);
      if (list.length > 0) return list;
      return MOCK_CLASSIFICATIONS;
    } catch {
      return MOCK_CLASSIFICATIONS;
    }
  },

  // 2. GET /machine/classification/detail/{id}
  getClassificationDetail: async (id: string | number): Promise<MachineClassification | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `machine/classification/detail/${id}`,
        },
        true
      );
      const detail = extractItem<MachineClassification>(response.data);
      if (detail) return detail;
      const found = MOCK_CLASSIFICATIONS.find((c) => String(c.id) === String(id));
      return found || null;
    } catch {
      const found = MOCK_CLASSIFICATIONS.find((c) => String(c.id) === String(id));
      return found || null;
    }
  },

  // 3. GET /machine/list/sub-classification
  getSubClassifications: async (): Promise<MachineSubClassification[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "machine/list/sub-classification",
        },
        true
      );
      const list = extractArray<MachineSubClassification>(response.data, ["subClassifications", "sub_classifications"]);
      if (list.length > 0) return list.map(normalizeSubClassification);
      return MOCK_SUB_CLASSIFICATIONS.map(normalizeSubClassification);
    } catch {
      return MOCK_SUB_CLASSIFICATIONS.map(normalizeSubClassification);
    }
  },

  // 4. GET /machine/sub-classification/detail/{id}
  getSubClassificationDetail: async (id: string | number): Promise<MachineSubClassification | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `machine/sub-classification/detail/${id}`,
        },
        true
      );
      const detail = extractItem<MachineSubClassification>(response.data);
      if (detail) return normalizeSubClassification(detail);
      const found = MOCK_SUB_CLASSIFICATIONS.find((s) => String(s.id) === String(id));
      return found ? normalizeSubClassification(found) : null;
    } catch {
      const found = MOCK_SUB_CLASSIFICATIONS.find((s) => String(s.id) === String(id));
      return found ? normalizeSubClassification(found) : null;
    }
  },

  // 5. GET /manufacturer/list
  getManufacturers: async (): Promise<Manufacturer[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "manufacturer/list",
        },
        true
      );
      const list = extractArray<Manufacturer>(response.data, ["manufacturers"]);
      if (list.length > 0) return list;
      return MOCK_MANUFACTURERS;
    } catch {
      return MOCK_MANUFACTURERS;
    }
  },

  // 6. GET /machine/model/list
  getMachineModels: async (): Promise<MachineModel[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "machine/model/list",
        },
        true
      );
      const list = extractArray<MachineModel>(response.data, ["models"]);
      if (list.length > 0) return list.map(normalizeModel);
      return MOCK_MODELS.map(normalizeModel);
    } catch {
      return MOCK_MODELS.map(normalizeModel);
    }
  },

  // 7. GET /machine/model/list/type
  getMachineModelTypes: async (): Promise<string[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: "machine/model/list/type",
        },
        true
      );
      const list = extractArray<string>(response.data, ["types"]);
      if (list.length > 0) return list;
      return ["Earthmoving", "Lifting", "Hauling", "Roadwork", "Concrete", "Compaction"];
    } catch {
      return ["Earthmoving", "Lifting", "Hauling", "Roadwork", "Concrete", "Compaction"];
    }
  },

  // 8. GET /machine/model/list/by-machine-type/{machineType}
  getModelsByMachineType: async (machineType: string): Promise<MachineModel[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `machine/model/list/by-machine-type/${encodeURIComponent(machineType)}`,
        },
        true
      );
      const list = extractArray<MachineModel>(response.data, ["models"]);
      if (list.length > 0) return list.map(normalizeModel);
      return MOCK_MODELS.filter(
        (m) => (m.machineType || "").toLowerCase() === machineType.toLowerCase()
      ).map(normalizeModel);
    } catch {
      return MOCK_MODELS.filter(
        (m) => (m.machineType || "").toLowerCase() === machineType.toLowerCase()
      ).map(normalizeModel);
    }
  },

  // 9. GET /machine/model/list/by-classification/{classificationId}
  getModelsByClassification: async (classificationId: string | number): Promise<MachineModel[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `machine/model/list/by-classification/${classificationId}`,
        },
        true
      );
      const list = extractArray<MachineModel>(response.data, ["models"]);
      if (list.length > 0) return list.map(normalizeModel);
      return MOCK_MODELS.filter(
        (m) => String(m.classificationId) === String(classificationId)
      ).map(normalizeModel);
    } catch {
      return MOCK_MODELS.filter(
        (m) => String(m.classificationId) === String(classificationId)
      ).map(normalizeModel);
    }
  },
};
