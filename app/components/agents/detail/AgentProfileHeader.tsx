import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Image, Text, View } from "react-native";
import type { Agent } from "@/app/types/agents/agent";
import { InfoRow } from "@/app/components/agents/detail/AgentDetailFields";
import { AgentProfileSections } from "@/app/components/agents/detail/AgentProfileSections";
import { useTheme } from "@/app/components/theme/ThemeContext";

interface AgentProfileHeaderProps {
  agent: Agent;
  propertyCount: number;
  isLandscape: boolean;
  theme: ReturnType<typeof useTheme>["theme"];
}

const getAgentDisplayType = (agentType?: string | null): string => {
  const normalizedType = agentType?.trim().toLowerCase().replace(/[\s_-]+/g, "");
  return normalizedType === "registered" || normalizedType === "realestateagent"
    ? "Real Estate Agent"
    : "Scout";
};

export function AgentProfileHeader({ agent, propertyCount, isLandscape, theme }: AgentProfileHeaderProps) {
  return (          <View className="px-4 pt-5">
            {/* ================================================= */}

            {/* AGENT PROFILE */}

            {/* ================================================= */}

            <View
              className="overflow-hidden rounded-2xl"

              style={{
                backgroundColor: theme.card,

                borderWidth: 1,

                borderColor: theme.border,
                flexDirection: isLandscape ? "row" : "column",
              }}
            >
              <View
                className="items-center px-5 pb-6 pt-7"
                style={{
                  flex: isLandscape ? 0.42 : undefined,
                  justifyContent: "center",
                }}
              >
                {agent.image ? (
                  <Image
                    source={{
                      uri: agent.image,
                    }}

                    className="h-28 w-28 rounded-full border-2 border-red-600"

                    resizeMode="cover"
                  />
                ) : (
                  <View
                    className="h-28 w-28 items-center justify-center rounded-full border-2 border-red-600"

                    style={{
                      backgroundColor: theme.surface,
                    }}
                  >
                    <Ionicons
                      name="person-outline"

                      size={52}

                      color={theme.textMuted}
                    />
                  </View>
                )}

                <Text
                  className="mt-4 text-2xl font-bold"

                  style={{
                    color: theme.text,
                  }}
                >
                  {agent.name || "Unnamed Agent"}
                </Text>

                <View className="mt-2 rounded-full bg-red-600/15 px-4 py-1.5">
                  <Text className="text-sm font-semibold text-red-500">
                    {getAgentDisplayType(agent.agentType)}
                  </Text>
                </View>

                {agent.licenseStatus ? (
                  <View className="mt-2 flex-row items-center">
                    <Ionicons
                      name="shield-checkmark-outline"

                      size={17}

                      color="#22c55e"
                    />

                    <Text
                      className="ml-1.5 text-xs"

                      style={{
                        color: theme.textMuted,
                      }}
                    >
                      {agent.licenseStatus}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* ================================================= */}

              {/* CONTACT INFORMATION */}

              {/* ================================================= */}

              <View
                className="px-4"
                style={{
                  flex: isLandscape ? 0.58 : undefined,
                  borderTopWidth: isLandscape ? 0 : 1,
                  borderLeftWidth: isLandscape ? 1 : 0,
                  borderTopColor: theme.border,
                  borderLeftColor: theme.border,
                  justifyContent: "center",
                }}
              >
                {agent.email ? (
                  <InfoRow
                    icon="mail-outline"

                    label="Email"

                    value={agent.email}
                  />
                ) : null}

                {agent.phone ? (
                  <InfoRow
                    icon="call-outline"

                    label="Phone"

                    value={agent.phone}
                  />
                ) : null}

                {agent.address ? (
                  <InfoRow
                    icon="location-outline"

                    label="Address"

                    value={agent.address}
                  />
                ) : null}

                {agent.specialization ? (
                  <InfoRow
                    icon="briefcase-outline"

                    label="Specialization"

                    value={agent.specialization}
                  />
                ) : null}

                <InfoRow
                  icon="home-outline"

                  label="Associated Properties"

                  value={String(propertyCount)}

                  last
                />
              </View>
            </View>

            {/* ================================================= */}

            <AgentProfileSections agent={agent} theme={theme} />

            {/* ASSOCIATED PROPERTIES HEADER */}

            {/* ================================================= */}

            <View className="mb-4 mt-8 flex-row items-center justify-between">
              <View className="flex-1">
                <Text
                  className="text-xl font-bold"

                  style={{
                    color: theme.text,
                  }}
                >
                  Associated Properties
                </Text>

                <Text
                  className="mt-1 text-sm"

                  style={{
                    color: theme.textMuted,
                  }}
                >
                  All properties associated with {agent.name}
                </Text>
              </View>

              <View className="ml-3 rounded-full bg-red-600 px-3 py-1.5">
                <Text className="text-xs font-bold text-white">
                  {propertyCount}
                </Text>
              </View>
            </View>
          </View>);
}
