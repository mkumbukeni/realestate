import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useTheme } from "@/app/components/theme/ThemeContext";

interface EmptyAgentPropertiesProps {
  loading: boolean;
  error: string | null;
  theme: ReturnType<typeof useTheme>["theme"];
  onRetry: () => void;
}

export function EmptyAgentProperties({ loading, error, theme, onRetry }: EmptyAgentPropertiesProps) {
    if (loading) {
      return null;
    }

    return (
      <View
        className="mx-4 items-center justify-center rounded-2xl px-6 py-12"

        style={{
          backgroundColor: theme.card,

          borderWidth: 1,

          borderColor: theme.border,
        }}
      >
        <Ionicons name="home-outline" size={52} color={theme.textMuted} />

        <Text
          className="mt-4 text-center text-lg font-bold"

          style={{
            color: theme.text,
          }}
        >
          No properties assigned
        </Text>

        <Text
          className="mt-2 text-center text-sm leading-5"

          style={{
            color: theme.textMuted,
          }}
        >
          There are currently no properties assigned to this agent.
        </Text>

        {error ? (
          <Text
            className="mt-4 text-center text-xs leading-5"

            style={{
              color: theme.textMuted,
            }}
          >
            {error}
          </Text>
        ) : null}

        <Pressable
          onPress={() => onRetry()}

          className="mt-5 rounded-xl bg-red-600 px-5 py-3"
        >
          <Text className="font-bold text-white">Try Again</Text>
        </Pressable>
      </View>
    );
}
