
import React, { useCallback, useState, useEffect, useRef } from "react";
import {
  AppState,
  Animated,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Keyboard,
} from "react-native";

import MorricsLogo from "../../../assets/images/imorrcs.svg";
import REAL_ESTATE_AFRICA_KNOWLEDGE from "@/data/realEstateAfricaKnowledge";
import { useTheme } from "@/app/components/theme/ThemeContext";
import { useAuth } from "@/app/components/auth/AuthContext";

interface ChatMessage {
  role: "user" | "bot";
  text: string;
}

const WELCOME_MESSAGES = [
  "Hello! How can I assist you with your Imorrcs Real Estate questions today? 🙂",
  "Hi there! Do you have any questions about our services or real estate processes? 😊",
  "Welcome! I'm here to provide information and guidance. What would you like to know?",
  "Hey! Need help understanding anything about buying, selling, or renting? Feel free to ask!",
  "Greetings! How can I make your Imorrcs experience easier today?",
  "Hi! Ask me anything about Imorrcs Real Estate and I'll do my best to help.",
  "Hello! Let me know if you need clarification on any real estate topics. 🙂",
  "Welcome to Imorrcs! How can I assist you with information today?",
  "Hi there! Have any questions about properties, processes, or services? 😊",
  "Hello! I'm here to answer your questions and guide you through real estate topics. 🙂",
];

function getWelcomeMessage(firstName: string) {
  const welcome =
    WELCOME_MESSAGES[
      Math.floor(Math.random() * WELCOME_MESSAGES.length)
    ];

  if (!firstName) return welcome;

  const message = welcome.replace(
    /^(?:Hello|Hi there|Hi|Welcome(?: to Imorrcs)?|Hey|Greetings)[!,]?\s*/i,
    "",
  );

  return `Hi ${firstName}! ${message}`;
}

const KEYBOARD_COMPOSER_GAP = 28;
const MIN_INPUT_HEIGHT = 56;
const MAX_INPUT_HEIGHT = 128;
const CHAT_SESSION_TIMEOUT = 60 * 60 * 1000;

function TypingDots({ color }: { color: string }) {
  const dots = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    const animations = dots.map((dot, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 140),
          Animated.timing(dot, {
            toValue: 1,
            duration: 280,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 280,
            useNativeDriver: true,
          }),
          Animated.delay((2 - index) * 140),
        ]),
      ),
    );

    animations.forEach((animation) => animation.start());
    return () => animations.forEach((animation) => animation.stop());
  }, [dots]);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="AI is preparing a reply"
      className="my-2 ml-2 flex-row items-center gap-1.5"
    >
      {dots.map((dot, index) => (
        <Animated.View
          key={index}
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: color,
            opacity: dot.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
            transform: [{ scale: dot.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.2] }) }],
          }}
        />
      ))}
    </View>
  );
}

interface GeminiResponse {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
  error?: { message?: string };
}

const isTemporaryGeminiError = (status: number, message: string) =>
  [408, 429, 500, 502, 503, 504].includes(status) ||
  /high demand|overloaded|temporarily unavailable/i.test(message);

const getFriendlyGeminiError = (status: number) => {
  if (status === 400) return "I couldn't process that. Try rephrasing your question.";
  if (status === 401 || status === 403) {
    return "The AI assistant isn't authorized right now. Please contact support.";
  }
  if (status === 404) return "The AI model is unavailable. Please try again later.";
  if ([408, 429, 500, 502, 503, 504].includes(status)) {
    return "The assistant is busy. Please try again in a moment.";
  }
  return "I couldn't get an answer just now. Please try again.";
};

