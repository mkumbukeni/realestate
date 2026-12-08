import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import type { FormData, SelectKey } from "@/app/components/listProperty/formTypes";

interface LocationSelectorDropdownProps {
  activeSelect: SelectKey | null;
  options: string[];
  optionSearch: string;
  setOptionSearch: (value: string) => void;
  formData: FormData;
  handleSelectOption: (value: string) => void;
  locationError: string;
  loadLocations: () => Promise<void>;
  isDark: boolean;
  colors: {
    border: string;
    surface: string;
    borderSubtle: string;
    textSecondary: string;
    textMuted: string;
  };
}

export function LocationSelectorDropdown({
  activeSelect,
  options,
  optionSearch,
  setOptionSearch,
  formData,
  handleSelectOption,
  locationError,
  loadLocations,
  isDark,
  colors,
}: LocationSelectorDropdownProps) {
  if (!activeSelect) return null;
  const matchingOptions = options.filter((item) =>
    item.toLowerCase().includes(optionSearch.trim().toLowerCase()),
  );

  return (
    <View
      className="mb-5 w-full overflow-hidden rounded-md border"
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
    >
      <View
        className="w-full flex-row items-center border-b px-3"
        style={{ borderBottomColor: colors.borderSubtle }}
      >
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          className="ml-2 min-h-11 flex-1 py-2 text-sm"
          style={{ color: colors.textSecondary }}
          placeholder="Search options..."
          placeholderTextColor={colors.textMuted}
          value={optionSearch}
          onChangeText={setOptionSearch}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {optionSearch.length > 0 && (
          <TouchableOpacity
            onPress={() => setOptionSearch("")}
            accessibilityRole="button"
            accessibilityLabel="Clear option search"
          >
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      <ScrollView
        className="max-h-56"
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
      >
        {matchingOptions.length === 0 ? (
          <Text className="px-3 py-4 text-center text-sm" style={{ color: colors.textMuted }}>
            No matching options found.
          </Text>
        ) : matchingOptions.map((item) => {
          const selected =
            (activeSelect === "propertyType" && formData.propertyType === item) ||
            (activeSelect === "region" && formData.region === item) ||
            (activeSelect === "district" && formData.district === item) ||
            (activeSelect === "area" && formData.area === item);

          return (
            <TouchableOpacity
              key={item}
              onPress={() => handleSelectOption(item)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              className="min-h-11 flex-row items-center justify-between border-b px-3 py-3"
              style={{ borderBottomColor: colors.borderSubtle }}
            >
              <Text
                className="flex-1 text-sm"
                style={{
                  color: selected ? "#ef4444" : colors.textSecondary,
                  fontWeight: selected ? "600" : "400",
                }}
              >
                {item}
              </Text>
              {selected && (
                <Ionicons name="checkmark" size={18} color="#ef4444" />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {activeSelect === "region" && locationError !== "" && (
        <TouchableOpacity
          onPress={() => void loadLocations()}
          accessibilityRole="button"
          className="items-center border-t py-3"
          style={{ borderTopColor: colors.borderSubtle }}
        >
          <Text
            className="font-semibold"
            style={{ color: isDark ? "#fca5a5" : "#b91c1c" }}
          >
            Retry loading locations
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
