import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { Text, View } from "react-native";
import type { Agent } from "@/app/types/agents/agent";
import { useTheme } from "@/app/components/theme/ThemeContext";

interface AgentProfileSectionsProps {
  agent: Agent;
  theme: ReturnType<typeof useTheme>["theme"];
}

export function AgentProfileSections({ agent, theme }: AgentProfileSectionsProps) {
  return (
    <>
            {/* ABOUT */}

            {/* ================================================= */}

            {agent.about ? (
              <View className="mt-6">
                <Text
                  className="mb-3 text-xl font-bold"

                  style={{
                    color: theme.text,
                  }}
                >
                  About
                </Text>

                <View
                  className="rounded-2xl p-4"

                  style={{
                    backgroundColor: theme.card,

                    borderWidth: 1,

                    borderColor: theme.border,
                  }}
                >
                  <Text
                    className="text-sm leading-6"

                    style={{
                      color: theme.textSecondary,
                    }}
                  >
                    {agent.about}
                  </Text>
                </View>
              </View>
            ) : null}

            {/* ================================================= */}

            {/* COVERAGE AREAS */}

            {/* ================================================= */}

            {agent.coverageAreas.length > 0 ? (
              <View className="mt-6">
                <Text
                  className="mb-3 text-xl font-bold"

                  style={{
                    color: theme.text,
                  }}
                >
                  Coverage Areas
                </Text>

                <View className="flex-row flex-wrap">
                  {agent.coverageAreas.map((area, index) => {
                    const areaName =
                      area.location_name ||
                      area.district_name ||
                      "Coverage Area";

                    const district =
                      area.location_name &&
                      area.district_name &&
                      area.location_name !== area.district_name
                        ? area.district_name
                        : "";

                    return (
                      <View
                        key={`${areaName}-${district}-${index}`}

                        className="mb-2 mr-2 rounded-xl px-3 py-2.5"

                        style={{
                          backgroundColor: theme.card,

                          borderWidth: 1,

                          borderColor: theme.border,
                        }}
                      >
                        <View className="flex-row items-center">
                          <Ionicons
                            name="location-outline"

                            size={17}

                            color={theme.accent}
                          />

                          <Text
                            className="ml-2 text-sm font-medium"

                            style={{
                              color: theme.textSecondary,
                            }}
                          >
                            {areaName}
                          </Text>
                        </View>

                        {district ? (
                          <Text
                            className="ml-6 mt-1 text-xs"

                            style={{
                              color: theme.textMuted,
                            }}
                          >
                            {district}
                          </Text>
                        ) : null}
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* ================================================= */}

            {/* SOCIAL PROFILES */}

            {/* ================================================= */}

            {agent.linkedin || agent.facebook ? (
              <View className="mt-6">
                <Text
                  className="mb-3 text-xl font-bold"

                  style={{
                    color: theme.text,
                  }}
                >
                  Social Profiles
                </Text>

                <View className="flex-row">
                  {agent.linkedin ? (
                    <View
                      className="mr-2 flex-row items-center rounded-xl px-4 py-3"

                      style={{
                        backgroundColor: theme.card,

                        borderWidth: 1,

                        borderColor: theme.border,
                      }}
                    >
                      <Ionicons
                        name="logo-linkedin"

                        size={20}

                        color="#60a5fa"
                      />

                      <Text
                        className="ml-2 text-sm"

                        style={{
                          color: theme.textSecondary,
                        }}
                      >
                        LinkedIn
                      </Text>
                    </View>
                  ) : null}

                  {agent.facebook ? (
                    <View
                      className="flex-row items-center rounded-xl px-4 py-3"

                      style={{
                        backgroundColor: theme.card,

                        borderWidth: 1,

                        borderColor: theme.border,
                      }}
                    >
                      <Ionicons
                        name="logo-facebook"

                        size={20}

                        color="#60a5fa"
                      />

                      <Text
                        className="ml-2 text-sm"

                        style={{
                          color: theme.textSecondary,
                        }}
                      >
                        Facebook
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}

            {/* ================================================= */}

    </>
  );
}
