import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";

// ============================================================
// FACEBOOK-STYLE SHIMMER
// ============================================================

interface FacebookShimmerProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  baseColor: string;
  highlightColor: string;
}

function FacebookShimmer({
  width = "100%",
  height,
  borderRadius = 8,
  style,
  baseColor,
  highlightColor,
}: FacebookShimmerProps) {
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(shimmerAnimation, {
        toValue: 1,
        duration: 1300,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [shimmerAnimation]);

  const handleLayout = (event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  };

  const translateX = shimmerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-110, containerWidth + 110],
  });

  return (
    <View
      onLayout={handleLayout}
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: baseColor,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: 90,
          backgroundColor: highlightColor,
          opacity: 0.65,
          transform: [{ translateX }],
        }}
      />
    </View>
  );
}


export { FacebookShimmer };