async function generateGeminiReply(
  apiKey: string,
  history: ChatMessage[],
) {
  const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
  let lastStatus = 503;

  for (const [modelIndex, model] of models.entries()) {
    const attempts = modelIndex === 0 ? 2 : 1;

    for (let attempt = 0; attempt < attempts; attempt++) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: REAL_ESTATE_AFRICA_KNOWLEDGE }],
            },
            contents: [
              ...history.slice(-10).map((message) => ({
                role: message.role === "bot" ? "model" : "user",
                parts: [{ text: message.text }],
              })),
            ],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 320,
            },
          }),
        },
      );

      const responseBody = await response.text();
      let data: GeminiResponse;

      try {
        data = JSON.parse(responseBody) as GeminiResponse;
      } catch {
        data = {};
      }

      if (response.ok) {
        const reply = data.candidates?.[0]?.content?.parts
          ?.filter((part) => !part.thought)
          ?.map((part) => part.text ?? "")
          .join("")
          .trim();

        if (reply) return reply;

        throw new Error("Gemini returned an empty response.");
      }

      const providerMessage = data.error?.message ?? "";
      lastStatus = response.status;

      if (!isTemporaryGeminiError(response.status, providerMessage)) {
        if (!(response.status === 404 && modelIndex === 0)) {
          throw new Error(getFriendlyGeminiError(response.status));
        }
      }

      if (modelIndex === 0 && attempt < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 700));
      }
    }
  }

  console.warn("Gemini models were unavailable", { status: lastStatus });
  throw new Error(getFriendlyGeminiError(lastStatus));
}

