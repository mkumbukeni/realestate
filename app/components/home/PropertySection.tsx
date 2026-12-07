import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useAppColorScheme as useColorScheme } from "@/app/components/theme/ThemeContext";
import AutoPropertySlider from "@/app/components/properties/AutoPropertySlider";
import type { PropertyStatusType } from "@/app/components/properties/PropertyCard";
import type { Property } from "@/app/types/properties/property";
import { PropertyLoadingSkeleton } from "@/app/components/home/HomeLoadingSkeletons";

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

export function PropertySection({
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
