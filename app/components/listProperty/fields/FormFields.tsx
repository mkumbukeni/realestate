import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

/**
 * Displays one label/value pair in the confirmation summary.
 */
export function ConfirmationRow({
  label,
  value,
  colors,
  last = false,
}: {
  label: string;
  value: string;
  colors: {
    text: string;
    textMuted: string;
    borderSubtle: string;
  };
  last?: boolean;
}) {
  return (
    <View
      className={`flex-row items-start justify-between py-2 ${
        last ? "" : "border-b"
      }`}
      style={{
        borderBottomColor: colors.borderSubtle,
      }}
    >
      <Text
        className="mr-3 flex-1 text-sm"
        style={{ color: colors.textMuted }}
      >
        {label}
      </Text>

      <Text
        className="flex-1 text-right text-sm font-semibold"
        style={{ color: colors.text }}
      >
        {value}
      </Text>
    </View>
  );
}

/**
 * Section heading.
 */
export function SectionTitle({
  title,
  isDark,
}: {
  title: string;
  isDark: boolean;
}) {
  return (
    <Text
      className="mb-4 mt-2 text-lg font-bold"
      style={{
        color: isDark ? "#ffffff" : "#111827",
      }}
    >
      {title}
    </Text>
  );
}

interface InputFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?:
    | "default"
    | "email-address"
    | "phone-pad"
    | "numeric";
  autoCapitalize?:
    | "none"
    | "sentences"
    | "words"
    | "characters";
  isDark: boolean;
}

/**
 * Reusable themed text input.
 */
export function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  keyboardType = "default",
  autoCapitalize = "sentences",
  isDark,
}: InputFieldProps) {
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

      <TextInput
        className="rounded-xl border px-4 py-3.5 text-base"
        style={{
          borderColor: isDark ? "#404040" : "#d1d5db",
          backgroundColor: isDark ? "#171717" : "#ffffff",
          color: isDark ? "#ffffff" : "#111827",
        }}
        placeholder={placeholder}
        placeholderTextColor={
          isDark ? "#737373" : "#9ca3af"
        }
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
      />
    </View>
  );
}

interface SelectFieldProps {
  label: string;
  value: string | null;
  placeholder: string;
  onPress: () => void;
  disabled?: boolean;
  isDark: boolean;
}

/**
 * Dropdown-style field whose options are shown in the selector modal.
 */
export function SelectField({
  label,
  value,
  placeholder,
  onPress,
  disabled = false,
  isDark,
}: SelectFieldProps) {
  const textColor = isDark ? "#ffffff" : "#111827";
  const borderColor = isDark ? "#404040" : "#d1d5db";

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

      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || placeholder}`}
        accessibilityState={{ disabled }}
        className="min-h-12 flex-row items-center justify-between rounded-xl border px-4 py-3.5"
        style={{
          borderColor: disabled
            ? isDark
              ? "#303030"
              : "#e5e7eb"
            : borderColor,
          backgroundColor: disabled
            ? isDark
              ? "#121212"
              : "#f3f4f6"
            : isDark
              ? "#171717"
              : "#ffffff",
        }}
      >
        <Text
          className="flex-1 text-base"
          style={{
            color: value
              ? textColor
              : disabled
                ? isDark
                  ? "#525252"
                  : "#9ca3af"
                : isDark
                  ? "#737373"
                  : "#9ca3af",
          }}
        >
          {value || placeholder}
        </Text>

        <Ionicons
          name="chevron-down"
          size={18}
          color={
            disabled
              ? isDark
                ? "#525252"
                : "#9ca3af"
              : isDark
                ? "#a3a3a3"
                : "#6b7280"
          }
        />
      </TouchableOpacity>
    </View>
  );
}

interface RadioButtonProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  isDark: boolean;
}

/**
 * Selectable radio-style button.
 */
export function RadioButton({
  label,
  selected,
  onPress,
  isDark,
}: RadioButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      className="min-h-12 flex-1 flex-row items-center rounded-xl border px-3 py-3"
      style={{
        borderColor: selected
          ? "#dc2626"
          : isDark
            ? "#404040"
            : "#d1d5db",
        backgroundColor: selected
          ? isDark
            ? "#450a0a"
            : "#fef2f2"
          : isDark
            ? "#171717"
            : "#ffffff",
      }}
    >
      <View
        className="mr-2 h-5 w-5 items-center justify-center rounded-full border"
        style={{
          borderColor: selected
            ? "#ef4444"
            : isDark
              ? "#737373"
              : "#9ca3af",
        }}
      >
        {selected && (
          <View className="h-2.5 w-2.5 rounded-full bg-red-500" />
        )}
      </View>

      <Text
        className="flex-1 text-sm"
        style={{
          color: selected
            ? isDark
              ? "#ffffff"
              : "#991b1b"
            : isDark
              ? "#d4d4d4"
              : "#374151",
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
