
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAppColorScheme as useColorScheme } from "@/app/components/theme/ThemeContext";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/app/components/auth/AuthContext";
import AuthRequiredModal from "@/app/components/auth/AuthRequiredModal";
import LoginModal from "@/app/components/auth/LoginModal";
import RegisterModal from "@/app/components/auth/RegisterModal";
import NewsletterSubscribeModal from "@/app/components/newsletter/NewsletterSubscribeModal";

import AgentCard from "@/app/components/agents/AgentCard";
import MotivationalMessage from "@/app/components/home/MotivationalMessage";
import AutoPropertySlider from "@/app/components/properties/AutoPropertySlider";
import PropertyCard, {
  type PropertyStatusType,
} from "@/app/components/properties/PropertyCard";

import { type Agent } from "@/app/types/agents/agent";
import { type Property } from "@/app/types/properties/property";

import { fetchAgents } from "@/app/services/agent/agentApi";
import {
  findMatchingPropertyIds,
  interpretPropertySearch,
  type NumericSearchFilter,
} from "@/services/aiPropertySearch";

import {
  fetchFeaturedProperties,
  fetchMostViewedProperties,
  fetchNearbyProperties,
  fetchProperties,
} from "@/app/services/properties/propertyApi";

/* ============================================================
   FACEBOOK-STYLE SKELETON LOADER
   ============================================================ */

interface SkeletonBlockProps {
  width: number | `${number}%`;
  height: number;
  radius?: number;
  isDark: boolean;
  color?: string;
}

function SkeletonBlock({
  width,
  height,
  radius = 8,
  isDark,
  color,
}: SkeletonBlockProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  const lightThemeColors = {
    from: "#c4c4c4",
    to: "#e7e7e7",
  };

  const darkThemeColors = {
    from: "#303030",
    to: "#505050",
  };

  const colors = isDark ? darkThemeColors : lightThemeColors;

  const backgroundColor = useRef(
    new Animated.Value(0),
  ).current;

  useEffect(() => {
    const opacityAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    opacityAnimation.start();

    return () => {
      opacityAnimation.stop();
      opacity.setValue(0);
    };
  }, [opacity]);

  useEffect(() => {
    const colorAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(backgroundColor, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(backgroundColor, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    );

    colorAnimation.start();

    return () => {
      colorAnimation.stop();
      backgroundColor.setValue(0);
    };
  }, [backgroundColor]);

  const animatedColor = backgroundColor.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.from, colors.to],
  });

  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: color ?? animatedColor,
        opacity: color ? opacity.interpolate({
          inputRange: [0, 1],
          outputRange: [0.65, 1],
        }) : 1,
      }}
    />
  );
}

/* ============================================================
   PROPERTY SKELETON
   ============================================================ */

