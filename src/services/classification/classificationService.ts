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
  if (Array.isArray(resData.result)) return resData.result;
  if (Array.isArray(resData.content)) return resData.content;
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
  if (resData.result && typeof resData.result === "object" && !Array.isArray(resData.result)) {
    return resData.result;
  }
  if (resData.data && typeof resData.data === "object" && !Array.isArray(resData.data)) {
    return resData.data;
  }
  if (typeof resData === "object" && !Array.isArray(resData)) {
    return resData;
  }
  return null;
}

const UPPERCASE_BRANDS = new Set([
  "JCB",
  "XCMG",
  "SDLG",
  "CAT",
  "FAW",
  "MAN",
  "CASE",
  "SANY",
  "HOWO",
  "BYD",
  "JAC",
  "DAF",
  "BMC",
  "NPK",
  "CRCHI",
]);

const CANONICAL_BRAND_MAP: Record<string, string> = {
  // Product lines that appear where the brand should be: show the maker instead.
  howo: "Sinotruk",
  sinotruk: "Sinotruk",
  mercedes: "Mercedes-Benz",
  caterpillar: "Caterpillar",
  cat: "Caterpillar",
  "volvo ce": "Volvo CE",
  "volvo-ce": "Volvo CE",
  volvo: "Volvo CE",
  komatsu: "Komatsu",
  hitachi: "Hitachi",
  liebherr: "Liebherr",
  hyundai: "Hyundai",
  kobelco: "Kobelco",
  kubota: "Kubota",
  bobcat: "Bobcat",
  develon: "Develon",
  doosan: "Doosan",
  liugong: "LiuGong",
  sany: "Sany",
  xcmg: "XCMG",
  jcb: "JCB",
  sdlg: "SDLG",
  shantui: "Shantui",
  zoomlion: "Zoomlion",
  bomag: "Bomag",
  dynapac: "Dynapac",
  hamm: "Hamm",
  wirtgen: "Wirtgen",
  vogele: "Vögele",
  tadano: "Tadano",
  grove: "Grove",
  terex: "Terex",
  manitou: "Manitou",
  "john deere": "John Deere",
  "john-deere": "John Deere",
  "new holland": "New Holland",
  "new-holland": "New Holland",
  "mercedes benz": "Mercedes-Benz",
  "mercedes-benz": "Mercedes-Benz",
  sinotruk: "Sinotruk",
};

