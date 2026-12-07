import { useLocalSearchParams, useRouter } from "expo-router";

import React, { useCallback, useEffect, useState } from "react";

import { FlatList, RefreshControl, useWindowDimensions } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { AgentDetailsSkeleton } from "@/app/components/agents/detail/AgentDetailsSkeleton";
import { useAgentMessageSender } from "@/app/hooks/agents/useAgentMessageSender";
import { AgentMessageForm } from "@/app/components/agents/detail/AgentMessageForm";
import { EmptyAgentProperties } from "@/app/components/agents/detail/EmptyAgentProperties";
import { AgentNotFoundScreen } from "@/app/components/agents/detail/AgentNotFoundScreen";
import { AgentProfileHeader } from "@/app/components/agents/detail/AgentProfileHeader";
import { AgentDetailHeader } from "@/app/components/agents/detail/AgentDetailHeader";
import { AgentPropertyListItem } from "@/app/components/agents/detail/AgentPropertyListItem";

import { useAuth } from "@/app/components/auth/AuthContext";

import AuthRequiredModal from "@/app/components/auth/AuthRequiredModal";

import LoginModal from "@/app/components/auth/LoginModal";

import RegisterModal from "@/app/components/auth/RegisterModal";

import type { Agent } from "@/app/types/agents/agent";
import type { Property } from "@/app/types/properties/property";

import SideMenu from "@/app/components/sidebar/SideMenu";

import { useTheme } from "@/app/components/theme/ThemeContext";

import { fetchAgentDetails } from "@/app/services/properties/propertyApi";

