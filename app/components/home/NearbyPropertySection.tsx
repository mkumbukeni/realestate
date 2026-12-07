import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useAppColorScheme as useColorScheme } from "@/app/components/theme/ThemeContext";
import AutoPropertySlider from "@/app/components/properties/AutoPropertySlider";
import type { Property } from "@/app/types/properties/property";
import { PropertyLoadingSkeleton, SkeletonBlock } from "@/app/components/home/HomeLoadingSkeletons";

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

export function NearbyPropertySection({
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
