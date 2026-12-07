import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useTheme } from "@/app/components/theme/ThemeContext";

interface AgentDetailHeaderProps {
  agentId: string | number;
  theme: ReturnType<typeof useTheme>["theme"];
  onBack: () => void;
  onMenu: () => void;
}

export function AgentDetailHeader({ agentId, theme, onBack, onMenu }: AgentDetailHeaderProps) {
  return (
<View
        className="flex-row items-center justify-between px-4 py-3"

        style={{
          backgroundColor: theme.background,

          borderBottomWidth: 1,

          borderBottomColor: theme.border,
        }}
      >
        <View className="flex-1 flex-row items-center">
          <Pressable
            onPress={onBack}

            className="h-11 w-11 items-center justify-center rounded-full"

            style={{
              backgroundColor: theme.card,
            }}
          >
            <Ionicons name="arrow-back" size={23} color={theme.icon} />
          </Pressable>

          <View className="ml-3 flex-1">
            <Text
              className="text-lg font-bold"

              style={{
                color: theme.text,
              }}

              numberOfLines={1}
            >
              Agent Details
            </Text>

            <Text
              className="text-xs"

              style={{
                color: theme.textMuted,
              }}
            >
              Agent #{agentId}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onMenu}

          className="h-11 w-11 items-center justify-center rounded-full"

          style={{
            backgroundColor: theme.card,
          }}
        >
          <Ionicons name="menu-outline" size={27} color={theme.icon} />
        </Pressable>
      </View>

  );
}
