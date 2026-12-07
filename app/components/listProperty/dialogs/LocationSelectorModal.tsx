import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { FlatList, KeyboardAvoidingView, Modal, Platform, Text, TextInput, TouchableOpacity, View } from "react-native";
import type { FormData, SelectKey } from "@/app/components/listProperty/formTypes";

interface LocationSelectorModalProps {
  activeSelect: SelectKey | null; selectTitle: string; filteredOptions: string[]; optionSearch: string;
  setOptionSearch: (value: string) => void; setActiveSelect: (value: SelectKey | null) => void;
  formData: FormData; handleSelectOption: (value: string) => void; locationError: string;
  loadLocations: () => Promise<void>; isDark: boolean;
  colors: { modalOverlay: string; modalSurface: string; border: string; text: string; surface: string; input: string; icon: string; placeholder: string; borderSubtle: string; optionSelected: string; optionBackground: string; textSecondary: string; textMuted: string };
}

export function LocationSelectorModal({ activeSelect, selectTitle, filteredOptions, optionSearch, setOptionSearch, setActiveSelect, formData, handleSelectOption, locationError, loadLocations, isDark, colors }: LocationSelectorModalProps) {
  return (
      <Modal
        visible={activeSelect !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSelect(null)}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          className="flex-1 justify-end"
          style={{ backgroundColor: colors.modalOverlay }}
          behavior={
            Platform.OS === "ios" ? "padding" : undefined
          }
        >
          <View
            className="max-h-[82%] rounded-t-3xl border-t px-5 pb-6 pt-5"
            style={{
              backgroundColor: colors.modalSurface,
              borderTopColor: colors.border,
            }}
          >
            <View className="mb-4 flex-row items-center justify-between">
              <Text
                className="flex-1 text-lg font-bold"
                style={{ color: colors.text }}
              >
                {selectTitle}
              </Text>

              <TouchableOpacity
                onPress={() => {
                  setActiveSelect(null);
                  setOptionSearch("");
                }}
                accessibilityRole="button"
                accessibilityLabel="Close selection"
                className="ml-3 h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: colors.surface }}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>

            <View
              className="mb-4 flex-row items-center rounded-xl border px-3"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.input,
              }}
            >
              <Ionicons
                name="search"
                size={19}
                color={colors.icon}
              />

              <TextInput
                className="ml-2 flex-1 py-3 text-base"
                style={{ color: colors.text }}
                placeholder="Search options..."
                placeholderTextColor={colors.placeholder}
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
                  <Ionicons
                    name="close-circle"
                    size={19}
                    color={colors.icon}
                  />
                </TouchableOpacity>
              )}
            </View>

            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              initialNumToRender={20}
              maxToRenderPerBatch={30}
              ListEmptyComponent={
                <View className="items-center py-10">
                  <Ionicons
                    name="list-outline"
                    size={30}
                    color={colors.icon}
                  />

                  <Text
                    className="mt-3 text-center text-sm"
                    style={{ color: colors.textMuted }}
                  >
                    No matching options found.
                  </Text>
                </View>
              }
              renderItem={({ item }) => {
                const selected =
                  (activeSelect === "propertyType" &&
                    formData.propertyType === item) ||
                  (activeSelect === "region" &&
                    formData.region === item) ||
                  (activeSelect === "district" &&
                    formData.district === item) ||
                  (activeSelect === "area" &&
                    formData.area === item);

                return (
                  <TouchableOpacity
                    onPress={() => handleSelectOption(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className="mb-2 min-h-12 flex-row items-center justify-between rounded-xl border px-4 py-3"
                    style={{
                      borderColor: selected
                        ? "#dc2626"
                        : colors.borderSubtle,
                      backgroundColor: selected
                        ? colors.optionSelected
                        : colors.optionBackground,
                    }}
                  >
                    <Text
                      className="flex-1 text-base"
                      style={{
                        color: selected
                          ? colors.text
                          : colors.textSecondary,
                        fontWeight: selected ? "600" : "400",
                      }}
                    >
                      {item}
                    </Text>

                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#ef4444"
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
            />

            {activeSelect === "region" &&
              locationError !== "" && (
                <TouchableOpacity
                  onPress={() => void loadLocations()}
                  accessibilityRole="button"
                  className="mt-3 items-center rounded-xl border py-3"
                  style={{ borderColor: "#dc2626" }}
                >
                  <Text
                    className="font-semibold"
                    style={{
                      color: isDark ? "#fca5a5" : "#b91c1c",
                    }}
                  >
                    Retry loading locations
                  </Text>
                </TouchableOpacity>
              )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
  );
}
