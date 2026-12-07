import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Text, TextInput, View } from "react-native";
import { useTheme } from "@/app/components/theme/ThemeContext";

// MESSAGE INPUT

// ============================================================

interface MessageInputProps {

  label: string;

  value: string;

  onChangeText: (value: string) => void;

  placeholder: string;

  icon: React.ComponentProps<typeof Ionicons>["name"];

  theme: ReturnType<typeof useTheme>["theme"];

  editable?: boolean;

  keyboardType?: React.ComponentProps<typeof TextInput>["keyboardType"];

  autoCapitalize?: React.ComponentProps<typeof TextInput>["autoCapitalize"];

  helperText?: string;

}

export function MessageInput({

  label,

  value,

  onChangeText,

  placeholder,

  icon,

  theme,

  editable = true,

  keyboardType,

  autoCapitalize,

  helperText,

}: MessageInputProps) {

  return (

    <View className="mb-4">

      <Text

        className="mb-2 text-sm font-semibold"

        style={{

          color: theme.text,

        }}

      >

        {label}

      </Text>

      <View

        className="flex-row items-center rounded-xl"

        style={{

          backgroundColor: theme.surface,

          borderWidth: 1,

          borderColor: theme.border,

        }}

      >

        <View className="pl-3">

          <Ionicons name={icon} size={19} color={theme.textMuted} />

        </View>

        <TextInput

          value={value}

          onChangeText={onChangeText}

          placeholder={placeholder}

          placeholderTextColor={theme.textMuted}

          editable={editable}

          keyboardType={keyboardType}

          autoCapitalize={autoCapitalize}

          className="min-h-[50px] flex-1 px-3 py-2 text-sm"

          style={{

            color: theme.text,

          }}

        />

      </View>

      {helperText ? (

        <Text

          className="mt-1 text-xs"

          style={{

            color: theme.textMuted,

          }}

        >

          {helperText}

        </Text>

      ) : null}

    </View>

  );

}

// ============================================================

// INFO ROW

// ============================================================

interface InfoRowProps {

  icon: React.ComponentProps<typeof Ionicons>["name"];

  label: string;

  value: string;

  last?: boolean;

}

export function InfoRow({ icon, label, value, last = false }: InfoRowProps) {

  const { theme } = useTheme();

  return (

    <View

      className="flex-row items-center py-4"

      style={

        last

          ? undefined

          : {

              borderBottomWidth: 1,

              borderBottomColor: theme.border,

            }

      }

    >

      <View

        className="h-9 w-9 items-center justify-center rounded-lg"

        style={{

          backgroundColor: theme.surface,

        }}

      >

        <Ionicons name={icon} size={18} color={theme.accent} />

      </View>

      <View className="ml-3 flex-1">

        <Text

          className="text-xs"

          style={{

            color: theme.textMuted,

          }}

        >

          {label}

        </Text>

        <Text

          className="mt-1 text-sm font-semibold"

          style={{

            color: theme.textSecondary,

          }}

          numberOfLines={3}

        >

          {value}

        </Text>

      </View>

    </View>

  );

}