function formatBrandName(raw?: string | null): string {
  if (!raw) return "";
  const cleaned = raw
    .replace(/\b(inc\.?|ltd\.?|group|corp\.?|corporation|machinery|construction|equipment)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";

  const lower = cleaned.toLowerCase();
  if (CANONICAL_BRAND_MAP[lower]) {
    return CANONICAL_BRAND_MAP[lower];
  }
  const upper = cleaned.toUpperCase();
  if (UPPERCASE_BRANDS.has(upper)) {
    return upper;
  }

  return cleaned
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((word) => {
      const wUpper = word.toUpperCase();
      if (UPPERCASE_BRANDS.has(wUpper) || wUpper === "CE") return wUpper;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

export function extractManufacturerFromModel(item: any): string {
  if (!item) return "Other";

  // 1. Explicit manufacturer field
  const direct = item.manufacturer?.name || item.manufacturerName;
  if (direct && typeof direct === "string" && direct.trim() && direct.trim().toUpperCase() !== "OEM") {
    return formatBrandName(direct);
  }

  // 2. Pipe-delimited model name: e.g. "320 GC | Crawler Excavator | CATERPILLAR"
  if (item.name && typeof item.name === "string" && item.name.includes("|")) {
    const parts = item.name.split("|").map((p: string) => p.trim()).filter(Boolean);
    if (parts.length >= 3) {
      const candidate = formatBrandName(parts[parts.length - 1]);
      if (candidate) return candidate;
    }
  }

  // 3. Slug prefix: e.g. "caterpillar-120", "volvo-ce-ec200e"
  if (item.slug && typeof item.slug === "string") {
    const slugLower = item.slug.toLowerCase().trim();
    const multiWordPrefixes = [
      "volvo-ce",
      "john-deere",
      "new-holland",
      "mercedes-benz",
      "atlas-copco",
      "link-belt",
    ];
    for (const prefix of multiWordPrefixes) {
      if (slugLower.startsWith(`${prefix}-`)) {
        return formatBrandName(prefix);
      }
    }
    const firstSlugPart = slugLower.split("-")[0];
    if (firstSlugPart && firstSlugPart.length >= 2 && !/^\d+$/.test(firstSlugPart)) {
      const formatted = formatBrandName(firstSlugPart);
      if (formatted) return formatted;
    }
  }

  // 4. Description prefix before " - ": e.g. "CATERPILLAR 120 - Motor Grader"
  if (item.description && typeof item.description === "string") {
    const leftSide = item.description.split(" - ")[0].trim();
    const cleanModelName = (item.name || "").split("|")[0].trim();
    if (leftSide && cleanModelName) {
      const idx = leftSide.toLowerCase().indexOf(cleanModelName.toLowerCase());
      if (idx > 0) {
        const prefix = leftSide.slice(0, idx).trim();
        const formatted = formatBrandName(prefix);
        if (formatted) return formatted;
      }
    }
    const firstWord = leftSide.split(/\s+/)[0];
    if (firstWord && firstWord.length >= 2 && !/^\d+$/.test(firstWord)) {
      const formatted = formatBrandName(firstWord);
      if (formatted) return formatted;
    }
  }

  return "Other";
}

function cleanPipeName(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "";
  return raw.split("|")[0].trim();
}

function normalizeSubClassification(item: any): MachineSubClassification {
  if (!item) return item;
  return {
    ...item,
    name: cleanPipeName(item.name) || item.name,
    classificationId: item.classification?.id || item.classificationId,
    classificationName: cleanPipeName(item.classification?.name || item.classificationName),
  };
}

function normalizeModel(item: any): MachineModel {
  if (!item) return item;
  const subClass = item.subClassificationDto;
  const classification = subClass?.classification;

  const manufacturerName = extractManufacturerFromModel(item);

  const rawClassName =
    classification?.name ||
    item.classificationName ||
    subClass?.name ||
    item.subClassificationName ||
    (typeof item.description === "string" && item.description.includes(" - ")
      ? item.description.split(" - ").slice(1).join(" - ").trim()
      : "") ||
    classification?.type ||
    item.machineType ||
    "General";

  const classificationName = cleanPipeName(rawClassName) || "General";
  const subClassificationName = cleanPipeName(subClass?.name || item.subClassificationName);
  const cleanName = cleanPipeName(item.name) || item.name;

  return {
    ...item,
    name: cleanName,
    machineType: classification?.type || item.machineType || "General",
    classificationId: classification?.id || item.classificationId || subClass?.id,
    classificationName,
    subClassificationId: subClass?.id || item.subClassificationId,
    subClassificationName,
    manufacturerName,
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
      return extractArray<MachineClassification>(response.data, ["classifications"]);
    } catch {
      return [];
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
      return extractItem<MachineClassification>(response.data);
    } catch {
      return null;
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
      const list = extractArray<MachineSubClassification>(response.data, [
        "subClassifications",
        "sub_classifications",
      ]);
      return list.map(normalizeSubClassification);
    } catch {
      return [];
    }
  },

  // 4. GET /machine/sub-classification/detail/{id}
  getSubClassificationDetail: async (
    id: string | number
  ): Promise<MachineSubClassification | null> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `machine/sub-classification/detail/${id}`,
        },
        true
      );
      const detail = extractItem<MachineSubClassification>(response.data);
      return detail ? normalizeSubClassification(detail) : null;
    } catch {
      return null;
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
      return extractArray<Manufacturer>(response.data, ["manufacturers"]);
    } catch {
      return [];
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
      return list.map(normalizeModel);
    } catch {
      return [];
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
      return extractArray<string>(response.data, ["types"]);
    } catch {
      return [];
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
      return list.map(normalizeModel);
    } catch {
      return [];
    }
  },

  // 9. GET /machine/model/list/by-classification/{classificationId}
  getModelsByClassification: async (
    classificationId: string | number
  ): Promise<MachineModel[]> => {
    try {
      const response = await apiClient<null, any>(
        {
          method: "GET",
          url: `machine/model/list/by-classification/${classificationId}`,
        },
        true
      );
      const list = extractArray<MachineModel>(response.data, ["models"]);
      return list.map(normalizeModel);
    } catch {
      return [];
    }
  },
};
