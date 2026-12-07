import React from "react";
import { View } from "react-native";
import PropertyCard from "@/app/components/properties/PropertyCard";
import type { Property } from "@/app/types/properties/property";

interface AgentPropertyListItemProps {
  property: Property;
  onPress: (property: Property) => void;
}

export function AgentPropertyListItem({
  property,
  onPress,
}: AgentPropertyListItemProps) {
  return (
    <View className="px-4">
      <PropertyCard property={property} isFullWidth onPress={onPress} />
    </View>
  );
}
