import { getModelImageUrl } from "@/utils/modelImage";

/** Sub-category pictures in public/{slug}.png (same set as fetann.com). */
const SUB_SLUGS = new Set([
  "amphibious-excavator",
  "angle-dozer",
  "articulated-dump-truck",
  "articulated-motor-grader",
  "backhoe-loader",
  "bottom-dump-truck",
  "chain-trencher",
  "closed-bowl-scraper",
  "coal-dozer",
  "compact-grader",
  "compact-track-loader",
  "compact-wheel-loader",
  "crawler-dozer",
  "crawler-excavator",
  "demolition-excavator",
  "dragline-excavator",
  "elevating-scraper",
  "heavy-duty-grader",
  "hydraulic-shovel",
  "large-mining-dozer",
  "large-wheel-loader",
  "long-reach-excavator",
  "material-handler-excavator",
  "medium-wheel-loader",
  "micro-excavator",
  "micro-trencher",
  "mini-dozer",
  "mini-dump-truck",
  "mini-excavator",
  "mining-dump-truck",
  "mining-grader",
  "mining-wheel-loader",
  "motor-grader",
  "motor-scraper",
  "off-highway-dump-truck",
  "open-bowl-scraper",
  "push-dozer",
  "rear-dump-truck",
  "rigid-dump-truck",
  "rock-trencher",
  "side-dump-truck",
  "single-engine-scraper",
  "site-dumper",
  "skid-steer-loader",
  "small-wheel-loader",
  "suction-excavator",
  "swamp-dozer",
  "towed-scraper",
  "track-loader",
  "twin-engine-scraper",
  "underground-dump-truck",
  "underground-loader",
  "walk-behind-trencher",
  "wheel-dozer",
  "wheel-excavator",
  "wheel-trencher",
  // Four wheel drive
  "pick-up",
  "suv",
  // Tanker and special purpose
  "water-shower",
]);

/** Category pictures in public/{type}.png, keyed by the classification "type" (e.g. DUMP_TRUCKS). */
const TYPE_IMAGES = new Set([
  "asphalt_pavers", "batching_plants", "boring_machines", "concrete_mixers", "concrete_pumps", "cranes", "crushers",
  "demolition_excavators", "dozers", "drilling_rigs", "dump_trucks", "excavators", "forklifts", "graders", "loaders",
  "milling_machines", "pile_drivers", "road_reclaimers", "rollers_compactors", "scrapers", "telehandlers", "trenchers",
  "four_wheel_drive", "tanker_and_special_purpose",
]);

/** "Crawler Excavator | EXCAVATORS" -> "crawler-excavator" */
export const toSlug = (raw?: string | null) =>
  (raw || "").split("|")[0].trim().toLowerCase().replace(/×/g, "x").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

type Named = { name?: string | null; slug?: string | null; [key: string]: any } | null | undefined;

export const subClassificationImageUrl = (sub: Named): string | null => {
  const slug = toSlug(sub?.slug || sub?.name);
  return slug && SUB_SLUGS.has(slug) ? `/${slug}.png` : null;
};

export const classificationImageUrl = (classification: Named): string | null => {
  const type = String(classification?.type || "").trim().toLowerCase();
  if (type && TYPE_IMAGES.has(type)) return `/${type}.png`;
  const byName = toSlug(classification?.name).replace(/-/g, "_");
  return byName && TYPE_IMAGES.has(byName) ? `/${byName}.png` : null;
};

/**
 * Picture for a requested machine: the model's own picture, else the sub-category's, else the category's.
 * Returns null when none of them has a picture.
 */
export const requestItemImageUrl = (item?: { machineModel?: Named; subClassification?: Named } | null): string | null => {
  const model = item?.machineModel;
  const sub = item?.subClassification || model?.subClassificationDto;
  const classification = sub?.classification;
  return (
    getModelImageUrl(model?.slug || toSlug(model?.name)) ||
    subClassificationImageUrl(sub) ||
    subClassificationImageUrl(model?.subClassificationDto) ||
    classificationImageUrl(classification) ||
    classificationImageUrl(model?.subClassificationDto?.classification)
  );
};