export default function AgentDetailsScreen() {
  const router = useRouter();

  const { theme } = useTheme();

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const { user, isLoggedIn } = useAuth();

  const params = useLocalSearchParams<{
    id?: string | string[];
  }>();

  const agentId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [agent, setAgent] = useState<Agent | null>(null);

  const [properties, setProperties] = useState<Property[]>([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [menuVisible, setMenuVisible] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const {
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    phone,
    setPhone,
    message,
    setMessage,
    sendingMessage,
    handleSendMessage,
  } = useAgentMessageSender(agent, user?.id);

  // ============================================================

  // AUTHENTICATION / PROPERTY ACCESS

  // ============================================================

  const [pendingProperty, setPendingProperty] = useState<Property | null>(null);

  const [authModalVisible, setAuthModalVisible] = useState(false);

  const [loginModalVisible, setLoginModalVisible] = useState(false);

  const [registerModalVisible, setRegisterModalVisible] = useState(false);

  // ============================================================

  // LOAD AGENT + ASSOCIATED PROPERTIES

  //

  // GET /v2/agents/{agentId}

  //

  // This endpoint returns both:

  //

  // 1. The agent

  // 2. The properties associated with that agent

  // ============================================================

  const loadAgentDetails = useCallback(
    async (isRefresh = false) => {
      if (!agentId) {
        setAgent(null);

        setProperties([]);

        setError("Agent ID is missing.");

        setLoading(false);

        setRefreshing(false);

        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        console.log("================================================");

        console.log("Loading agent details");

        console.log("Agent ID:", agentId);

        console.log("================================================");

        const result = await fetchAgentDetails(agentId);

        console.log("Agent details result:", result);

        console.log("Agent:", result.agent);

        console.log("Associated properties:", result.properties);

        console.log("Associated property count:", result.properties.length);

        setAgent(result.agent);

        setProperties(
          Array.isArray(result.properties) ? result.properties : [],
        );
      } catch (requestError) {
        console.error("================================================");

        console.error("Failed to load agent details:", requestError);

        console.error("================================================");

        setAgent(null);

        setProperties([]);

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load agent details.",
        );
      } finally {
        setLoading(false);

        setRefreshing(false);
      }
    },

    [agentId],
  );

  // ============================================================

  // INITIAL LOAD

  // ============================================================

  useEffect(() => {
    void loadAgentDetails(false);
  }, [loadAgentDetails]);

  // ============================================================

  // REFRESH

  // ============================================================

  const handleRefresh = () => {
    void loadAgentDetails(true);
  };

  // ============================================================

  // BACK

  // ============================================================

  const handleBack = () => {
    router.back();
  };

  // ============================================================

  // PROPERTY PRESS

  //

  // IMPORTANT:

  //

  // Properties listed by an agent must also follow the same

  // authentication rule used elsewhere in the app.

  //

  // Logged in:

  //     Open property details.

  //

  // Logged out:

  //     Remember the selected property and show the

  //     authentication-required modal.

  // ============================================================

  const handlePropertyPress = (property: Property) => {
    if (!property?.id) {
      return;
    }

    // ----------------------------------------------------------

    // USER IS ALREADY LOGGED IN

    // ----------------------------------------------------------

    if (isLoggedIn) {
      router.push({
        pathname: "/(tabs)/properties/[id]",

        params: {
          id: String(property.id),
        },
      });

      return;
    }

    // ----------------------------------------------------------

    // USER IS NOT LOGGED IN

    //

    // Remember the property so that after successful login

    // or registration/login the user can continue to it.

    // ----------------------------------------------------------

    setPendingProperty(property);

    setAuthModalVisible(true);
  };

  // ============================================================

  // AUTH REQUIRED -> LOGIN

  // ============================================================

  const handleAuthLogin = () => {
    setAuthModalVisible(false);

    setLoginModalVisible(true);
  };

  // ============================================================

  // AUTH REQUIRED -> REGISTER

  // ============================================================

  const handleAuthRegister = () => {
    setAuthModalVisible(false);

    setRegisterModalVisible(true);
  };

  // ============================================================

  // LOGIN SUCCESS

  //

  // After login, open the property that the user originally

  // attempted to view.

  // ============================================================

  const handleLoginSuccess = (
    _email: string,

    _response: Record<string, unknown>,
  ) => {
    setLoginModalVisible(false);

    const propertyToOpen = pendingProperty;

    setPendingProperty(null);

    if (propertyToOpen?.id) {
      router.push({
        pathname: "/(tabs)/properties/[id]",

        params: {
          id: String(propertyToOpen.id),
        },
      });
    }
  };

  // ============================================================

  // REGISTRATION COMPLETE

  //

  // Registration itself does not automatically open the

  // property. Keep pendingProperty and move the user to Login.

  // ============================================================

  const handleRegistrationComplete = () => {
    setRegisterModalVisible(false);

    setLoginModalVisible(true);
  };

  // ============================================================

  // LEAVE A MESSAGE

  //

  // IMPORTANT:

  //

  // This is used as ListFooterComponent so it appears AFTER

  // all associated properties.

  // ============================================================

  // LOADING SCREEN
  // ============================================================

  if (loading) {
    return <AgentDetailsSkeleton theme={theme} />;
  }

  // ============================================================

  // AGENT NOT FOUND

  // ============================================================

  if (!agent) {
    return (
      <AgentNotFoundScreen
        error={error}
        theme={theme}
        onBack={handleBack}
        onRetry={() => void loadAgentDetails(false)}
      />
    );
  }

  // MAIN SCREEN

  // ============================================================

  return (
    <SafeAreaView
      className="flex-1"

      style={{
        backgroundColor: theme.background,
      }}

      edges={["top", "left", "right"]}
    >
      {/* ====================================================== */}

      {/* HEADER */}

      {/* ====================================================== */}

      <AgentDetailHeader
        agentId={agent.id}
        theme={theme}
        onBack={handleBack}
        onMenu={() => setMenuVisible(true)}
      />

      {/* CONTENT */}

      {/* ====================================================== */}

      <FlatList
        data={properties}

        keyExtractor={(item) => String(item.id)}

        renderItem={({ item }) => (
          <AgentPropertyListItem
            property={item}
            onPress={handlePropertyPress}
          />
        )}

        ListHeaderComponent={
          <AgentProfileHeader
            agent={agent}
            propertyCount={properties.length}
            isLandscape={isLandscape}
            theme={theme}
          />
        }

        ListEmptyComponent={
          <EmptyAgentProperties
            loading={loading}
            error={error}
            theme={theme}
            onRetry={() => void loadAgentDetails(false)}
          />
        }

        ListFooterComponent={
          <AgentMessageForm
            agent={agent}
            theme={theme}
            firstName={firstName}
            lastName={lastName}
            email={email}
            phone={phone}
            message={message}
            setFirstName={setFirstName}
            setLastName={setLastName}
            setEmail={setEmail}
            setPhone={setPhone}
            setMessage={setMessage}
            sendingMessage={sendingMessage}
            handleSendMessage={handleSendMessage}
          />
        }

        contentContainerStyle={{
          paddingBottom: 35,
        }}

        showsVerticalScrollIndicator={false}

        refreshControl={
          <RefreshControl
            refreshing={refreshing}

            onRefresh={handleRefresh}

            tintColor={theme.accent}
          />
        }

        keyboardShouldPersistTaps="handled"

        removeClippedSubviews
      />

      {/* ====================================================== */}

      {/* SIDE MENU */}

      {/* ====================================================== */}

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />

      {/* ====================================================== */}

      {/* AUTH REQUIRED MODAL */}

      {/* ====================================================== */}

      <AuthRequiredModal
        visible={authModalVisible}

        onClose={() => {
          setAuthModalVisible(false);

          setPendingProperty(null);
        }}

        onLogin={handleAuthLogin}

        onRegister={handleAuthRegister}
      />

      {/* ====================================================== */}

      {/* LOGIN MODAL */}

      {/* ====================================================== */}

      <LoginModal
        visible={loginModalVisible}

        onClose={() => {
          setLoginModalVisible(false);
        }}

        onLogin={handleLoginSuccess}

        onRegister={() => {
          setLoginModalVisible(false);

          setRegisterModalVisible(true);
        }}
      />

      {/* ====================================================== */}

      {/* REGISTER MODAL */}

      {/* ====================================================== */}

      <RegisterModal
        visible={registerModalVisible}

        onClose={() => {
          setRegisterModalVisible(false);
        }}

        onRegister={handleRegistrationComplete}

        onLogin={() => {
          setRegisterModalVisible(false);

          setLoginModalVisible(true);
        }}
      />
    </SafeAreaView>
  );
}

// ============================================================