function PropertyLoadingSkeleton({ isDark }: { isDark: boolean }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      scrollEnabled={false}
      contentContainerStyle={{ gap: 14 }}
    >
      {[1, 2].map((item) => (
        <View
          key={item}
          style={{
            width: 260,
            padding: 10,
            borderRadius: 16,
            backgroundColor: isDark ? "#171717" : "#ffffff",
            borderWidth: 1,
            borderColor: isDark ? "#292929" : "#e5e7eb",
          }}
        >
          <SkeletonBlock
            width="100%"
            height={145}
            radius={12}
            isDark={isDark}
          />

          <View style={{ paddingTop: 13, gap: 10 }}>
            <SkeletonBlock
              width="75%"
              height={14}
              isDark={isDark}
            />

            <SkeletonBlock
              width="50%"
              height={12}
              isDark={isDark}
            />

            <View style={{ flexDirection: "row", gap: 12 }}>
              <SkeletonBlock
                width={55}
                height={12}
                isDark={isDark}
              />
              <SkeletonBlock
                width={55}
                height={12}
                isDark={isDark}
              />
              <SkeletonBlock
                width={55}
                height={12}
                isDark={isDark}
              />
            </View>

            <SkeletonBlock
              width="45%"
              height={17}
              isDark={isDark}
            />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

/* ============================================================
   AGENT SKELETON
   ============================================================ */

function AgentLoadingSkeleton({ isDark }: { isDark: boolean }) {
  return (
    <View
      className={
        isDark
          ? "rounded-2xl border border-[#292929] bg-[#171717] p-4"
          : "rounded-2xl border border-gray-200 bg-white p-4"
      }
    >
      <View className="flex-row items-center">
        <SkeletonBlock
          width={68}
          height={68}
          radius={40}
          isDark={isDark}
        />

        <View className="ml-4 flex-1">
          <SkeletonBlock
            width="65%"
            height={15}
            isDark={isDark}
          />

          <View className="mt-3">
            <SkeletonBlock
              width="45%"
              height={12}
              isDark={isDark}
            />
          </View>

          <View className="mt-3">
            <SkeletonBlock
              width="75%"
              height={11}
              isDark={isDark}
            />
          </View>
        </View>
      </View>

      <View className="mt-5 flex-row justify-between">
        <SkeletonBlock
          width="28%"
          height={12}
          isDark={isDark}
        />
        <SkeletonBlock
          width="28%"
          height={12}
          isDark={isDark}
        />
        <SkeletonBlock
          width="28%"
          height={12}
          isDark={isDark}
        />
      </View>
    </View>
  );
}

/* ============================================================
   PROPERTY SECTION COMPONENT
   ============================================================ */

interface PropertySectionProps {
  title: string;
  sectionProperties: Property[];
  loading: boolean;
  parentScrollY: number;
  viewportHeight: number;
  statusType: PropertyStatusType;
  onPropertyPress: (property: Property) => void;
  onViewAll: (title: string) => void;
}

function PropertySection({
  title,
  sectionProperties,
  loading,
  parentScrollY,
  viewportHeight,
  statusType,
  onPropertyPress,
  onViewAll,
}: PropertySectionProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";

  const [sectionY, setSectionY] = useState(0);
  const [sectionHeight, setSectionHeight] = useState(0);

  const isVisible = useMemo(() => {
    if (viewportHeight <= 0 || sectionHeight <= 0) {
      return false;
    }

    const sectionTop = sectionY - parentScrollY;
    const sectionBottom = sectionTop + sectionHeight;

    return sectionBottom > 0 && sectionTop < viewportHeight;
  }, [sectionY, sectionHeight, parentScrollY, viewportHeight]);

  return (
    <View
      className="mb-10"
      onLayout={(event) => {
        const { y, height } = event.nativeEvent.layout;
        setSectionY(y);
        setSectionHeight(height);
      }}
    >
      <View className="mb-4 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="mr-2 h-5 w-1 rounded-full bg-red-500" />
          <Text
            className={
              isDark
                ? "text-lg font-bold text-white"
                : "text-lg font-bold text-black"
            }
          >
            {title}
          </Text>
        </View>

        <Pressable
          onPress={() => onViewAll(title)}
          accessibilityRole="button"
          accessibilityLabel={`View all ${title}`}
          className="flex-row items-center"
        />
      </View>

      {loading ? (
        <PropertyLoadingSkeleton isDark={isDark} />
      ) : sectionProperties.length === 0 ? (
        <View
          className={
            isDark
              ? "items-center rounded-2xl border border-[#292929] bg-[#171717] px-5 py-10"
              : "items-center rounded-2xl border border-gray-200 bg-white px-5 py-10"
          }
        >
          <Ionicons
            name="home-outline"
            size={44}
            color={isDark ? "#444" : "#9ca3af"}
          />

          <Text
            className={
              isDark
                ? "mt-4 text-base font-semibold text-gray-400"
                : "mt-4 text-base font-semibold text-gray-700"
            }
          >
            No {title.toLowerCase()} available
          </Text>

          <Text
            className={
              isDark
                ? "mt-1 text-center text-sm text-gray-600"
                : "mt-1 text-center text-sm text-gray-500"
            }
          >
            Please check again later.
          </Text>
        </View>
      ) : (
        <>
          <AutoPropertySlider
            properties={sectionProperties}
            onPropertyPress={onPropertyPress}
            isVisible={isVisible}
            statusType={statusType}
          />

          <Pressable
            onPress={() => onViewAll(title)}
            accessibilityRole="button"
            accessibilityLabel={`View all ${title}`}
            className="mt-3 w-full flex-row items-center justify-center rounded-xl bg-red-600 px-5 py-4 active:bg-red-700"
          >
            <Text className="mr-2 text-base font-bold text-white">
              View All {title}
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </Pressable>
        </>
      )}
    </View>
  );
}

/* ============================================================
   NEARBY PROPERTY SECTION
   ============================================================ */

interface NearbyPropertySectionProps {
  nearbyProperties: Property[];
  loadingNearby: boolean;
  nearbyRequested: boolean;
  parentScrollY: number;
  viewportHeight: number;
  onPropertyPress: (property: Property) => void;
  onUseMyLocation: () => void;
  onViewAll: () => void;
}

function normalizeSearchText(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function matchesNumericFilter(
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

function selectAiSearchCandidates(
  query: string,
  properties: Property[],
  criteria: Awaited<ReturnType<typeof interpretPropertySearch>>,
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

function describePropertyCriteria(
  criteria: Awaited<ReturnType<typeof interpretPropertySearch>>,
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

function NearbyPropertySection({
  nearbyProperties,
  loadingNearby,
  nearbyRequested,
  parentScrollY,
  viewportHeight,
  onPropertyPress,
  onUseMyLocation,
  onViewAll,
}: NearbyPropertySectionProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";

  const [sectionY, setSectionY] = useState(0);
  const [sectionHeight, setSectionHeight] = useState(0);

  const isVisible = useMemo(() => {
    if (viewportHeight <= 0 || sectionHeight <= 0) {
      return false;
    }

    const sectionTop = sectionY - parentScrollY;
    const sectionBottom = sectionTop + sectionHeight;

    return sectionBottom > 0 && sectionTop < viewportHeight;
  }, [sectionY, sectionHeight, parentScrollY, viewportHeight]);

  return (
    <View
      className="mb-10"
      onLayout={(event) => {
        const { y, height } = event.nativeEvent.layout;
        setSectionY(y);
        setSectionHeight(height);
      }}
    >
      <View className="mb-4 flex-row items-center">
        <View className="mr-2 h-5 w-1 rounded-full bg-red-500" />

        <View>
          <Text
            className={
              isDark
                ? "text-lg font-bold text-white"
                : "text-lg font-bold text-black"
            }
          >
            Properties in My Location
          </Text>

          <Text
            className={
              isDark
                ? "mt-1 text-xs text-gray-500"
                : "mt-1 text-xs text-gray-600"
            }
          >
            Find properties near your current location
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onUseMyLocation}
        disabled={loadingNearby}
        accessibilityRole="button"
        accessibilityLabel="Use my location to find nearby properties"
        className={`mb-4 w-full flex-row items-center justify-center rounded-xl px-5 py-4 ${
          loadingNearby ? "bg-red-900" : "bg-red-600 active:bg-red-700"
        }`}
      >
        {loadingNearby ? (
          <>
            <SkeletonBlock
              width={12}
              height={12}
              radius={6}
              isDark={false}
              color="#ffffff"
            />

            <Text className="ml-3 text-base font-bold text-white">
              Finding Properties...
            </Text>
          </>
        ) : (
          <>
            <Ionicons name="location" size={21} color="#fff" />
            <Text className="ml-2 text-base font-bold text-white">
              Use My Location
            </Text>
          </>
        )}
      </Pressable>

      {!nearbyRequested && !loadingNearby && (
        <View
          className={
            isDark
              ? "items-center rounded-2xl border border-[#292929] bg-[#171717] px-5 py-8"
              : "items-center rounded-2xl border border-gray-200 bg-white px-5 py-8"
          }
        >
          <Ionicons
            name="location-outline"
            size={44}
            color={isDark ? "#555" : "#9ca3af"}
          />

          <Text
            className={
              isDark
                ? "mt-4 text-base font-semibold text-gray-400"
                : "mt-4 text-base font-semibold text-gray-700"
            }
          >
            Find properties near you
          </Text>

          <Text
            className={
              isDark
                ? "mt-1 text-center text-sm leading-5 text-gray-600"
                : "mt-1 text-center text-sm leading-5 text-gray-500"
            }
          >
            Press &quot;Use My Location&quot; to discover properties close to your current
            location.
          </Text>
        </View>
      )}

      {loadingNearby && (
        <PropertyLoadingSkeleton isDark={isDark} />
      )}

      {nearbyRequested && !loadingNearby && nearbyProperties.length === 0 && (
        <View
          className={
            isDark
              ? "items-center rounded-2xl border border-[#292929] bg-[#171717] px-5 py-10"
              : "items-center rounded-2xl border border-gray-200 bg-white px-5 py-10"
          }
        >
          <Ionicons
            name="location-outline"
            size={44}
            color={isDark ? "#444" : "#9ca3af"}
          />

          <Text
            className={
              isDark
                ? "mt-4 text-base font-semibold text-gray-400"
                : "mt-4 text-base font-semibold text-gray-700"
            }
          >
            No nearby properties found
          </Text>

          <Text
            className={
              isDark
                ? "mt-1 text-center text-sm leading-5 text-gray-600"
                : "mt-1 text-center text-sm leading-5 text-gray-500"
            }
          >
            There are currently no properties available within the nearby search
            radius.
          </Text>
        </View>
      )}

      {!loadingNearby && nearbyProperties.length > 0 && (
        <>
          <AutoPropertySlider
            properties={nearbyProperties}
            onPropertyPress={onPropertyPress}
            isVisible={isVisible}
          />

          <Pressable
            onPress={onViewAll}
            accessibilityRole="button"
            accessibilityLabel="View all nearby properties"
            className="mt-3 w-full flex-row items-center justify-center rounded-xl bg-red-600 px-5 py-4 active:bg-red-700"
          >
            <Text className="mr-2 text-base font-bold text-white">
              View All Properties
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </Pressable>
        </>
      )}
    </View>
  );
}

/* ============================================================
   HOME SCREEN
   ============================================================ */

export default function HomeScreen() {
  const router = useRouter();

  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";

  const { isLoggedIn } = useAuth();

  // AUTHENTICATION STATE
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [loginVisible, setLoginVisible] = useState(false);
  const [registerVisible, setRegisterVisible] = useState(false);

  // NEWSLETTER SUBSCRIPTION MODAL STATE
  const [newsletterVisible, setNewsletterVisible] = useState(false);
  const [pendingProperty, setPendingProperty] = useState<Property | null>(null);

  // GENERAL STATE
  const [showWelcome, setShowWelcome] = useState(true);

  // REFRESH STATE
  const [refreshing, setRefreshing] = useState(false);

  // MAIN SCROLL POSITION
  const [parentScrollY, setParentScrollY] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  // PROPERTY STATE
  const [properties, setProperties] = useState<Property[]>([]);
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [openHouseProperties, setOpenHouseProperties] = useState<Property[]>(
    [],
  );
  const [mostViewedProperties, setMostViewedProperties] = useState<Property[]>(
    [],
  );
  const [nearbyProperties, setNearbyProperties] = useState<Property[]>([]);

  // AI PROPERTY SEARCH
  const [aiSearchText, setAiSearchText] = useState("");
  const [aiSearchEnabled, setAiSearchEnabled] = useState(false);
  const [aiSearchLoading, setAiSearchLoading] = useState(false);
  const [aiSearchStatus, setAiSearchStatus] = useState("");
  const [aiSearchSummary, setAiSearchSummary] = useState("");
  const [aiSearchResults, setAiSearchResults] = useState<Property[] | null>(null);
  const [visibleAiResults, setVisibleAiResults] = useState(8);
  const aiSearchRequestId = useRef(0);

  const homeSearchProperties = useMemo(() => {
    const unique = new Map<string, Property>();
    [featuredProperties, properties, openHouseProperties, mostViewedProperties, nearbyProperties]
      .flat()
      .forEach((property) => unique.set(property.id, property));
    return Array.from(unique.values());
  }, [featuredProperties, properties, openHouseProperties, mostViewedProperties, nearbyProperties]);

  // LOADING STATE
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingOpenHouses, setLoadingOpenHouses] = useState(true);
  const [loadingMostViewed, setLoadingMostViewed] = useState(true);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [nearbyRequested, setNearbyRequested] = useState(false);

  // AGENT STATE
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(true);

  const handleAiPropertySearch = async () => {
    const query = aiSearchText.trim();
    if (!query || aiSearchLoading) return;

    if (loadingProperties || loadingFeatured || loadingMostViewed) {
      setAiSearchStatus("Loading property listings first. Please try again in a moment.");
      return;
    }

    const requestId = ++aiSearchRequestId.current;
    setAiSearchLoading(true);
    setAiSearchResults(null);
    setAiSearchSummary("");
    setAiSearchStatus("AI is understanding your request…");

    try {
      const criteria = await interpretPropertySearch(query);
      if (requestId !== aiSearchRequestId.current) return;

      setAiSearchSummary(describePropertyCriteria(criteria));
      const numericMatches = homeSearchProperties.filter((property) =>
        matchesNumericFilter(
          property.priceValue > 0 ? property.priceValue : null,
          criteria.price,
        ) &&
        matchesNumericFilter(
          property.beds > 0 ? property.beds : null,
          criteria.bedrooms,
        ) &&
        matchesNumericFilter(
          property.baths > 0 ? property.baths : null,
          criteria.bathrooms,
        ),
      );

      const hasNonNumericCriteria = Boolean(
        criteria.location ||
        criteria.propertyType ||
        criteria.additionalRequirements ||
        criteria.listingType !== "any",
      );

      if (!hasNonNumericCriteria) {
        setAiSearchResults(numericMatches);
        setVisibleAiResults(8);
        setAiSearchStatus(
          numericMatches.length
            ? `AI applied your numeric filters across all ${homeSearchProperties.length} loaded properties and found ${numericMatches.length} match${numericMatches.length === 1 ? "" : "es"}.`
            : `AI checked all ${homeSearchProperties.length} loaded properties. None meet those price, bedroom, or bathroom limits.`,
        );
        return;
      }

      const candidates = selectAiSearchCandidates(
        query,
        numericMatches,
        criteria,
      );
      setAiSearchStatus(
        `AI is reviewing ${candidates.length} relevant listings from ${homeSearchProperties.length} loaded properties…`,
      );
      const matchingIds = await findMatchingPropertyIds(query, candidates);
      if (requestId !== aiSearchRequestId.current) return;

      const matchingIdSet = new Set(matchingIds);
      const matches = candidates.filter((property) => {
        if (!matchingIdSet.has(property.id)) return false;
        return (
          matchesNumericFilter(
            property.priceValue > 0 ? property.priceValue : null,
            criteria.price,
          ) &&
          matchesNumericFilter(
            property.beds > 0 ? property.beds : null,
            criteria.bedrooms,
          ) &&
          matchesNumericFilter(
            property.baths > 0 ? property.baths : null,
            criteria.bathrooms,
          )
        );
      });
      setAiSearchResults(matches);
      setVisibleAiResults(8);
      setAiSearchStatus(
        matches.length
          ? `Found ${matches.length} matching propert${matches.length === 1 ? "y" : "ies"} in ${candidates.length} AI-reviewed listings.`
          : `AI reviewed ${candidates.length} relevant listings and found no matches. Try changing the location, budget, or room count.`,
      );
    } catch (error) {
      if (requestId === aiSearchRequestId.current) {
        setAiSearchStatus(
          error instanceof Error
            ? error.message
            : "AI search couldn't complete. Please try again.",
        );
      }
    } finally {
      if (requestId === aiSearchRequestId.current) {
        setAiSearchLoading(false);
      }
    }
  };

  const setAiPropertySearchEnabled = (enabled: boolean) => {
    if (enabled === aiSearchEnabled) return;

    if (!enabled) {
      aiSearchRequestId.current += 1;
      setAiSearchEnabled(false);
      setAiSearchText("");
      setAiSearchLoading(false);
      setAiSearchStatus("");
      setAiSearchSummary("");
      setAiSearchResults(null);
      setVisibleAiResults(8);
      return;
    }

    setAiSearchEnabled(true);
  };

  // WELCOME SCREEN
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  // LOAD ALL HOME DATA
  const loadHomeData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    }

    if (!isRefresh) {
      setLoadingProperties(true);
      setLoadingFeatured(true);
      setLoadingOpenHouses(true);
      setLoadingMostViewed(true);
      setLoadingAgents(true);
    }

    try {
      const results = await Promise.allSettled([
        fetchProperties(),
        fetchFeaturedProperties(),
        fetchMostViewedProperties(),
        fetchAgents(),
      ]);

      // NEW TO MARKET + OPEN HOUSES
      const propertiesResult = results[0];

      if (propertiesResult.status === "fulfilled") {
        const result = propertiesResult.value;
        setProperties(result);

        const openHouses = result.filter(
          (property) => property.isOpenHouse === true,
        );

        setOpenHouseProperties(openHouses);
      } else {
        console.error("Failed to load properties:", propertiesResult.reason);
      }

      // FEATURED
      const featuredResult = results[1];

      if (featuredResult.status === "fulfilled") {
        setFeaturedProperties(featuredResult.value);
      } else {
        console.error(
          "Failed to load featured properties:",
          featuredResult.reason,
        );
      }

      // MOST VIEWED
      const mostViewedResult = results[2];

      if (mostViewedResult.status === "fulfilled") {
        setMostViewedProperties(mostViewedResult.value);
      } else {
        console.error(
          "Failed to load most viewed properties:",
          mostViewedResult.reason,
        );
      }

      // AGENTS
      const agentsResult = results[3];

      if (agentsResult.status === "fulfilled") {
        setAgents(agentsResult.value);
      } else {
        console.error("Failed to load home agents:", agentsResult.reason);
      }
    } catch (error) {
      console.error("Failed to refresh home data:", error);
    } finally {
      if (!isRefresh) {
        setLoadingProperties(false);
        setLoadingFeatured(false);
        setLoadingOpenHouses(false);
        setLoadingMostViewed(false);
        setLoadingAgents(false);
      }

      if (isRefresh) {
        setRefreshing(false);
      }
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    void loadHomeData(false);
  }, []);

  // PULL TO REFRESH
  const handleRefresh = async () => {
    if (refreshing) {
      return;
    }

    await loadHomeData(true);

    if (nearbyRequested) {
      try {
        const servicesEnabled = await Location.hasServicesEnabledAsync();

        if (!servicesEnabled) {
          console.warn(
            "Location services are disabled while refreshing nearby properties.",
          );
          return;
        }

        const permission = await Location.getForegroundPermissionsAsync();

        if (permission.status !== Location.PermissionStatus.GRANTED) {
          console.warn(
            "Location permission is not granted while refreshing nearby properties.",
          );
          return;
        }

        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const { latitude, longitude } = currentLocation.coords;
        const result = await fetchNearbyProperties(latitude, longitude);

        setNearbyProperties(result);
      } catch (error) {
        console.error("Failed to refresh nearby properties:", error);
      }
    }
  };

  // FIND PROPERTIES IN MY LOCATION
  const handleUseMyLocation = async () => {
    if (loadingNearby) {
      return;
    }

    try {
      setLoadingNearby(true);
      setNearbyRequested(true);

      const servicesEnabled = await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        setNearbyProperties([]);

        Alert.alert(
          "Location Disabled",
          "Please enable location services on your device and try again.",
        );

        return;
      }

      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== Location.PermissionStatus.GRANTED) {
        setNearbyProperties([]);

        Alert.alert(
          "Location Permission Required",
          "Please allow location access to find properties near you.",
        );

        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = currentLocation.coords;

      console.log("Current latitude:", latitude);
      console.log("Current longitude:", longitude);

      const result = await fetchNearbyProperties(latitude, longitude);

      setNearbyProperties(result);
    } catch (error) {
      console.error("Failed to load nearby properties:", error);
      setNearbyProperties([]);

      Alert.alert(
        "Unable to Find Properties",
        "We could not find properties near your current location. Please try again.",
      );
    } finally {
      setLoadingNearby(false);
    }
  };

  // PROPERTY PRESS
  const handlePropertyPress = (property: Property) => {
    if (isLoggedIn) {
      router.push({
        pathname: "/(tabs)/properties/[id]",
        params: { id: property.id },
      });

      return;
    }

    setPendingProperty(property);
    setAuthModalVisible(true);
  };

  // AUTH REQUIRED -> LOGIN
  const handleAuthRequiredLogin = () => {
    setAuthModalVisible(false);
    setLoginVisible(true);
  };

  // AUTH REQUIRED -> REGISTER
  const handleAuthRequiredRegister = () => {
    setAuthModalVisible(false);
    setRegisterVisible(true);
  };

  // LOGIN SUCCESS
  const handleLoginSuccess = (
    _email: string,
    _response: Record<string, unknown>,
  ) => {
    setLoginVisible(false);

    if (pendingProperty) {
      const propertyToOpen = pendingProperty;
      setPendingProperty(null);

      router.push({
        pathname: "/(tabs)/properties/[id]",
        params: { id: propertyToOpen.id },
      });
    }
  };

  // REGISTRATION SUCCESS
  const handleRegistrationComplete = () => {
    setRegisterVisible(false);
    setLoginVisible(true);
  };

  // CLOSE AUTH REQUIRED
  const handleCloseAuthRequired = () => {
    setAuthModalVisible(false);
    setPendingProperty(null);
  };

  // CLOSE LOGIN
  const handleCloseLogin = () => {
    setLoginVisible(false);
  };

  // CLOSE REGISTER
  const handleCloseRegister = () => {
    setRegisterVisible(false);
  };

  // AGENT PRESS
  const handleAgentPress = (agent: Agent) => {
    router.push({
      pathname: "/(tabs)/agents/[id]",
      params: { id: agent.id },
    });
  };

  // VIEW ALL PROPERTIES
  const handleViewAllProperties = (title: string) => {
    router.push({
      pathname: "/(tabs)/properties",
      params: { category: title },
    });
  };

  // WELCOME SCREEN
  if (showWelcome) {
    return (
      <SafeAreaView
        className={isDark ? "flex-1 bg-[#0d0d0d]" : "flex-1 bg-white"}
      >
        <StatusBar
          barStyle={isDark ? "light-content" : "dark-content"}
          backgroundColor={isDark ? "#0d0d0d" : "#ffffff"}
        />

        <View className="flex-1 items-center justify-center px-6">
          <Image
            source={{ uri: "https://www.realestateafrica.mw/logo.png" }}
            className="h-32 w-64"
            resizeMode="contain"
          />

          <View className="mt-8 w-full max-w-md items-center">
            <Text className="text-center text-sm font-semibold uppercase tracking-[3px] text-red-500">
              Welcome to Real Estate Africa
            </Text>

            <Text
              className={
                isDark
                  ? "mt-3 text-center text-3xl font-bold leading-10 text-white"
                  : "mt-3 text-center text-3xl font-bold leading-10 text-black"
              }
            >
              Your Next Property{"\n"}
              Starts Here.
            </Text>

            <Text
              className={
                isDark
                  ? "mt-4 max-w-sm text-center text-base leading-7 text-gray-400"
                  : "mt-4 max-w-sm text-center text-base leading-7 text-gray-600"
              }
            >
              Discover residential, commercial, industrial, and agricultural
              properties for sale or rent across Malawi with Real Estate Africa.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // HOME
  return (
    <SafeAreaView
      className={isDark ? "flex-1 bg-[#0d0d0d]" : "flex-1 bg-gray-50"}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#0d0d0d" : "#f9fafb"}
      />

      {/* HEADER */}
      <View
        className={
          isDark
            ? "flex-row items-center border-b border-[#222] bg-[#0d0d0d] px-5 pb-3.5 pt-2.5"
            : "flex-row items-center border-b border-gray-200 bg-white px-5 pb-3.5 pt-2.5"
        }
      >
        <View>
          <Text
            className={
              isDark
                ? "text-xl font-bold text-white"
                : "text-xl font-bold text-black"
            }
          >
            Real Estate Africa
          </Text>

          <Text
            className={
              isDark
                ? "mt-1 text-sm text-gray-500"
                : "mt-1 text-sm text-gray-600"
            }
          >
            Find your next property
          </Text>
        </View>
      </View>

      {/* CONTENT */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={100}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#ef4444"
            colors={["#ef4444"]}
            progressBackgroundColor={isDark ? "#171717" : "#ffffff"}
          />
        }
        onScroll={(event) => {
          setParentScrollY(event.nativeEvent.contentOffset.y);
        }}
        onLayout={(event) => {
          setViewportHeight(event.nativeEvent.layout.height);
        }}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 40,
        }}
      >
        {/* INTRO */}
        <View className="mb-6">
          <Text
            className={
              isDark
                ? "text-2xl font-bold text-white"
                : "text-2xl font-bold text-black"
            }
          >
            Discover Properties
          </Text>

          <Text
            className={
              isDark
                ? "mt-1 text-sm leading-5 text-gray-500"
                : "mt-1 text-sm leading-5 text-gray-600"
            }
          >
            Explore properties available for sale and rent.
          </Text>
        </View>

        {/* RANDOM ANIMATED MOTIVATIONAL MESSAGES */}
        <MotivationalMessage />

        {/* AI PROPERTY SEARCH */}
        {aiSearchLoading ? (
          <View
            accessibilityRole="summary"
            className={
              isDark
                ? "mb-8 rounded-2xl border border-[#292929] bg-[#171717] p-4"
                : "mb-8 rounded-2xl border border-gray-200 bg-white p-4"
            }
          >
            <View className="flex-row items-center">
              <ActivityIndicator size="small" color="#ef4444" />
              <Text className={isDark ? "ml-3 flex-1 text-sm leading-5 text-gray-300" : "ml-3 flex-1 text-sm leading-5 text-gray-700"}>
                {aiSearchStatus}
              </Text>
            </View>
          </View>
        ) : (
        <View
          className={
            isDark
              ? "mb-8 rounded-2xl border border-[#292929] bg-[#171717] p-4"
              : "mb-8 rounded-2xl border border-gray-200 bg-white p-4"
          }
        >
          <View>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 flex-row items-center">
                <Ionicons name="sparkles" size={19} color="#ef4444" />
                <Text className={isDark ? "ml-2 text-base font-bold text-white" : "ml-2 text-base font-bold text-black"}>
                  AI property search
                </Text>
              </View>
              <View className="items-center">
                <Text className={isDark ? "mb-0.5 text-xs text-gray-300" : "mb-0.5 text-xs text-gray-700"}>
                  {aiSearchEnabled ? "AI search is on" : "AI search is off"}
                </Text>
              <Switch
                value={aiSearchEnabled}
                onValueChange={setAiPropertySearchEnabled}
                accessibilityLabel="AI property search"
                trackColor={{ false: isDark ? "#4b5563" : "#d1d5db", true: "#fca5a5" }}
                thumbColor={aiSearchEnabled ? "#ef4444" : isDark ? "#e5e7eb" : "#ffffff"}
              />
              </View>
            </View>
          </View>

          {aiSearchEnabled && (
            <View className="mt-4">
              <Text className={isDark ? "mb-3 text-sm leading-5 text-gray-400" : "mb-3 text-sm leading-5 text-gray-600"}>
                Describe sale or rent, location, bedrooms, bathrooms, and budget.
              </Text>

              {!aiSearchLoading && (
                <View className={isDark ? "min-h-[52px] flex-row items-center rounded-xl border border-[#383838] bg-[#101010] pl-3 pr-2" : "min-h-[52px] flex-row items-center rounded-xl border border-gray-300 bg-gray-50 pl-3 pr-2"}>
                  <Ionicons name="search-outline" size={20} color={isDark ? "#9ca3af" : "#6b7280"} />
                  <TextInput
                    value={aiSearchText}
                    onChangeText={(text) => {
                      setAiSearchText(text);
                      setAiSearchResults(null);
                      setAiSearchSummary("");
                      setAiSearchStatus("");
                    }}
                    onSubmitEditing={() => void handleAiPropertySearch()}
                    returnKeyType="search"
                    placeholder="e.g. 3-bedroom house for rent in Blantyre under MWK 500,000"
                    placeholderTextColor={isDark ? "#777" : "#9ca3af"}
                    accessibilityLabel="Describe the property you are looking for"
                    className={isDark ? "ml-2 min-h-[48px] flex-1 py-2 text-sm text-white" : "ml-2 min-h-[48px] flex-1 py-2 text-sm text-black"}
                  />
                  <Pressable
                    onPress={() => void handleAiPropertySearch()}
                    disabled={!aiSearchText.trim()}
                    accessibilityRole="button"
                    accessibilityLabel="Search properties with AI"
                    className={`ml-2 h-10 w-10 items-center justify-center rounded-lg ${!aiSearchText.trim() ? "bg-red-900" : "bg-red-600 active:bg-red-700"}`}
                  >
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                  </Pressable>
                </View>
              )}

              {!!aiSearchStatus && (
                <View className="mt-3 flex-row items-center">
                  <Text className={isDark ? "text-sm text-gray-300" : "text-sm text-gray-700"}>
                    {aiSearchStatus}
                  </Text>
                </View>
              )}
              {!!aiSearchSummary && (
                <Text className="mt-1 text-xs text-gray-500">{aiSearchSummary}</Text>
              )}

              {!aiSearchLoading && (aiSearchText.length > 0 || aiSearchResults !== null) && (
                <Pressable
                  onPress={() => {
                    setAiSearchText("");
                    setAiSearchResults(null);
                    setAiSearchSummary("");
                    setAiSearchStatus("");
                    setVisibleAiResults(8);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Clear property search filters"
                  className="mt-3 flex-row items-center self-start py-1"
                >
                  <Ionicons name="close-circle-outline" size={17} color="#ef4444" />
                  <Text className="ml-1 text-sm font-semibold text-red-600">
                    Clear filters
                  </Text>
                </Pressable>
              )}

              {aiSearchResults !== null && aiSearchResults.length > 0 && (
                <View className="mt-4">
                  {aiSearchResults.slice(0, visibleAiResults).map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      isFullWidth
                      onPress={handlePropertyPress}
                    />
                  ))}
                  {visibleAiResults < aiSearchResults.length && (
                    <Pressable
                      onPress={() => setVisibleAiResults((count) => count + 8)}
                      accessibilityRole="button"
                      className="items-center rounded-xl border border-red-500 px-4 py-3 active:bg-red-50"
                    >
                      <Text className="font-semibold text-red-600">Show more matches</Text>
                    </Pressable>
                  )}
                </View>
              )}
            </View>
          )}
        </View>
        )}

        {!(aiSearchResults && aiSearchResults.length > 0) && (
          <>
            {/* FEATURED */}
            <PropertySection
              title="Featured Properties"
              sectionProperties={featuredProperties}
              loading={loadingFeatured}
              parentScrollY={parentScrollY}
              viewportHeight={viewportHeight}
              statusType="featured"
              onPropertyPress={handlePropertyPress}
              onViewAll={handleViewAllProperties}
            />

        {/* NEW TO MARKET */}
        <PropertySection
          title="New to Market"
          sectionProperties={properties}
          loading={loadingProperties}
          parentScrollY={parentScrollY}
          viewportHeight={viewportHeight}
          statusType="new"
          onPropertyPress={handlePropertyPress}
          onViewAll={handleViewAllProperties}
        />

        {/* OPEN HOUSES */}
        <PropertySection
          title="Open Houses"
          sectionProperties={openHouseProperties}
          loading={loadingOpenHouses}
          parentScrollY={parentScrollY}
          viewportHeight={viewportHeight}
          statusType="openHouse"
          onPropertyPress={handlePropertyPress}
          onViewAll={handleViewAllProperties}
        />

        {/* MOST VIEWED */}
        <PropertySection
          title="Most Viewed"
          sectionProperties={mostViewedProperties}
          loading={loadingMostViewed}
          parentScrollY={parentScrollY}
          viewportHeight={viewportHeight}
          statusType="mostViewed"
          onPropertyPress={handlePropertyPress}
          onViewAll={handleViewAllProperties}
        />

            {/* NEARBY */}
            <NearbyPropertySection
              nearbyProperties={nearbyProperties}
              loadingNearby={loadingNearby}
              nearbyRequested={nearbyRequested}
              parentScrollY={parentScrollY}
              viewportHeight={viewportHeight}
              onPropertyPress={handlePropertyPress}
              onUseMyLocation={handleUseMyLocation}
              onViewAll={() => router.push("/(tabs)/properties")}
            />
          </>
        )}

        {/* AGENTS */}
        <View className="mt-2">
          <View className="mb-4 flex-row items-center">
            <View className="mr-2 h-5 w-1 rounded-full bg-red-500" />

            <Text
              className={
                isDark
                  ? "text-lg font-bold text-white"
                  : "text-lg font-bold text-black"
              }
            >
              Our Agents
            </Text>
          </View>

          {loadingAgents ? (
            <AgentLoadingSkeleton isDark={isDark} />
          ) : agents.length === 0 ? (
            <View
              className={
                isDark
                  ? "items-center rounded-2xl border border-[#292929] bg-[#171717] px-5 py-10"
                  : "items-center rounded-2xl border border-gray-200 bg-white px-5 py-10"
              }
            >
              <Ionicons
                name="people-outline"
                size={48}
                color={isDark ? "#444" : "#9ca3af"}
              />

              <Text
                className={
                  isDark
                    ? "mt-4 text-base font-semibold text-gray-400"
                    : "mt-4 text-base font-semibold text-gray-700"
                }
              >
                No agents available
              </Text>

              <Text
                className={
                  isDark
                    ? "mt-1 text-center text-sm text-gray-600"
                    : "mt-1 text-center text-sm text-gray-500"
                }
              >
                Please check again later.
              </Text>
            </View>
          ) : (
            <View>
              {agents.slice(0, 1).map((agent) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  isFullWidth
                  onPress={() => handleAgentPress(agent)}
                />
              ))}

              <Pressable
                onPress={() => router.push("/(tabs)/agents")}
                accessibilityRole="button"
                accessibilityLabel="View all agents"
                className="mt-3 w-full flex-row items-center justify-center rounded-xl bg-red-600 px-5 py-4 active:bg-red-700"
              >
                <Text className="mr-2 text-base font-bold text-white">
                  View All Agents
                </Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </Pressable>
            </View>
          )}
        </View>

        {/* QUICK ACTIONS */}
        <View className="mt-10">
          <View className="mb-4 flex-row items-center">
            <View className="mr-2 h-5 w-1 rounded-full bg-red-500" />

            <Text
              className={
                isDark
                  ? "text-lg font-bold text-white"
                  : "text-lg font-bold text-black"
              }
            >
              Quick Actions
            </Text>
          </View>

          {/* LIST PROPERTY */}
          <Pressable
            onPress={() => router.push("/properties/list-property")}
            accessibilityRole="button"
            accessibilityLabel="List your property"
            className={
              isDark
                ? "mb-3 w-full flex-row items-center rounded-2xl border border-[#292929] bg-[#171717] px-4 py-4 active:bg-[#222]"
                : "mb-3 w-full flex-row items-center rounded-2xl border border-gray-200 bg-white px-4 py-4 active:bg-gray-100"
            }
          >
            <View className="mr-4 h-12 w-12 items-center justify-center rounded-xl bg-red-600">
              <Ionicons name="home-outline" size={25} color="#fff" />
            </View>

            <View className="flex-1">
              <Text
                className={
                  isDark
                    ? "text-base font-bold text-white"
                    : "text-base font-bold text-black"
                }
              >
                List Property
              </Text>

              <Text
                className={
                  isDark
                    ? "mt-1 text-sm text-gray-500"
                    : "mt-1 text-sm text-gray-600"
                }
              >
                List your property for sale or rent
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={22} color="#ef4444" />
          </Pressable>

          {/* SPECIAL PROPERTY REQUEST */}
          <Pressable
            onPress={() => router.push("/properties/special-property-request")}
            accessibilityRole="button"
            accessibilityLabel="Special property request"
            className={
              isDark
                ? "mb-3 w-full flex-row items-center rounded-2xl border border-[#292929] bg-[#171717] px-4 py-4 active:bg-[#222]"
                : "mb-3 w-full flex-row items-center rounded-2xl border border-gray-200 bg-white px-4 py-4 active:bg-gray-100"
            }
          >
            <View className="mr-4 h-12 w-12 items-center justify-center rounded-xl bg-red-600">
              <Ionicons name="search-outline" size={25} color="#fff" />
            </View>

            <View className="flex-1">
              <Text
                className={
                  isDark
                    ? "text-base font-bold text-white"
                    : "text-base font-bold text-black"
                }
              >
                Special Property Request
              </Text>

              <Text
                className={
                  isDark
                    ? "mt-1 text-sm text-gray-500"
                    : "mt-1 text-sm text-gray-600"
                }
              >
                Tell us what property you are looking for
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={22} color="#ef4444" />
          </Pressable>

          {/* NEWSLETTER */}
          <Pressable
            onPress={() => setNewsletterVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Subscribe to our newsletter"
            className={
              isDark
                ? "w-full flex-row items-center rounded-2xl border border-[#292929] bg-[#171717] px-4 py-4 active:bg-[#222]"
                : "w-full flex-row items-center rounded-2xl border border-gray-200 bg-white px-4 py-4 active:bg-gray-100"
            }
          >
            <View className="mr-4 h-12 w-12 items-center justify-center rounded-xl bg-red-600">
              <Ionicons name="newspaper-outline" size={25} color="#fff" />
            </View>

            <View className="flex-1">
              <Text
                className={
                  isDark
                    ? "text-base font-bold text-white"
                    : "text-base font-bold text-black"
                }
              >
                Subscribe to our newsletter
              </Text>

              <Text
                className={
                  isDark
                    ? "mt-1 text-sm text-gray-500"
                    : "mt-1 text-sm text-gray-600"
                }
              >
                Get the latest property news and updates
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={22} color="#ef4444" />
          </Pressable>
        </View>
      </ScrollView>

      {/* NEWSLETTER SUBSCRIPTION MODAL */}
      <NewsletterSubscribeModal
        visible={newsletterVisible}
        onClose={() => setNewsletterVisible(false)}
      />

      {/* AUTH REQUIRED MODAL */}
      <AuthRequiredModal
        visible={authModalVisible}
        onClose={handleCloseAuthRequired}
        onLogin={handleAuthRequiredLogin}
        onRegister={handleAuthRequiredRegister}
      />

      {/* LOGIN MODAL */}
      <LoginModal
        visible={loginVisible}
        onClose={handleCloseLogin}
        onLogin={handleLoginSuccess}
        onRegister={() => {
          setLoginVisible(false);
          setRegisterVisible(true);
        }}
      />

      {/* REGISTER MODAL */}
      <RegisterModal
        visible={registerVisible}
        onClose={handleCloseRegister}
        onRegister={handleRegistrationComplete}
        onSignIn={() => {
          setRegisterVisible(false);
          setLoginVisible(true);
        }}
      />
    </SafeAreaView>
  );
}
