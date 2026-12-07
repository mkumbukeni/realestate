import { useState } from "react";
import { Alert } from "react-native";
import type { Agent } from "@/app/types/agents/agent";

export function useAgentMessageSender(agent: Agent | null, senderId: number | string | undefined) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  const handleSendMessage = async () => {
    const trimmedFirstName = firstName.trim();

    const trimmedLastName = lastName.trim();

    const trimmedEmail = email.trim();

    const trimmedPhone = phone.trim();

    const trimmedMessage = message.trim();

    // ----------------------------------------------------------

    // VALIDATION

    // ----------------------------------------------------------

    if (!trimmedFirstName) {
      Alert.alert("First Name Required", "Please enter your first name.");

      return;
    }

    if (!trimmedLastName) {
      Alert.alert("Last Name Required", "Please enter your last name.");

      return;
    }

    if (!trimmedEmail) {
      Alert.alert("Email Required", "Please enter your email address.");

      return;
    }

    if (!trimmedPhone) {
      Alert.alert(
        "Phone Number Required",

        "Please enter your phone number. Preferably use a WhatsApp number.",
      );

      return;
    }

    if (!trimmedMessage) {
      Alert.alert("Message Required", "Please enter your message.");

      return;
    }

    // ----------------------------------------------------------

    // USER / SENDER CHECK

    //

    // The sender_id must be the currently logged-in user's ID.

    // ----------------------------------------------------------

    if (
      senderId === undefined ||
      senderId === null ||
      String(senderId).trim() === ""
    ) {
      Alert.alert(
        "Sign In Required",

        "Please sign in before sending a message to the agent.",
      );

      return;
    }

    // ----------------------------------------------------------

    // AGENT CHECK

    // ----------------------------------------------------------

    if (!agent) {
      Alert.alert("Unable to Send", "Agent information is unavailable.");

      return;
    }

    // ----------------------------------------------------------

    // IMPORTANT:

    //

    // AgentDetails returns:

    //

    // data.id      = agent record ID

    // data.user.id = user ID

    //

    // Messaging expects the receiver USER ID.

    //

    // agent.userId therefore has priority.

    // ----------------------------------------------------------

    const receiverId = agent.userId ?? agent.id;

    if (
      receiverId === undefined ||
      receiverId === null ||
      String(receiverId).trim() === ""
    ) {
      Alert.alert("Unable to Send", "The agent's user ID is unavailable.");

      return;
    }

    // ----------------------------------------------------------

    // API URL

    // ----------------------------------------------------------

    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
      Alert.alert(
        "Configuration Error",

        "EXPO_PUBLIC_API_URL is not configured.",
      );

      return;
    }

    const endpoint = `${apiUrl.replace(/\/+$/, "")}/v2/messages/send`;

    // ----------------------------------------------------------

    // MESSAGE CONTENT

    //

    // The endpoint accepts:

    //

    // sender_id

    // receiver_id

    // message

    //

    // Since first name, last name, email and phone are not

    // separate fields in the supplied API, they are included

    // inside the message body.

    // ----------------------------------------------------------

    const formattedMessage =
      `Name: ${trimmedFirstName} ${trimmedLastName}\n` +
      `Email: ${trimmedEmail}\n` +
      `Phone: ${trimmedPhone}\n\n` +
      `Message:\n${trimmedMessage}`;

    try {
      setSendingMessage(true);

      console.log("================================================");

      console.log("Sending message to agent");

      console.log("Endpoint:", endpoint);

      console.log("Sender ID:", senderId);

      console.log("Receiver ID:", receiverId);

      console.log("================================================");

      const response = await fetch(endpoint, {
        method: "POST",

        headers: {
          Accept: "application/json",

          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          sender_id: senderId,

          receiver_id: receiverId,

          message: formattedMessage,
        }),
      });

      const responseText = await response.text().catch(() => "");

      let responseJson: unknown = null;

      try {
        responseJson = responseText ? JSON.parse(responseText) : null;
      } catch {
        responseJson = responseText;
      }

      console.log("Message API response:", responseJson);

      // --------------------------------------------------------

      // HANDLE API ERROR

      // --------------------------------------------------------

      if (!response.ok) {
        let errorMessage = `Message request failed (${response.status}).`;

        if (typeof responseJson === "object" && responseJson !== null) {
          const possibleResponse = responseJson as {
            message?: unknown;

            msg?: unknown;

            error?: unknown;
          };

          if (possibleResponse.message) {
            errorMessage = String(possibleResponse.message);
          } else if (possibleResponse.msg) {
            errorMessage = String(possibleResponse.msg);
          } else if (possibleResponse.error) {
            errorMessage = String(possibleResponse.error);
          }
        }

        throw new Error(errorMessage);
      }

      // --------------------------------------------------------

      // CLEAR FORM AFTER SUCCESS

      // --------------------------------------------------------

      setFirstName("");

      setLastName("");

      setEmail("");

      setPhone("");

      setMessage("");

      Alert.alert(
        "Message Sent",

        `Your message has been sent to ${agent.name || "the agent"}.`,
      );
    } catch (sendError) {
      console.error("================================================");

      console.error("Failed to send message:", sendError);

      console.error("================================================");

      Alert.alert(
        "Message Not Sent",

        sendError instanceof Error
          ? sendError.message
          : "Unable to send your message. Please try again.",
      );
    } finally {
      setSendingMessage(false);
    }
  };

  // ============================================================

  return {
    firstName, setFirstName,
    lastName, setLastName,
    email, setEmail,
    phone, setPhone,
    message, setMessage,
    sendingMessage,
    handleSendMessage,
  };
}
