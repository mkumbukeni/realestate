import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import type { Agent } from "@/app/types/agents/agent";
import { useTheme } from "@/app/components/theme/ThemeContext";
import { MessageInput } from "@/app/components/agents/detail/AgentDetailFields";

interface AgentMessageFormProps {
  agent: Agent;
  theme: ReturnType<typeof useTheme>["theme"];
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  setFirstName: (value: string) => void;
  setLastName: (value: string) => void;
  setEmail: (value: string) => void;
  setPhone: (value: string) => void;
  setMessage: (value: string) => void;
  sendingMessage: boolean;
  handleSendMessage: () => void;
}

export function AgentMessageForm({ agent, theme, firstName, lastName, email, phone, message, setFirstName, setLastName, setEmail, setPhone, setMessage, sendingMessage, handleSendMessage }: AgentMessageFormProps) {

    return (

      <View className="px-4">

        <View className="mb-8 mt-8">

          <Text

            className="text-2xl font-bold"

            style={{

              color: theme.text,

            }}

          >

            Leave a Message

          </Text>

          <Text

            className="mt-1 text-sm leading-5"

            style={{

              color: theme.textMuted,

            }}

          >

            Send a message directly to {agent.name || "this agent"}.

          </Text>

          <View

            className="mt-4 rounded-2xl p-4"

            style={{

              backgroundColor: theme.card,

              borderWidth: 1,

              borderColor: theme.border,

            }}

          >

            {/* ================================================= */}

            {/* FIRST NAME */}

            {/* ================================================= */}

            <MessageInput

              label="First Name"

              value={firstName}

              onChangeText={setFirstName}

              placeholder="Enter your first name"

              icon="person-outline"

              theme={theme}

              editable={!sendingMessage}

            />

            {/* ================================================= */}

            {/* LAST NAME */}

            {/* ================================================= */}

            <MessageInput

              label="Last Name"

              value={lastName}

              onChangeText={setLastName}

              placeholder="Enter your last name"

              icon="person-outline"

              theme={theme}

              editable={!sendingMessage}

            />

            {/* ================================================= */}

            {/* EMAIL */}

            {/* ================================================= */}

            <MessageInput

              label="Email"

              value={email}

              onChangeText={setEmail}

              placeholder="Enter your email"

              icon="mail-outline"

              keyboardType="email-address"

              autoCapitalize="none"

              theme={theme}

              editable={!sendingMessage}

            />

            {/* ================================================= */}

            {/* PHONE */}

            {/* ================================================= */}

            <MessageInput

              label="Phone Number"

              value={phone}

              onChangeText={setPhone}

              placeholder="Preferably a WhatsApp number"

              icon="call-outline"

              keyboardType="phone-pad"

              theme={theme}

              editable={!sendingMessage}

              helperText="Preferably a WhatsApp number"

            />

            {/* ================================================= */}

            {/* MESSAGE */}

            {/* ================================================= */}

            <View className="mt-1">

              <Text

                className="mb-2 text-sm font-semibold"

                style={{

                  color: theme.text,

                }}

              >

                Message

              </Text>

              <View

                className="rounded-xl"

                style={{

                  backgroundColor: theme.surface,

                  borderWidth: 1,

                  borderColor: theme.border,

                }}

              >

                <TextInput

                  value={message}

                  onChangeText={setMessage}

                  placeholder="Write your message..."

                  placeholderTextColor={theme.textMuted}

                  multiline

                  textAlignVertical="top"

                  editable={!sendingMessage}

                  className="px-4 py-3 text-sm"

                  style={{

                    color: theme.text,

                    minHeight: 140,

                    maxHeight: 220,

                  }}

                />

              </View>

            </View>

            {/* ================================================= */}

            {/* SEND MESSAGE BUTTON */}

            {/* ================================================= */}

            <Pressable

              onPress={handleSendMessage}

              disabled={sendingMessage}

              className="mt-5 min-h-[52px] flex-row items-center justify-center rounded-xl px-5"

              style={{

                backgroundColor: sendingMessage ? theme.textMuted : "#dc2626",

              }}

            >

              {sendingMessage ? (

                <ActivityIndicator size="small" color="#ffffff" />

              ) : (

                <Ionicons name="send-outline" size={20} color="#ffffff" />

              )}

              <Text className="ml-2 text-base font-bold text-white">

                {sendingMessage ? "Sending..." : "Send Message"}

              </Text>

            </Pressable>

          </View>

        </View>

      </View>

    );

}

