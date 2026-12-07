import React, { useEffect, useRef } from "react";
import { Animated, Easing, ScrollView, View } from "react-native";

/* ============================================================
   FACEBOOK-STYLE SKELETON LOADER
   ============================================================ */

interface SkeletonBlockProps {
  width: number | `${number}%`;
  height: number;
  radius?: number;
  isDark: boolean;
  color?: string;
}

export function SkeletonBlock({
  width,
  height,
  radius = 8,
  isDark,
  color,
}: SkeletonBlockProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  const lightThemeColors = {
    from: "#c4c4c4",
    to: "#e7e7e7",
  };

  const darkThemeColors = {
    from: "#303030",
    to: "#505050",
  };

  const colors = isDark ? darkThemeColors : lightThemeColors;

  const backgroundColor = useRef(
    new Animated.Value(0),
  ).current;

  useEffect(() => {
    const opacityAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    opacityAnimation.start();

    return () => {
      opacityAnimation.stop();
      opacity.setValue(0);
    };
  }, [opacity]);

  useEffect(() => {
    const colorAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(backgroundColor, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(backgroundColor, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    );

    colorAnimation.start();

    return () => {
      colorAnimation.stop();
      backgroundColor.setValue(0);
    };
  }, [backgroundColor]);

  const animatedColor = backgroundColor.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.from, colors.to],
  });

  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: color ?? animatedColor,
        opacity: color ? opacity.interpolate({
          inputRange: [0, 1],
          outputRange: [0.65, 1],
        }) : 1,
      }}
    />
  );
}

/* ============================================================
   PROPERTY SKELETON
   ============================================================ */

export function PropertyLoadingSkeleton({ isDark }: { isDark: boolean }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      scrollEnabled={false}
      contentContainerStyle={{ gap: 14 }}
    >
      {[1, 2].map((item) => (
        <View
          key={item}
          style={{
            width: 260,
            padding: 10,
            borderRadius: 16,
            backgroundColor: isDark ? "#171717" : "#ffffff",
            borderWidth: 1,
            borderColor: isDark ? "#292929" : "#e5e7eb",
          }}
        >
          <SkeletonBlock
            width="100%"
            height={145}
            radius={12}
            isDark={isDark}
          />

          <View style={{ paddingTop: 13, gap: 10 }}>
            <SkeletonBlock
              width="75%"
              height={14}
              isDark={isDark}
            />

            <SkeletonBlock
              width="50%"
              height={12}
              isDark={isDark}
            />

            <View style={{ flexDirection: "row", gap: 12 }}>
              <SkeletonBlock
                width={55}
                height={12}
                isDark={isDark}
              />
              <SkeletonBlock
                width={55}
                height={12}
                isDark={isDark}
              />
              <SkeletonBlock
                width={55}
                height={12}
                isDark={isDark}
              />
            </View>

            <SkeletonBlock
              width="45%"
              height={17}
              isDark={isDark}
            />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

/* ============================================================
   AGENT SKELETON
   ============================================================ */

export function AgentLoadingSkeleton({ isDark }: { isDark: boolean }) {
  return (
    <View
      className={
        isDark
          ? "rounded-2xl border border-[#292929] bg-[#171717] p-4"
          : "rounded-2xl border border-gray-200 bg-white p-4"
      }
    >
      <View className="flex-row items-center">
        <SkeletonBlock
          width={68}
          height={68}
          radius={40}
          isDark={isDark}
        />

        <View className="ml-4 flex-1">
          <SkeletonBlock
            width="65%"
            height={15}
            isDark={isDark}
          />

          <View className="mt-3">
            <SkeletonBlock
              width="45%"
              height={12}
              isDark={isDark}
            />
          </View>

          <View className="mt-3">
            <SkeletonBlock
              width="75%"
              height={11}
              isDark={isDark}
            />
          </View>
        </View>
      </View>

      <View className="mt-5 flex-row justify-between">
        <SkeletonBlock
          width="28%"
          height={12}
          isDark={isDark}
        />
        <SkeletonBlock
          width="28%"
          height={12}
          isDark={isDark}
        />
        <SkeletonBlock
          width="28%"
          height={12}
          isDark={isDark}
        />
      </View>
    </View>
  );
}

/* ============================================================
   PROPERTY SECTION COMPONENT
   ============================================================ */
