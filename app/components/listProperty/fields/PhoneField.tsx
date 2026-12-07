import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import CountryPicker, { type CountryCode } from "react-native-country-picker-modal";

interface PhoneFieldProps {
  label: string;
  value: string;
  countryCode: string;
  countryIso: CountryCode;
  onChangeText: (value: string) => void;
  onCountryChange: (
    iso: CountryCode,
    callingCode: string,
  ) => void;
  isDark: boolean;
}

/**
 * Editable phone field with an international country picker.
 */
export function PhoneField({
  label,
  value,
  countryCode,
  countryIso,
  onChangeText,
  onCountryChange,
  isDark,
}: PhoneFieldProps) {
  const [
    countryPickerVisible,
    setCountryPickerVisible,
  ] = useState(false);

  const formattedCountryCode = countryCode.startsWith("+")
    ? countryCode
    : `+${countryCode}`;

  const textColor = isDark ? "#ffffff" : "#111827";
  const mutedColor = isDark ? "#a3a3a3" : "#6b7280";

  return (
    <View className="mb-5">
      <Text
        className="mb-2 text-sm font-medium"
        style={{
          color: isDark ? "#d4d4d4" : "#374151",
        }}
      >
        {label}
      </Text>

      <View
        className="h-[52px] w-full flex-row items-center overflow-hidden rounded-xl border"
        style={{
          borderColor: isDark ? "#404040" : "#d1d5db",
          backgroundColor: isDark ? "#171717" : "#ffffff",
        }}
      >
        <TouchableOpacity
          onPress={() => setCountryPickerVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Select country calling code, currently ${formattedCountryCode}`}
          accessibilityHint="Opens the country picker"
          className="h-full flex-row items-center pl-3 pr-2"
          style={{ flexShrink: 0 }}
        >
          <CountryPicker
            countryCode={countryIso}
            withFilter
            withFlag
            withEmoji
            withCallingCode
            withCountryNameButton={false}
            withCallingCodeButton={false}
            visible={countryPickerVisible}
            onClose={() => setCountryPickerVisible(false)}
            onSelect={(country) => {
              const callingCode = country.callingCode?.[0];

              if (callingCode) {
                onCountryChange(
                  country.cca2,
                  `+${callingCode.replace(/^\+/, "")}`,
                );
              }

              setCountryPickerVisible(false);
            }}
            theme={{
              backgroundColor: isDark ? "#171717" : "#ffffff",
              onBackgroundTextColor: textColor,
              fontSize: 16,
            }}
          />

          <Text
            className="ml-1 text-sm font-semibold"
            style={{ color: textColor }}
            numberOfLines={1}
          >
            {formattedCountryCode}
          </Text>

          <Ionicons
            name="chevron-down"
            size={14}
            color={mutedColor}
            style={{ marginLeft: 4 }}
          />
        </TouchableOpacity>

        <View
          className="h-7 w-px"
          style={{
            backgroundColor: isDark ? "#404040" : "#e5e7eb",
          }}
        />

        <TextInput
          className="h-full flex-1 px-3 py-0 text-base"
          style={{
            color: textColor,
            minWidth: 0,
            margin: 0,
            textAlignVertical: "center",
          }}
          placeholder="Phone number"
          placeholderTextColor={
            isDark ? "#737373" : "#9ca3af"
          }
          value={value}
          onChangeText={onChangeText}
          keyboardType="phone-pad"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
    </View>
  );
}
