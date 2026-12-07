import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { useTheme } from "@/app/components/theme/ThemeContext";

interface AgentNotFoundScreenProps {
  error: string | null;
  theme: ReturnType<typeof useTheme>["theme"];
  onBack: () => void;
  onRetry: () => void;
}

export function AgentNotFoundScreen({ error, theme, onBack, onRetry }: AgentNotFoundScreenProps) {
  return (
      <SafeAreaView
        className="flex-1"

        style={{
          backgroundColor: theme.background,
        }}
      >
        <View
          className="flex-row items-center px-4 py-3"

          style={{
            borderBottomWidth: 1,

            borderBottomColor: theme.border,
          }}
        >
          <Pressable
            onPress={onBack}

            className="h-11 w-11 items-center justify-center rounded-full"

            style={{
              backgroundColor: theme.card,
            }}
          >
            <Ionicons name="arrow-back" size={23} color={theme.icon} />
          </Pressable>

          <Text
            className="ml-3 text-xl font-bold"

            style={{
              color: theme.text,
            }}
          >
            Agent Details
          </Text>
        </View>

        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="person-outline" size={60} color={theme.textMuted} />

          <Text
            className="mt-5 text-center text-xl font-bold"

            style={{
              color: theme.text,
            }}
          >
            Agent not found
          </Text>

          <Text
            className="mt-2 text-center text-sm"

            style={{
              color: theme.textMuted,
            }}
          >
            {error || "The requested agent could not be found."}
          </Text>

          <Pressable
            onPress={onRetry}

            className="mt-5 rounded-xl bg-red-600 px-6 py-3"
          >
            <Text className="font-bold text-white">Try Again</Text>
          </Pressable>

          <Pressable
            onPress={onBack}

            className="mt-3 rounded-xl px-6 py-3"

            style={{
              backgroundColor: theme.card,

              borderWidth: 1,

              borderColor: theme.border,
            }}
          >
            <Text
              className="font-bold"

              style={{
                color: theme.text,
              }}
            >
              Go Back
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
);
}
