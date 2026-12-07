import type { Property } from "@/app/types/properties/property";
import type { AiPropertySearchCriteria, NumericSearchFilter } from "@/services/aiPropertySearch";

function normalizeSearchText(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function matchesNumericFilter(
  actualValue: number | null,
  filter: NumericSearchFilter,
) {
  if (filter.operator === "any") return true;
  if (actualValue === null || filter.value === null) return false;

  switch (filter.operator) {
    case "eq":
      return actualValue === filter.value;
    case "gt":
      return actualValue > filter.value;
    case "gte":
      return actualValue >= filter.value;
    case "lt":
      return actualValue < filter.value;
    case "lte":
      return actualValue <= filter.value;
    case "between":
      return filter.upperValue !== null &&
        actualValue >= filter.value &&
        actualValue <= filter.upperValue;
  }
}

function describeNumericFilter(
  label: string,
  filter: NumericSearchFilter,
  isPrice = false,
) {
  if (filter.operator === "any" || filter.value === null) return "";
  const value = (amount: number) =>
    isPrice ? `MWK ${amount.toLocaleString()}` : String(amount);

  switch (filter.operator) {
    case "eq": return `${label} = ${value(filter.value)}`;
    case "gt": return `${label} > ${value(filter.value)}`;
    case "gte": return `${label} ≥ ${value(filter.value)}`;
    case "lt": return `${label} < ${value(filter.value)}`;
    case "lte": return `${label} ≤ ${value(filter.value)}`;
    case "between":
      return filter.upperValue === null
        ? ""
        : `${label} ${value(filter.value)}–${value(filter.upperValue)}`;
  }
}

export function selectAiSearchCandidates(
  query: string,
  properties: Property[],
  criteria: AiPropertySearchCriteria,
) {
  const candidateLimit = 80;
  if (properties.length <= candidateLimit) return properties;

  const ignoredWords = new Set([
    "and", "are", "for", "from", "have", "in", "into", "near", "need",
    "the", "that", "this", "with", "want", "looking", "property", "properties",
  ]);
  const terms = normalizeSearchText(query)
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 2 && !ignoredWords.has(term));

  return properties
    .map((property, index) => {
      const listingText = normalizeSearchText(
        [
          property.type,
          property.category,
          property.area,
          property.district,
          property.region,
          property.propertyDesign,
          property.description,
          property.price,
          property.priceValue,
          property.beds,
          property.baths,
          ...property.attributes,
        ].join(" "),
      );
      let score = terms.reduce(
        (total, term) => total + (listingText.includes(term) ? 1 : 0),
        0,
      );

      const listingType = normalizeSearchText(`${property.category} ${property.period}`);
      if (criteria.listingType === "sale") score += listingType.includes("sale") ? 6 : -2;
      if (criteria.listingType === "rent") score += listingType.includes("rent") ? 6 : -2;

      const propertyLocation = normalizeSearchText(
        `${property.area} ${property.location} ${property.district} ${property.region}`,
      );
      if (criteria.location) {
        score += propertyLocation.includes(normalizeSearchText(criteria.location)) ? 6 : -1;
      }

      if (criteria.propertyType) {
        score += normalizeSearchText(property.type).includes(
          normalizeSearchText(criteria.propertyType),
        )
          ? 4
          : -1;
      }

      if (criteria.bedrooms.operator !== "any") {
        score += matchesNumericFilter(
          property.beds > 0 ? property.beds : null,
          criteria.bedrooms,
        ) ? 4 : -1;
      }
      if (criteria.bathrooms.operator !== "any") {
        score += matchesNumericFilter(
          property.baths > 0 ? property.baths : null,
          criteria.bathrooms,
        ) ? 4 : -1;
      }
      if (criteria.price.operator !== "any") {
        score += matchesNumericFilter(
          property.priceValue > 0 ? property.priceValue : null,
          criteria.price,
        ) ? 4 : -1;
      }
      return { property, index, score };
    })
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, candidateLimit)
    .map(({ property }) => property);
}

export function describePropertyCriteria(
  criteria: AiPropertySearchCriteria,
) {
  const parts: string[] = [];
  if (criteria.listingType !== "any") parts.push(`for ${criteria.listingType === "sale" ? "sale" : "rent"}`);
  if (criteria.propertyType) parts.push(criteria.propertyType);
  if (criteria.location) parts.push(`in ${criteria.location}`);
  if (criteria.additionalRequirements) parts.push(criteria.additionalRequirements);
  const numericFilters = [
    describeNumericFilter("Bedrooms", criteria.bedrooms),
    describeNumericFilter("Bathrooms", criteria.bathrooms),
    describeNumericFilter("Price", criteria.price, true),
  ].filter(Boolean);
  parts.push(...numericFilters);
  return parts.length ? `Searching ${parts.join(" · ")}` : "Showing available properties matching your request";
}
