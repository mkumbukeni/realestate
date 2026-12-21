
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  ActivityIndicator,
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
import { AgentLoadingSkeleton } from "@/app/components/home/HomeLoadingSkeletons";
import { NearbyPropertySection } from "@/app/components/home/NearbyPropertySection";
import { PropertySection } from "@/app/components/home/PropertySection";
import MotivationalMessage from "@/app/components/home/MotivationalMessage";
import PropertyCard from "@/app/components/properties/PropertyCard";

import { type Agent } from "@/app/types/agents/agent";
import { type Property } from "@/app/types/properties/property";
import { describePropertyCriteria, matchesNumericFilter, selectAiSearchCandidates } from "@/app/utils/properties/aiSearchMatcher";

import { fetchAgents } from "@/app/services/agent/agentApi";
import {
  findMatchingPropertyIds,
  interpretPropertySearch,
} from "@/services/aiPropertySearch";

import {
  fetchFeaturedProperties,
  fetchMostViewedProperties,
  fetchNearbyProperties,
  fetchProperties,
} from "@/app/services/properties/propertyApi";
import {
  consumeGuestAiMessage,
  GUEST_AI_DAILY_MESSAGE_LIMIT,
} from "@/app/services/guestAiUsage";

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
  const [aiSearchPreviewResults, setAiSearchPreviewResults] = useState<Property[]>([]);
  const [aiSearchAuthPrompt, setAiSearchAuthPrompt] = useState(false);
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

    let promptAfterSearch = false;
    if (!isLoggedIn) {
      const guestUsage = await consumeGuestAiMessage();
      if (requestId !== aiSearchRequestId.current) return;
      if (!guestUsage.allowed) {
        setAiSearchLoading(false);
        setAiSearchAuthPrompt(true);
        setAiSearchStatus(
          `You’ve used your ${GUEST_AI_DAILY_MESSAGE_LIMIT} guest AI requests for today across Chat and Home AI Search. Sign in or register to continue.`,
        );
        setAuthModalVisible(true);
        return;
      }
      promptAfterSearch = guestUsage.count >= GUEST_AI_DAILY_MESSAGE_LIMIT;
    }

    setAiSearchResults(null);
    setAiSearchPreviewResults(homeSearchProperties);
    setAiSearchSummary("");
    setAiSearchStatus("Reading your request. Here are current listings while AI prepares your search…");

    try {
      const interpretation = await interpretPropertySearch(query);
      if (requestId !== aiSearchRequestId.current) return;

      if (interpretation.intent === "not_search") {
        setAiSearchResults(null);
        setAiSearchPreviewResults([]);
        setAiSearchSummary("");
        setAiSearchStatus("Please describe the property you want to find, including location, sale or rent, rooms, or budget.");
        return;
      }

      const criteria = interpretation.criteria;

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
        setAiSearchPreviewResults([]);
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
        `Showing ${Math.min(candidates.length, 8)} of ${candidates.length} listings while AI checks them against your request…`,
      );
      setAiSearchPreviewResults(candidates);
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
      setAiSearchPreviewResults([]);
      setVisibleAiResults(8);
      setAiSearchStatus(
        matches.length
          ? `Found ${matches.length} matching propert${matches.length === 1 ? "y" : "ies"} in ${candidates.length} AI-reviewed listings.`
          : `AI reviewed ${candidates.length} relevant listings and found no matches. Try changing the location, budget, or room count.`,
      );
    } catch (error) {
      if (requestId === aiSearchRequestId.current) {
        setAiSearchPreviewResults([]);
        setAiSearchStatus(
          error instanceof Error
            ? error.message
            : "AI search couldn't complete. Please try again.",
        );
      }
    } finally {
      if (requestId === aiSearchRequestId.current) {
        setAiSearchLoading(false);
        if (promptAfterSearch && !isLoggedIn) {
          setAiSearchAuthPrompt(true);
          setAuthModalVisible(true);
        }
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
      setAiSearchPreviewResults([]);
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

    setAiSearchAuthPrompt(false);
    setPendingProperty(property);
    setAuthModalVisible(true);
  };

  // AUTH REQUIRED -> LOGIN
  const handleAuthRequiredLogin = () => {
    setAuthModalVisible(false);
    setAiSearchAuthPrompt(false);
    setLoginVisible(true);
  };

  // AUTH REQUIRED -> REGISTER
  const handleAuthRequiredRegister = () => {
    setAuthModalVisible(false);
    setAiSearchAuthPrompt(false);
    setRegisterVisible(true);
  };

  // LOGIN SUCCESS
  const handleLoginSuccess = (
    _email: string,
    _response: Record<string, unknown>,
  ) => {
    setLoginVisible(false);
    setAiSearchAuthPrompt(false);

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
    setAiSearchAuthPrompt(false);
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
                      setAiSearchPreviewResults([]);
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
                <View accessibilityRole={aiSearchLoading ? "summary" : undefined} className="mt-3 flex-row items-center">
                  {aiSearchLoading && <ActivityIndicator size="small" color="#ef4444" />}
                  <Text className={`${aiSearchLoading ? "ml-2 flex-1 " : ""}${isDark ? "text-sm text-gray-300" : "text-sm text-gray-700"}`}>
                    {aiSearchStatus}
                  </Text>
                </View>
              )}
              {!!aiSearchSummary && (
                <Text className="mt-1 text-xs text-gray-500">{aiSearchSummary}</Text>
              )}

              {aiSearchLoading && aiSearchPreviewResults.length > 0 && (
                <View className="mt-4">
                  <Text className={isDark ? "mb-2 text-sm font-semibold text-gray-300" : "mb-2 text-sm font-semibold text-gray-700"}>
                    {aiSearchStatus.startsWith("Reading your request") ? "Current listings" : "Listings being checked"}
                  </Text>
                  {aiSearchPreviewResults.slice(0, 8).map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      isFullWidth
                      onPress={handlePropertyPress}
                    />
                  ))}
                </View>
              )}

              {!aiSearchLoading && (aiSearchText.length > 0 || aiSearchResults !== null) && (
                <Pressable
                  onPress={() => {
                    setAiSearchText("");
                    setAiSearchResults(null);
                    setAiSearchPreviewResults([]);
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
                <View className="mt-4 flex-row flex-wrap justify-between">
                  {aiSearchResults.slice(0, visibleAiResults).map((property) => (
                    <View key={property.id} className="w-[48%]">
                      <PropertyCard
                        property={property}
                        isFullWidth
                        onPress={handlePropertyPress}
                      />
                    </View>
                  ))}
                  {visibleAiResults < aiSearchResults.length && (
                    <Pressable
                      onPress={() => setVisibleAiResults((count) => count + 8)}
                      accessibilityRole="button"
                      className="mt-1 w-full items-center rounded-xl border border-red-500 px-4 py-3 active:bg-red-50"
                    >
                      <Text className="font-semibold text-red-600">Show more matches</Text>
                    </Pressable>
                  )}
                </View>
              )}
            </View>
          )}
        </View>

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
        title={aiSearchAuthPrompt ? "Sign in to continue AI search" : undefined}
        description={aiSearchAuthPrompt
          ? `You’ve used your ${GUEST_AI_DAILY_MESSAGE_LIMIT} guest AI requests for today across Chat and Home AI Search. Sign in or register to continue searching and view full property details.`
          : undefined}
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