export const ChatWidget: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [inputHeight, setInputHeight] = useState(MIN_INPUT_HEIGHT);
  const [loading, setLoading] = useState(false);
  const [showTypingIndicator, setShowTypingIndicator] = useState(false);
  const [keyboardOverlap, setKeyboardOverlap] = useState(0);
  const [lastActivityAt, setLastActivityAt] = useState(Date.now);

  const scrollViewRef = useRef<ScrollView>(null);
  const rootRef = useRef<View>(null);
  const keyboardScreenY = useRef<number | null>(null);
  const lastActivityRef = useRef(lastActivityAt);
  const activeRequestId = useRef(0);

  // Application theme
  const { isDark, theme } = useTheme();
  const { isLoggedIn, isLoading: authLoading, user } = useAuth();

  const firstNameValue =
    typeof user?.firstName === "string" ? user.firstName.trim() : "";
  const accountName =
    firstNameValue || user?.fullName || user?.name || "";
  const firstName = isLoggedIn
    ? accountName.trim().split(/\s+/)[0] ?? ""
    : "";
  const firstNameRef = useRef(firstName);
  firstNameRef.current = firstName;

  const accentColor = theme.accent;

  const markChatActivity = useCallback(() => {
    const now = Date.now();
    lastActivityRef.current = now;
    setLastActivityAt(now);
  }, []);

  const expireChatSession = useCallback(() => {
    const now = Date.now();
    activeRequestId.current += 1;
    lastActivityRef.current = now;
    setLastActivityAt(now);
    setMessages([
      {
        role: "bot",
        text: firstName
          ? `Hi ${firstName}! Your chat session expired after an hour of inactivity. Your conversation has been cleared. What can I help you with?`
          : "Your chat session expired after an hour of inactivity. Your conversation has been cleared. What can I help you with?",
      },
    ]);
    setInput("");
    setInputHeight(MIN_INPUT_HEIGHT);
    setShowTypingIndicator(false);
    setLoading(false);
  }, [firstName]);

  useEffect(() => {
    const remaining = CHAT_SESSION_TIMEOUT - (Date.now() - lastActivityAt);
    const timeout = setTimeout(
      expireChatSession,
      Math.max(0, remaining),
    );

    return () => clearTimeout(timeout);
  }, [lastActivityAt, expireChatSession]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (
        state === "active" &&
        Date.now() - lastActivityRef.current >= CHAT_SESSION_TIMEOUT
      ) {
        expireChatSession();
      }
    });

    return () => subscription.remove();
  }, [expireChatSession]);

  const measureKeyboardOverlap = (screenY: number) => {
    rootRef.current?.measureInWindow((_x, y, _width, height) => {
      setKeyboardOverlap(
        Math.max(0, y + height - screenY) + KEYBOARD_COMPOSER_GAP,
      );
    });
  };

  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      "keyboardDidShow",
      ({ endCoordinates }) => {
        keyboardScreenY.current = endCoordinates.screenY;
        measureKeyboardOverlap(endCoordinates.screenY);
      },
    );
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      keyboardScreenY.current = null;
      setKeyboardOverlap(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // Automatically scroll to latest message
  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({
      animated: true,
    });
  }, [messages, loading]);

  // Typing animation
  const typeMessage = async (text: string) => {
    setShowTypingIndicator(false);
    setLoading(false);

    setMessages((prev) => [
      ...prev,
      { role: "bot", text: "" },
    ]);

    for (let i = 0; i < text.length; i++) {
      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          role: "bot",
          text: text.slice(0, i + 1),
        };

        return updated;
      });

      await new Promise((resolve) =>
        setTimeout(resolve, 10)
      );
    }
  };

  // Start a new chat
  const startNewChat = async () => {
    if (loading) return;

    activeRequestId.current += 1;
    markChatActivity();
    setMessages([]);
    setInput("");
    setShowTypingIndicator(false);
    setLoading(true);

    const welcome = getWelcomeMessage(firstName);

    await typeMessage(welcome);
  };

  // Send message to Gemini
  const sendMessage = async (manualText?: string) => {
    const text = (manualText ?? input).trim();

    if (!text || loading) return;

    markChatActivity();
    const history = [...messages, { role: "user" as const, text }].slice(-10);
    const requestId = ++activeRequestId.current;

    // Add user message
    setMessages((prev) => [
      ...prev,
      { role: "user", text },
    ]);

    setInput("");
    setShowTypingIndicator(true);
    setLoading(true);

    try {
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_API_KEY;

      if (!apiKey) {
        throw new Error("The AI assistant isn't configured right now. Please contact support.");
      }

      const reply = await generateGeminiReply(apiKey, history);
      if (requestId !== activeRequestId.current) return;
      await typeMessage(reply);

    } catch (error) {
      if (requestId !== activeRequestId.current) return;
      console.error("AI Chat Error:", error);
      setShowTypingIndicator(false);

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: `⚠️ ${
            error instanceof Error && /network|fetch|timeout/i.test(error.message)
              ? "I can't reach the assistant. Check your connection and try again."
              : error instanceof Error
                ? error.message
                : "I couldn't get an answer just now. Please try again."
          }`,
        },
      ]);

      setLoading(false);
    }
  };

  // Initialize chat
  useEffect(() => {
    if (authLoading) return;

    const welcome = getWelcomeMessage(firstNameRef.current);

    let cancelled = false;

    const initializeChat = async () => {
      setLoading(true);

      setMessages([
        {
          role: "bot",
          text: "",
        },
      ]);

      for (let i = 0; i < welcome.length; i++) {
        if (cancelled) return;

        setMessages([
          {
            role: "bot",
            text: welcome.slice(0, i + 1),
          },
        ]);

        await new Promise((resolve) =>
          setTimeout(resolve, 10)
        );
      }

      if (!cancelled) {
        setLoading(false);
      }
    };

    initializeChat();

    return () => {
      cancelled = true;
    };
  }, [authLoading]);

  return (
    <View
      ref={rootRef}
      onLayout={() => {
        if (keyboardScreenY.current !== null) {
          measureKeyboardOverlap(keyboardScreenY.current);
        }
      }}
      className={`flex-1 w-full overflow-hidden ${
        isDark ? "bg-neutral-900" : "bg-white"
      }`}
    >

      {/* Header */}
      <View
        className={`flex-row items-center justify-between p-3 border-b ${
          isDark
            ? "bg-neutral-800 border-neutral-700"
            : "bg-gray-200 border-gray-300"
        }`}
      >
        <View className="flex-row items-center gap-3">
          <MorricsLogo
            width={40}
            height={40}
            color={isDark ? "#FFFFFF" : "#000000"}
          />

          <Text
            className={`text-lg font-semibold ${
              isDark ? "text-white" : "text-black"
            }`}
          >
            AI Assistant
          </Text>
        </View>

        <View className="flex-row items-center gap-3">
          {/* New Chat */}
          <TouchableOpacity
            onPress={startNewChat}
            disabled={loading || authLoading}
          >
            <Text
              style={{ color: accentColor }}
              className={`text-sm font-semibold ${
                loading || authLoading ? "opacity-40" : ""
              }`}
            >
              New Chat
            </Text>
          </TouchableOpacity>

        </View>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        className={`flex-1 ${
          isDark ? "bg-zinc-950" : "bg-gray-100"
        }`}
        contentContainerClassName="p-3"
        contentContainerStyle={{
          paddingBottom: inputHeight + 32 + keyboardOverlap,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg, index) => (
          <View
            key={index}
            className={`flex-row mb-3 ${
              msg.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <View
              style={
                msg.role === "user"
                  ? { backgroundColor: accentColor }
                  : undefined
              }
              className={`max-w-[85%] p-3 rounded-xl shadow-sm ${
                msg.role === "bot"
                  ? isDark
                    ? "bg-neutral-800 rounded-bl-none"
                    : "bg-white border border-gray-200 rounded-bl-none"
                  : "rounded-br-none"
              }`}
            >
              <Text
                className={`text-sm leading-5 ${
                  msg.role === "bot"
                    ? isDark
                      ? "text-gray-200"
                      : "text-gray-900"
                    : "text-white"
                }`}
              >
                {msg.text}
              </Text>
            </View>
          </View>
        ))}

        {/* Typing indicator */}
        {showTypingIndicator && <TypingDots color={accentColor} />}
      </ScrollView>

      {/* Input */}
      <View
        style={{
          position: "absolute",
          right: 0,
          bottom: keyboardOverlap,
          left: 0,
          zIndex: 10,
          elevation: 10,
        }}
        className={`flex-row items-center p-2 border-t ${
          isDark
            ? "bg-neutral-800 border-neutral-700"
            : "bg-gray-50 border-gray-200"
        }`}
      >
        <TextInput
          className={`flex-1 px-3 py-3 mr-2 rounded-lg border text-sm ${
            isDark
              ? "bg-neutral-900 text-white border-neutral-700"
              : "bg-white text-black border-gray-300"
          }`}
          style={{ height: inputHeight, maxHeight: MAX_INPUT_HEIGHT }}
          placeholder="Ask about Imorrcs services..."
          placeholderTextColor="#9ca3af"
          value={input}
          onChangeText={(value) => {
            setInput(value);
            markChatActivity();
          }}
          onContentSizeChange={(event) => {
            const nextHeight = Math.min(
              MAX_INPUT_HEIGHT,
              Math.max(MIN_INPUT_HEIGHT, event.nativeEvent.contentSize.height + 24),
            );
            setInputHeight(nextHeight);
          }}
          editable={!loading && !authLoading}
          multiline
          textAlignVertical="top"
          returnKeyType="send"
          blurOnSubmit
          onSubmitEditing={() => sendMessage()}
        />

        {/* Send button */}
        <TouchableOpacity
          onPress={() => sendMessage()}
          disabled={loading || authLoading || !input.trim()}
          style={{ backgroundColor: accentColor }}
          className={`h-14 px-4 rounded-lg items-center justify-center ${
            loading || authLoading || !input.trim() ? "opacity-50" : ""
          }`}
        >
          <Text className="text-white text-sm font-semibold">
            Send
          </Text>
        </TouchableOpacity>
      </View>

    </View>
  );
};
