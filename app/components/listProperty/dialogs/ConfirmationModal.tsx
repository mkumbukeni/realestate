import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { ActivityIndicator, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { ConfirmationRow } from "@/app/components/listProperty/fields/FormFields";
import type { FormData, SubmitPayload } from "@/app/components/listProperty/formTypes";

interface ConfirmationModalProps {
  visible: boolean; isDark: boolean;
  colors: { screen: string; surface: string; surfaceSecondary: string; input: string; inputDisabled: string; border: string; borderSubtle: string; text: string; textSecondary: string; textMuted: string; placeholder: string; icon: string; modalOverlay: string; modalSurface: string; optionSelected: string; optionBackground: string; disabledText: string };
  authenticatedFirstName: string; authenticatedLastName: string; authenticatedEmail: string;
  formData: FormData; submitting: boolean; pendingPayload: SubmitPayload | null;
  cancelConfirmation: () => void; confirmSubmit: () => Promise<void>;
  formatPrice: (value: string) => string; combinePhoneNumber: (countryCode: string, phone: string) => string;
}

export function ConfirmationModal(props: ConfirmationModalProps) {
  const { visible: confirmVisible, isDark, colors, authenticatedFirstName, authenticatedLastName, authenticatedEmail, formData, submitting, pendingPayload, cancelConfirmation, confirmSubmit, formatPrice, combinePhoneNumber } = props;
  return (
      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={cancelConfirmation}
        statusBarTranslucent
      >
        <View
          className="flex-1 items-center justify-center px-5"
          style={{ backgroundColor: colors.modalOverlay }}
        >
          <View
            className="w-full max-w-md rounded-3xl border p-5"
            style={{
              backgroundColor: colors.modalSurface,
              borderColor: colors.borderSubtle,
            }}
          >
            <View className="mb-4 items-center">
              <View
                className="mb-3 h-16 w-16 items-center justify-center rounded-full"
                style={{
                  backgroundColor: isDark ? "#450a0a" : "#fef2f2",
                }}
              >
                <Ionicons
                  name="clipboard-outline"
                  size={32}
                  color="#ef4444"
                />
              </View>

              <Text
                className="text-center text-xl font-bold"
                style={{ color: colors.text }}
              >
                Confirm Property Request
              </Text>

              <Text
                className="mt-2 text-center text-sm leading-5"
                style={{ color: colors.textMuted }}
              >
                Please review your details before submitting.
                Do you want to continue?
              </Text>
            </View>

            <ScrollView
              className="max-h-72"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                }}
              >
                <ConfirmationRow
                  label="Name"
                  value={`${authenticatedFirstName} ${authenticatedLastName}`.trim()}
                  colors={colors}
                />

                <ConfirmationRow
                  label="Email"
                  value={authenticatedEmail || "Not available"}
                  colors={colors}
                />

                <ConfirmationRow
                  label="Phone"
                  value={combinePhoneNumber(
                    formData.phoneCountryCode,
                    formData.phone,
                  )}
                  colors={colors}
                />

                <ConfirmationRow
                  label="Listing Type"
                  value={
                    formData.listingType === "rent"
                      ? "For Rent"
                      : "For Sale"
                  }
                  colors={colors}
                />

                <ConfirmationRow
                  label="Property Type"
                  value={formData.propertyType || "Not selected"}
                  colors={colors}
                />

                <ConfirmationRow
                  label="Location"
                  value={[
                    formData.area,
                    formData.district,
                    formData.region,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  colors={colors}
                />

                <ConfirmationRow
                  label="Price Range"
                  value={`${formatPrice(
                    formData.minPrice,
                  )} – ${formatPrice(formData.maxPrice)}`}
                  colors={colors}
                />

                <ConfirmationRow
                  label="Bedrooms"
                  value={`${formData.minBedrooms || "0"} – ${
                    formData.maxBedrooms || "0"
                  }`}
                  colors={colors}
                />

                <ConfirmationRow
                  label="Visibility"
                  value={
                    formData.visibility === "public"
                      ? "Public"
                      : "Private"
                  }
                  colors={colors}
                />

                <ConfirmationRow
                  label="WhatsApp Alerts"
                  value={
                    formData.waNotify === "yes"
                      ? "Enabled"
                      : "Disabled"
                  }
                  colors={colors}
                  last
                />
              </View>

              {formData.description.trim() !== "" && (
                <View className="mt-3">
                  <Text
                    className="mb-1 text-sm font-semibold"
                    style={{ color: colors.text }}
                  >
                    Additional Information
                  </Text>

                  <Text
                    className="text-sm leading-5"
                    style={{ color: colors.textMuted }}
                  >
                    {formData.description.trim()}
                  </Text>
                </View>
              )}

              <View
                className="mt-4 flex-row items-start rounded-xl border p-3"
                style={{
                  borderColor: isDark ? "#713f12" : "#fde68a",
                  backgroundColor: isDark ? "#29200b" : "#fffbeb",
                }}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color={isDark ? "#fbbf24" : "#92400e"}
                  style={{
                    marginRight: 8,
                    marginTop: 1,
                  }}
                />

                <Text
                  className="flex-1 text-xs leading-5"
                  style={{
                    color: isDark ? "#fcd34d" : "#92400e",
                  }}
                >
                  Confirm only if these details are correct.
                  Your property request will be sent when you
                  select Confirm & Submit.
                </Text>
              </View>
            </ScrollView>

            <View className="mt-5 flex-row gap-3">
              <TouchableOpacity
                onPress={cancelConfirmation}
                disabled={submitting}
                accessibilityRole="button"
                accessibilityLabel="Cancel property request submission"
                className="min-h-12 flex-1 items-center justify-center rounded-xl border px-3 py-3"
                style={{
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  opacity: submitting ? 0.6 : 1,
                }}
              >
                <Text
                  className="font-semibold"
                  style={{ color: colors.text }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => void confirmSubmit()}
                disabled={submitting || !pendingPayload}
                accessibilityRole="button"
                accessibilityLabel="Confirm and submit property request"
                className="min-h-12 flex-1 flex-row items-center justify-center rounded-xl bg-red-600 px-3 py-3"
                style={{
                  opacity:
                    submitting || !pendingPayload ? 0.6 : 1,
                }}
              >
                {submitting ? (
                  <ActivityIndicator
                    size="small"
                    color="#ffffff"
                  />
                ) : (
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color="#ffffff"
                    style={{ marginRight: 6 }}
                  />
                )}

                <Text className="font-semibold text-white">
                  {submitting
                    ? "Submitting..."
                    : "Confirm & Submit"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

  );
}
