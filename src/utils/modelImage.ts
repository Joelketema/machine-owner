/**
 * Utility to resolve model images from the public directory by slug.
 */

export const KNOWN_MODEL_SLUGS = new Set([
  "bobcat-e20",
  "bobcat-e35",
  "bobcat-e50",
  "caterpillar-301-7-cr",
  "caterpillar-302-cr",
  "caterpillar-303-cr",
  "caterpillar-305-cr",
  "caterpillar-320-gc",
  "caterpillar-320",
  "caterpillar-323",
  "caterpillar-336",
  "caterpillar-340",
  "caterpillar-m315",
  "caterpillar-m317",
  "caterpillar-m320",
  "develon-dx225lc-7",
  "develon-dx300lc-7",
  "develon-dx360lc-7",
  "hitachi-zx150w-7",
  "hitachi-zx180w-7",
  "hitachi-zx200-5g",
  "hitachi-zx210lc-6",
  "hitachi-zx220w-7",
  "hitachi-zx225us-7",
  "hitachi-zx350lc-7",
  "hyundai-hx220a",
  "hyundai-hx300a",
  "hyundai-hx350a",
  "jcb-js145w",
  "jcb-js175w",
  "kobelco-sk200-10",
  "kobelco-sk210lc-10",
  "kobelco-sk350lc-10",
  "komatsu-pc200-8",
  "komatsu-pc210-10",
  "komatsu-pc220lc-12",
  "komatsu-pc220lci-12",
  "komatsu-pc30mr-5",
  "komatsu-pc350lc-11",
  "komatsu-pw148-11",
  "komatsu-pw160-11",
  "komatsu-pw180-11",
  "kubota-kx018-4",
  "kubota-kx027-4",
  "kubota-kx040-4",
  "liugong-922e",
  "liugong-925e",
  "liugong-936e",
  "sany-sy215c",
  "sany-sy235c",
  "sany-sy365h",
  "volvo-ce-ec200e",
  "volvo-ce-ec220e",
  "volvo-ce-ec250e",
  "volvo-ce-ec300e",
  "volvo-ce-ew160e",
  "volvo-ce-ew180e",
  "volvo-ce-ew220e",
  "xcmg-xe215c",
  "xcmg-xe225dn",
  "xcmg-xe370ca",
]);

/**
 * Returns the public image path for a given model slug only if a matching
 * image file exists in the public directory; otherwise returns null.
 */
export function getModelImageUrl(slug?: string | null): string | null {
  if (!slug) return null;
  const cleanSlug = slug.toLowerCase().trim().replace(/_/g, "-");
  if (KNOWN_MODEL_SLUGS.has(cleanSlug)) {
    return `/${cleanSlug}.png`;
  }
  return null;
}
