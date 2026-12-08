
import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

import type { Agent } from "@/app/types/agents/agent";

interface AgentCardProps {
  agent: Agent;
  isFullWidth?: boolean;
  onPress: (agent: Agent) => void;
}

const getAgentDisplayType = (agentType?: string | null): string => {
  return agentType?.toLowerCase() === "registered"
    ? "Real Estate Agent"
    : "Scout";
};

const AgentCard: React.FC<AgentCardProps> = ({ agent, isFullWidth = false, onPress }) => {
  const agentName = agent.name?.trim() || "Unknown Agent";

  const imageUri = agent.image?.trim() || null;

  const agentType = getAgentDisplayType(agent.agentType);

  // Read the agent's coverage areas.
  // These should already be parsed into objects by agentApi.ts.
  const coverageAreas = agent.coverageAreas ?? [];

  // Collect unique regions across all coverage areas.
  const regions = [
    ...new Set(
      coverageAreas
        .map((area) => area.region?.trim())
        .filter((region): region is string => Boolean(region)),
    ),
  ];

  // Collect unique districts across all coverage areas.
  const districts = [
    ...new Set(
      coverageAreas
        .map((area) => area.district_name?.trim())
        .filter((district): district is string => Boolean(district)),
    ),
  ];

  // Collect unique locations across all coverage areas.
  const locations = [
    ...new Set(
      coverageAreas
        .map((area) => area.location_name?.trim())
        .filter((location): location is string => Boolean(location)),
    ),
  ];

  // Keep the existing address as a fallback for the location label.
  const address = agent.address?.trim();

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress(agent)}
      style={isFullWidth ? { width: "100%" } : undefined}
      className="mb-4 overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#171717]"
    >
      {/* Agent image */}
      <View className="relative h-36 w-full items-center justify-center bg-neutral-200 dark:bg-neutral-800">
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            className="h-full w-full"
            resizeMode="cover"
          />
        ) : (
          <View className="items-center justify-center">
            <Ionicons
              name="person-circle-outline"
              size={76}
              color="#9ca3af"
            />
            <Text className="mt-1 text-xs text-neutral-500">
              No profile image
            </Text>
          </View>
        )}

        {/* Agent type badge */}
        <View className="absolute left-2 top-2 rounded-md bg-red-600 px-2 py-1">
          <Text className="text-[10px] font-bold text-white">
            {agentType}
          </Text>
        </View>
      </View>

      {/* Agent information */}
      <View className="p-3">
        <Text
          numberOfLines={1}
          className="text-sm font-bold text-neutral-900 dark:text-white"
        >
          {agentName}
        </Text>

        <View className="mt-2 flex-row flex-wrap">
          <View className="w-1/2 pr-2 pb-2">
            <View className="flex-row items-center">
              <Ionicons name="map-outline" size={13} color="#ef4444" />
              <Text className="ml-1 text-[10px] text-neutral-500 dark:text-neutral-400">
                Region
              </Text>
            </View>
            <Text
              numberOfLines={1}
              className="mt-0.5 text-xs text-neutral-700 dark:text-neutral-200"
            >
              {regions.length > 0 ? regions.join(", ") : "Not specified"}
            </Text>
          </View>

          <View className="w-1/2 pl-2 pb-2">
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={13} color="#ef4444" />
              <Text className="ml-1 text-[10px] text-neutral-500 dark:text-neutral-400">
                District
              </Text>
            </View>
            <Text
              numberOfLines={1}
              className="mt-0.5 text-xs text-neutral-700 dark:text-neutral-200"
            >
              {districts.length > 0
                ? districts.join(", ")
                : address || "Not specified"}
            </Text>
          </View>

          {locations.length > 0 && (
            <View className="w-full pb-2">
              <View className="flex-row items-center">
                <Ionicons name="navigate-outline" size={13} color="#ef4444" />
                <Text className="ml-1 text-[10px] text-neutral-500 dark:text-neutral-400">
                  Areas Covered
                </Text>
              </View>
              <Text
                numberOfLines={1}
                className="mt-0.5 text-xs text-neutral-700 dark:text-neutral-200"
              >
                {locations.join(", ")}
              </Text>
            </View>
          )}

          {(agent.phone || agent.email) && (
            <View className="w-full flex-row border-t border-neutral-200 pt-2 dark:border-neutral-800">
              {agent.phone ? (
                <View className="mr-2 flex-1 flex-row items-center">
                  <Ionicons name="call-outline" size={13} color="#9ca3af" />
                  <Text
                    numberOfLines={1}
                    className="ml-1 flex-1 text-[10px] text-neutral-600 dark:text-neutral-400"
                  >
                    {agent.phone}
                  </Text>
                </View>
              ) : null}
              {agent.email ? (
                <View className="flex-1 flex-row items-center">
                  <Ionicons name="mail-outline" size={13} color="#9ca3af" />
                  <Text
                    numberOfLines={1}
                    className="ml-1 flex-1 text-[10px] text-neutral-600 dark:text-neutral-400"
                  >
                    {agent.email}
                  </Text>
                </View>
              ) : null}
            </View>
          )}
        </View>

        {/* View profile */}
        <View className="mt-2 flex-row items-center justify-between border-t border-neutral-200 pt-2 dark:border-neutral-800">
          <Text className="text-xs font-semibold text-red-600">
            View profile
          </Text>

          <Ionicons
            name="arrow-forward-circle-outline"
            size={19}
            color="#dc2626"
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default AgentCard;
