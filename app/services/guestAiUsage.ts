import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export const GUEST_AI_DAILY_MESSAGE_LIMIT = 3;
const GUEST_AI_USAGE_KEY = "imorrcs_guest_chat_daily_usage";

type GuestUsage = { date: string; count: number };

let cachedUsage: GuestUsage | null = null;
let usageQueue: Promise<unknown> = Promise.resolve();

export function getGuestAiLocalDateKey() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

async function readStoredUsage(): Promise<GuestUsage | null> {
  const serialized =
    Platform.OS === "web"
      ? globalThis.localStorage?.getItem(GUEST_AI_USAGE_KEY) ?? null
      : await SecureStore.getItemAsync(GUEST_AI_USAGE_KEY);
  if (!serialized) return null;

  try {
    const value = JSON.parse(serialized) as GuestUsage;
    if (typeof value.date !== "string" || typeof value.count !== "number") {
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

async function persistUsage(usage: GuestUsage) {
  cachedUsage = usage;
  const serialized = JSON.stringify(usage);
  if (Platform.OS === "web") {
    globalThis.localStorage?.setItem(GUEST_AI_USAGE_KEY, serialized);
  } else {
    await SecureStore.setItemAsync(GUEST_AI_USAGE_KEY, serialized);
  }
}

async function getUsageForToday(): Promise<GuestUsage> {
  const today = getGuestAiLocalDateKey();
  let stored: GuestUsage | null = null;
  try {
    stored = await readStoredUsage();
  } catch {
    stored = cachedUsage;
  }

  const usage = {
    date: today,
    count:
      stored?.date === today
        ? Math.min(GUEST_AI_DAILY_MESSAGE_LIMIT, Math.max(0, stored.count))
        : 0,
  };

  if (stored?.date !== today) {
    try {
      await persistUsage(usage);
    } catch {
      cachedUsage = usage;
    }
  } else {
    cachedUsage = usage;
  }

  return usage;
}

export async function getGuestAiMessageCount() {
  return (await getUsageForToday()).count;
}

export function consumeGuestAiMessage() {
  const operation = usageQueue.then(async () => {
    const usage = await getUsageForToday();
    if (usage.count >= GUEST_AI_DAILY_MESSAGE_LIMIT) {
      return { allowed: false, count: usage.count };
    }

    const nextUsage = { ...usage, count: usage.count + 1 };
    try {
      await persistUsage(nextUsage);
    } catch {
      cachedUsage = nextUsage;
    }

    return { allowed: true, count: nextUsage.count };
  });

  usageQueue = operation.then(() => undefined, () => undefined);
  return operation;
}
