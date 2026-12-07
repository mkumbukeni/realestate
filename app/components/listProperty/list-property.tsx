
import Ionicons from "@expo/vector-icons/Ionicons";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAppColorScheme as useColorScheme } from "@/app/components/theme/ThemeContext";

import { useAuth } from "@/app/components/auth/AuthContext";
import { addClient } from "@/app/services/client/clientService";
import { ConfirmationModal } from "@/app/components/listProperty/dialogs/ConfirmationModal";
import { LocationSelectorModal } from "@/app/components/listProperty/dialogs/LocationSelectorModal";
import { InputField, RadioButton, SectionTitle, SelectField } from "@/app/components/listProperty/fields/FormFields";
import { PhoneField } from "@/app/components/listProperty/fields/PhoneField";
import type { FormData, PostCode, SelectKey, SubmitPayload } from "@/app/components/listProperty/formTypes";

interface ListPropertyFormProps {
  onClose?: () => void;
  onSignIn?: () => void;
  onRegister?: () => void;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const PROPERTY_TYPES = [
  "Residential",
  "Commercial",
  "Industrial",
  "Agricultural",
];

const initialFormData: FormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  phoneCountryCode: "+265",
  phoneCountryIso: "MW",
  worthCheck: null,
  listingType: null,
  propertyType: null,
  region: null,
  district: null,
  area: null,
  visibility: null,
  description: "",
  minPrice: "0",
  maxPrice: "0",
  minBedrooms: "0",
  maxBedrooms: "0",
  waNotify: "no",
  waNumber: "",
  waCountryCode: "+265",
  waCountryIso: "MW",
};

/**
 * Builds the post-codes endpoint from EXPO_PUBLIC_API_URL.
 * Supports base URLs ending in /api/v2, /api, or the host alone.
 */
function getPostCodesUrl(): string {
  if (!API_URL) {
    throw new Error(
      "EXPO_PUBLIC_API_URL is not defined. Check your environment configuration.",
    );
  }

  const baseUrl = API_URL.replace(/\/+$/, "");

  if (/\/api\/v\d+$/i.test(baseUrl)) {
    return `${baseUrl.replace(/\/api\/v\d+$/i, "/api")}/v1/post-codes`;
  }

  if (/\/api$/i.test(baseUrl)) {
    return `${baseUrl}/v1/post-codes`;
  }

  return `${baseUrl}/api/v1/post-codes`;
}

/**
 * Combines a country calling code and phone number.
 * Avoids duplicating the calling code if it is already included.
 */
function combinePhoneNumber(
  countryCode: string,
  phone: string,
): string {
  const digits = phone.replace(/\D/g, "");
  const codeDigits = countryCode.replace(/\D/g, "");

  if (!digits) {
    return "";
  }

  if (codeDigits && digits.startsWith(codeDigits)) {
    return `+${digits}`;
  }

  const localDigits = digits.replace(/^0+/, "");

  return `${countryCode}${localDigits}`;
}

/**
 * Converts an account phone number into the local number
 * displayed beside the country calling-code picker.
 *
 * The app defaults to Malawi (+265). If the saved number
 * starts with +265 or 0265, that prefix is removed from the
 * editable number field to avoid displaying it twice.
 */
function getInitialPhoneNumber(phone: string): string {
  const trimmedPhone = phone.trim();

  if (trimmedPhone.startsWith("+265")) {
    return trimmedPhone.slice(4).replace(/\D/g, "");
  }

  if (trimmedPhone.startsWith("0265")) {
    return trimmedPhone.slice(4).replace(/\D/g, "");
  }

  if (trimmedPhone.startsWith("265")) {
    return trimmedPhone.slice(3).replace(/\D/g, "");
  }

  return trimmedPhone;
}

export default function ListPropertyForm({
  onClose,
  onSignIn,
  onRegister,
}: ListPropertyFormProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";

  const { isLoggedIn, user } = useAuth();

  const colors = {
    screen: isDark ? "#0d0d0d" : "#f3f4f6",
    surface: isDark ? "#171717" : "#ffffff",
    surfaceSecondary: isDark ? "#111111" : "#ffffff",
    input: isDark ? "#171717" : "#ffffff",
    inputDisabled: isDark ? "#121212" : "#f3f4f6",
    border: isDark ? "#404040" : "#d1d5db",
    borderSubtle: isDark ? "#303030" : "#e5e7eb",
    text: isDark ? "#ffffff" : "#111827",
    textSecondary: isDark ? "#d4d4d4" : "#374151",
    textMuted: isDark ? "#a3a3a3" : "#6b7280",
    placeholder: isDark ? "#737373" : "#9ca3af",
    icon: isDark ? "#a3a3a3" : "#6b7280",
    modalOverlay: "rgba(0,0,0,0.65)",
    modalSurface: isDark ? "#111111" : "#ffffff",
    optionSelected: isDark ? "#450a0a" : "#fef2f2",
    optionBackground: isDark ? "#171717" : "#ffffff",
    disabledText: isDark ? "#525252" : "#9ca3af",
  };

  const [formData, setFormData] =
    useState<FormData>(initialFormData);

  /*
   * Personal details come from the authenticated account.
   * The form displays the names as read-only text.
   *
   * AuthContext may expose firstName/lastName directly,
   * or only the backend's full name in user.name.
   */
  const toTrimmedString = (value: unknown): string =>
    typeof value === "string" ? value.trim() : "";

  const authenticatedEmail = toTrimmedString(
    user?.email,
  ).toLowerCase();

  const authenticatedFullName = toTrimmedString(
    user?.fullName ?? user?.name,
  );

  const nameParts = authenticatedFullName
    .split(/\s+/)
    .filter(Boolean);

  const authenticatedFirstName =
    toTrimmedString(user?.firstName) ||
    nameParts[0] ||
    "";

  const authenticatedLastName =
    toTrimmedString(user?.lastName) ||
    nameParts.slice(1).join(" ");

  const authenticatedPhone = toTrimmedString(
    user?.phoneNumber ?? user?.phone,
  );

  /*
   * Synchronize the account details when the user signs in,
   * signs out, or the authenticated account changes.
   *
   * The phone field is initialized from the account but is
   * still editable afterwards.
   */
  useEffect(() => {
    const savedPhone = getInitialPhoneNumber(
      authenticatedPhone,
    );

    setFormData((previous) => ({
      ...previous,
      firstName: authenticatedFirstName,
      lastName: authenticatedLastName,
      email: authenticatedEmail,
      phone: savedPhone,
      phoneCountryCode: "+265",
      phoneCountryIso: "MW",
    }));
  }, [
    authenticatedFirstName,
    authenticatedLastName,
    authenticatedEmail,
    authenticatedPhone,
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingPayload, setPendingPayload] =
    useState<SubmitPayload | null>(null);

  const [postalCodes, setPostalCodes] = useState<PostCode[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [locationError, setLocationError] = useState("");

  const [activeSelect, setActiveSelect] =
    useState<SelectKey | null>(null);
  const [optionSearch, setOptionSearch] = useState("");

  /**
   * Loads the available locations from the backend.
   */
  const loadLocations = useCallback(async () => {
    try {
      setLoadingLocations(true);
      setLocationError("");

      const response = await fetch(getPostCodesUrl(), {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      const responseText = await response.text();

      let result: { data?: PostCode[] };

      try {
        result = JSON.parse(responseText) as {
          data?: PostCode[];
        };
      } catch {
        throw new Error(
          "The server returned an invalid locations response.",
        );
      }

      if (!response.ok) {
        throw new Error(
          `Failed to load locations (${response.status}).`,
        );
      }

      if (!Array.isArray(result.data)) {
        throw new Error(
          "The locations response does not contain a valid data list.",
        );
      }

      setPostalCodes(result.data);
    } catch (error) {
      setLocationError(
        error instanceof Error
          ? error.message
          : "Unable to load locations. Please try again.",
      );
    } finally {
      setLoadingLocations(false);
    }
  }, []);

  useEffect(() => {
    void loadLocations();
  }, [loadLocations]);

  const regions = useMemo(
    () =>
      Array.from(
        new Set(
          postalCodes
            .map((item) => item.region)
            .filter(Boolean),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [postalCodes],
  );

  const districts = useMemo(
    () =>
      Array.from(
        new Set(
          postalCodes
            .filter(
              (item) => item.region === formData.region,
            )
            .map((item) => item.district_name)
            .filter(Boolean),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [postalCodes, formData.region],
  );

  const areas = useMemo(
    () =>
      Array.from(
        new Set(
          postalCodes
            .filter(
              (item) =>
                item.region === formData.region &&
                item.district_name === formData.district,
            )
            .map((item) => item.location_name)
            .filter(Boolean),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [postalCodes, formData.region, formData.district],
  );

  const selectOptions = useMemo(() => {
    switch (activeSelect) {
      case "propertyType":
        return PROPERTY_TYPES;
      case "region":
        return regions;
      case "district":
        return districts;
      case "area":
        return areas;
      default:
        return [];
    }
  }, [activeSelect, regions, districts, areas]);

  const filteredOptions = useMemo(() => {
    const query = optionSearch.trim().toLowerCase();

    if (!query) {
      return selectOptions;
    }

    return selectOptions.filter((option) =>
      option.toLowerCase().includes(query),
    );
  }, [selectOptions, optionSearch]);

  const selectTitle = useMemo(() => {
    switch (activeSelect) {
      case "propertyType":
        return "Select Property Type";
      case "region":
        return "Select Region";
      case "district":
        return "Select District";
      case "area":
        return "Select Area";
      default:
        return "Select an Option";
    }
  }, [activeSelect]);

  const updateField = <K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSubmitMessage("");
  };

  const openSelect = (field: SelectKey) => {
    if (field === "district" && !formData.region) {
      return;
    }

    if (field === "area" && !formData.district) {
      return;
    }

    setOptionSearch("");
    setActiveSelect(field);
  };

  const handleSelectOption = (value: string) => {
    switch (activeSelect) {
      case "propertyType":
        updateField("propertyType", value);
        break;

      case "region":
        setFormData((previous) => ({
          ...previous,
          region: value,
          district: null,
          area: null,
        }));
        setSubmitMessage("");
        break;

      case "district":
        setFormData((previous) => ({
          ...previous,
          district: value,
          area: null,
        }));
        setSubmitMessage("");
        break;

      case "area":
        updateField("area", value);
        break;
    }

    setActiveSelect(null);
    setOptionSearch("");
  };

  /**
   * Validates the form and prepares a payload.
   * Does not send the API request until confirmation.
   */
  const handleSubmit = () => {
    if (submitting || confirmVisible) {
      return;
    }

    if (!isLoggedIn) {
      setSubmitSuccess(false);
      setSubmitMessage(
        "Please sign in or register before submitting this request.",
      );
      return;
    }

    /*
     * Always use the authenticated name and email.
     * The user cannot modify those values in the UI.
     */
    const firstName = authenticatedFirstName;
    const lastName = authenticatedLastName;
    const email = authenticatedEmail;

    /*
     * The phone number comes from the editable input.
     */
    const phone = formData.phone.trim();

    if (!email) {
      setSubmitSuccess(false);
      setSubmitMessage(
        "Your signed-in account does not have an email address. Please sign out and sign in again.",
      );
      return;
    }

    if (!firstName || !lastName || !phone) {
      setSubmitSuccess(false);
      setSubmitMessage(
        "Your account must have a first name and last name, and you must provide a phone number.",
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubmitSuccess(false);
      setSubmitMessage("Your account email address is invalid.");
      return;
    }

    const fullPhone = combinePhoneNumber(
      formData.phoneCountryCode,
      phone,
    );

    if (!fullPhone) {
      setSubmitSuccess(false);
      setSubmitMessage("Please enter a valid phone number.");
      return;
    }

    if (
      !formData.listingType ||
      !formData.propertyType ||
      !formData.region ||
      !formData.district ||
      !formData.area
    ) {
      setSubmitSuccess(false);
      setSubmitMessage(
        "Please select the listing type, property type, region, district, and area.",
      );
      return;
    }

    if (!formData.visibility) {
      setSubmitSuccess(false);
      setSubmitMessage(
        "Please select whether this request is Public or Private.",
      );
      return;
    }

    if (
      formData.waNotify === "yes" &&
      !formData.waNumber.trim()
    ) {
      setSubmitSuccess(false);
      setSubmitMessage("Please enter your WhatsApp number.");
      return;
    }

    const minPrice = Number(formData.minPrice);
    const maxPrice = Number(formData.maxPrice);
    const minBedrooms = Number(formData.minBedrooms);
    const maxBedrooms = Number(formData.maxBedrooms);

    if (
      !Number.isFinite(minPrice) ||
      !Number.isFinite(maxPrice) ||
      !Number.isFinite(minBedrooms) ||
      !Number.isFinite(maxBedrooms) ||
      minPrice < 0 ||
      maxPrice < 0 ||
      minBedrooms < 0 ||
      maxBedrooms < 0
    ) {
      setSubmitSuccess(false);
      setSubmitMessage(
        "Prices and bedroom counts must be valid non-negative numbers.",
      );
      return;
    }

    if (maxPrice > 0 && minPrice > maxPrice) {
      setSubmitSuccess(false);
      setSubmitMessage(
        "Minimum price cannot be greater than maximum price.",
      );
      return;
    }

    if (
      maxBedrooms > 0 &&
      minBedrooms > maxBedrooms
    ) {
      setSubmitSuccess(false);
      setSubmitMessage(
        "Minimum bedrooms cannot be greater than maximum bedrooms.",
      );
      return;
    }

    const fullWhatsApp =
      formData.waNotify === "yes" &&
      formData.waNumber.trim()
        ? combinePhoneNumber(
            formData.waCountryCode,
            formData.waNumber,
          )
        : fullPhone;

    const payload: SubmitPayload = {
      first_name: firstName,
      last_name: lastName,
      email,
      phone: fullPhone,
      listing_type: formData.listingType,
      region: formData.region,
      district: formData.district,
      area: formData.area,
      min_price: minPrice,
      max_price: maxPrice,
      min_bedrooms: minBedrooms,
      max_bedrooms: maxBedrooms,
      property_type: formData.propertyType,
      wa_notify: formData.waNotify,
      wa_number: fullWhatsApp,
      visibility: formData.visibility,
      description: formData.description.trim(),
      worth_check: formData.worthCheck,
    };

    setSubmitMessage("");
    setSubmitSuccess(false);
    setPendingPayload(payload);
    setConfirmVisible(true);
  };

  /**
   * Sends the request only after the user confirms.
   */
  const confirmSubmit = async () => {
    if (submitting || !pendingPayload) {
      return;
    }

    try {
      setSubmitting(true);
      setSubmitMessage("");
      setSubmitSuccess(false);
      setConfirmVisible(false);

      const response = await addClient(pendingPayload);

      setSubmitSuccess(true);
      setSubmitMessage(
        response.message ||
          "Your property request has been submitted successfully.",
      );

      setPendingPayload(null);

      /*
       * Reset property requirements while retaining the
       * authenticated user's details and editable phone.
       */
      setFormData((previous) => ({
        ...initialFormData,
        firstName: authenticatedFirstName,
        lastName: authenticatedLastName,
        email: authenticatedEmail,
        phone: previous.phone,
        phoneCountryCode: previous.phoneCountryCode,
        phoneCountryIso: previous.phoneCountryIso,
      }));
    } catch (error) {
      setSubmitSuccess(false);
      setSubmitMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
      setPendingPayload(null);
    } finally {
      setSubmitting(false);
    }
  };

  const cancelConfirmation = () => {
    if (submitting) {
      return;
    }

    setConfirmVisible(false);
    setPendingPayload(null);
  };

  const requestSignIn = () => {
    if (onSignIn) {
      onSignIn();
    } else {
      Alert.alert(
        "Sign In",
        "Connect the onSignIn prop to your existing sign-in modal.",
      );
    }
  };

  const requestRegister = () => {
    if (onRegister) {
      onRegister();
    } else {
      Alert.alert(
        "Register",
        "Connect the onRegister prop to your existing registration modal.",
      );
    }
  };

  const formatPrice = (value: string) => {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
      return "Not specified";
    }

    return amount.toLocaleString();
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      style={{ backgroundColor: colors.screen }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 24 : 0}
    >
      <View
        className="flex-1"
        style={{ backgroundColor: colors.screen }}
      >
        {/* Header */}
        <View
          className="flex-row items-center justify-between border-b px-5 py-4"
          style={{ borderBottomColor: colors.borderSubtle }}
        >
          <View className="flex-1">
            <Text
              className="text-xl font-bold"
              style={{ color: colors.text }}
            >
              List a Property
            </Text>

            <Text
              className="mt-1 text-sm"
              style={{ color: colors.textMuted }}
            >
              Tell us what property you are looking for.
            </Text>
          </View>

          {onClose && (
            <TouchableOpacity
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close form"
              className="ml-3 h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: colors.surface }}
            >
              <Ionicons
                name="close"
                size={22}
                color={colors.text}
              />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 36,
          }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Account status */}
          <View
            className="mb-6 rounded-xl border p-4"
            style={{
              borderColor: colors.borderSubtle,
              backgroundColor: colors.surface,
            }}
          >
            <Text
              className="text-base font-semibold"
              style={{ color: colors.text }}
            >
              {isLoggedIn ? "Your account" : "Sign in required"}
            </Text>

            <Text
              className="mt-1 text-sm leading-5"
              style={{ color: colors.textMuted }}
            >
              {isLoggedIn
                ? "Your name and email come from your signed-in account. You can update your phone number."
                : "Sign in or register before submitting your request."}
            </Text>

            {!isLoggedIn && (
              <View className="mt-4 flex-row gap-3">
                <TouchableOpacity
                  onPress={requestSignIn}
                  accessibilityRole="button"
                  className="flex-1 items-center rounded-lg border px-4 py-3"
                  style={{ borderColor: "#dc2626" }}
                >
                  <Text className="font-semibold text-red-600">
                    Sign In
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={requestRegister}
                  accessibilityRole="button"
                  className="flex-1 items-center rounded-lg bg-red-600 px-4 py-3"
                >
                  <Text className="font-semibold text-white">
                    Register
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Personal information: names are read-only */}
          <SectionTitle
            title="Personal Information"
            isDark={isDark}
          />

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text
                className="mb-2 text-sm font-medium"
                style={{ color: colors.textSecondary }}
              >
                First Name
              </Text>

              <View
                className="min-h-[52px] justify-center rounded-xl border px-3 py-3"
                style={{
                  backgroundColor: colors.inputDisabled,
                  borderColor: colors.border,
                }}
              >
                <Text
                  className="text-base"
                  style={{ color: colors.text }}
                >
                  {authenticatedFirstName ||
                    "Sign in to load your name"}
                </Text>
              </View>
            </View>

            <View className="flex-1">
              <Text
                className="mb-2 text-sm font-medium"
                style={{ color: colors.textSecondary }}
              >
                Last Name
              </Text>

              <View
                className="min-h-[52px] justify-center rounded-xl border px-3 py-3"
                style={{
                  backgroundColor: colors.inputDisabled,
                  borderColor: colors.border,
                }}
              >
                <Text
                  className="text-base"
                  style={{ color: colors.text }}
                >
                  {authenticatedLastName ||
                    "Sign in to load your name"}
                </Text>
              </View>
            </View>
          </View>

          {/* Email is read-only */}
          <View
            className="mb-5 mt-5 rounded-lg border px-3 py-3"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.inputDisabled,
            }}
          >
            <Text
              className="mb-1 text-xs"
              style={{ color: colors.textMuted }}
            >
              Signed-in Email
            </Text>

            <Text
              className="text-sm"
              style={{ color: colors.text }}
            >
              {authenticatedEmail ||
                "Sign in to load your email address"}
            </Text>
          </View>

          {/* Phone is editable */}
          <PhoneField
            label="Phone Number"
            value={formData.phone}
            countryCode={formData.phoneCountryCode}
            countryIso={formData.phoneCountryIso}
            onChangeText={(value) => updateField("phone", value)}
            onCountryChange={(iso, callingCode) => {
              setFormData((previous) => ({
                ...previous,
                phoneCountryIso: iso,
                phoneCountryCode: callingCode,
              }));
              setSubmitMessage("");
            }}
            isDark={isDark}
          />

          {/* Property requirements */}
          <SectionTitle
            title="Property Requirements"
            isDark={isDark}
          />

          

         

          <Text
            className="mb-2 text-sm font-medium"
            style={{ color: colors.textSecondary }}
          >
            Listing Type
          </Text>

          <View className="mb-5 flex-row gap-3">
            <RadioButton
              label="For Rent"
              selected={formData.listingType === "rent"}
              onPress={() => updateField("listingType", "rent")}
              isDark={isDark}
            />

            <RadioButton
              label="For Sale"
              selected={formData.listingType === "sale"}
              onPress={() => updateField("listingType", "sale")}
              isDark={isDark}
            />
          </View>

          <SelectField
            label="Property Type"
            value={formData.propertyType}
            placeholder="Select property type"
            onPress={() => openSelect("propertyType")}
            isDark={isDark}
          />

          <SelectField
            label="Region"
            value={formData.region}
            placeholder={
              loadingLocations
                ? "Loading regions..."
                : "Select region"
            }
            onPress={() => openSelect("region")}
            disabled={
              loadingLocations || regions.length === 0
            }
            isDark={isDark}
          />

          <SelectField
            label="District"
            value={formData.district}
            placeholder={
              !formData.region
                ? "Select a region first"
                : loadingLocations
                  ? "Loading districts..."
                  : "Select district"
            }
            onPress={() => openSelect("district")}
            disabled={
              loadingLocations ||
              !formData.region ||
              districts.length === 0
            }
            isDark={isDark}
          />

          <SelectField
            label="Area"
            value={formData.area}
            placeholder={
              !formData.district
                ? "Select a district first"
                : loadingLocations
                  ? "Loading areas..."
                  : "Select area"
            }
            onPress={() => openSelect("area")}
            disabled={
              loadingLocations ||
              !formData.district ||
              areas.length === 0
            }
            isDark={isDark}
          />

          {loadingLocations && (
            <View className="mb-5 flex-row items-center">
              <ActivityIndicator
                size="small"
                color="#ef4444"
              />
              <Text
                className="ml-2 text-sm"
                style={{ color: colors.textMuted }}
              >
                Loading Malawi locations...
              </Text>
            </View>
          )}

          {!loadingLocations && locationError !== "" && (
            <View
              className="mb-5 rounded-xl border p-3"
              style={{
                borderColor: isDark ? "#7f1d1d" : "#fecaca",
                backgroundColor: isDark ? "#450a0a" : "#fef2f2",
              }}
            >
              <Text
                className="text-sm leading-5"
                style={{
                  color: isDark ? "#fca5a5" : "#b91c1c",
                }}
              >
                {locationError}
              </Text>

              <TouchableOpacity
                onPress={() => void loadLocations()}
                accessibilityRole="button"
                className="mt-3 self-start flex-row items-center rounded-lg border px-3 py-2"
                style={{
                  borderColor: isDark ? "#991b1b" : "#fca5a5",
                }}
              >
                <Ionicons
                  name="refresh"
                  size={16}
                  color={isDark ? "#fca5a5" : "#b91c1c"}
                />
                <Text
                  className="ml-2 text-sm font-semibold"
                  style={{
                    color: isDark ? "#fca5a5" : "#b91c1c",
                  }}
                >
                  Retry
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Budget and bedrooms */}
          <SectionTitle
            title="Budget and Bedrooms"
            isDark={isDark}
          />

          <View className="flex-row gap-3">
            <View className="flex-1">
              <InputField
                label="Minimum Price"
                placeholder="0"
                value={formData.minPrice}
                onChangeText={(value) =>
                  updateField("minPrice", value)
                }
                keyboardType="numeric"
                isDark={isDark}
              />
            </View>

            <View className="flex-1">
              <InputField
                label="Maximum Price"
                placeholder="0"
                value={formData.maxPrice}
                onChangeText={(value) =>
                  updateField("maxPrice", value)
                }
                keyboardType="numeric"
                isDark={isDark}
              />
            </View>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <InputField
                label="Minimum Bedrooms"
                placeholder="0"
                value={formData.minBedrooms}
                onChangeText={(value) =>
                  updateField("minBedrooms", value)
                }
                keyboardType="numeric"
                isDark={isDark}
              />
            </View>

            <View className="flex-1">
              <InputField
                label="Maximum Bedrooms"
                placeholder="0"
                value={formData.maxBedrooms}
                onChangeText={(value) =>
                  updateField("maxBedrooms", value)
                }
                keyboardType="numeric"
                isDark={isDark}
              />
            </View>
          </View>

          {/* Visibility */}
          <SectionTitle
            title="Availability"
            isDark={isDark}
          />

          <Text
            className="mb-2 text-sm font-medium"
            style={{ color: colors.textSecondary }}
          >
            Who can view this request?
          </Text>

          <View className="mb-5 flex-row gap-3">
            <RadioButton
              label="Public"
              selected={formData.visibility === "public"}
              onPress={() => updateField("visibility", "public")}
              isDark={isDark}
            />

            <RadioButton
              label="Private"
              selected={formData.visibility === "private"}
              onPress={() => updateField("visibility", "private")}
              isDark={isDark}
            />
          </View>

          <Text
            className="-mt-3 mb-5 text-xs leading-5"
            style={{ color: colors.textMuted }}
          >
            Public makes the request available for public viewing.
            Private access restrictions must also be enforced by the API.
          </Text>

          {/* WhatsApp preferences */}
          <SectionTitle
            title="WhatsApp Notifications"
            isDark={isDark}
          />

          <Text
            className="mb-2 text-sm font-medium"
            style={{ color: colors.textSecondary }}
          >
            Receive notifications on WhatsApp?
          </Text>

          <View className="mb-5 flex-row gap-3">
            <RadioButton
              label="Yes"
              selected={formData.waNotify === "yes"}
              onPress={() => updateField("waNotify", "yes")}
              isDark={isDark}
            />

            <RadioButton
              label="No"
              selected={formData.waNotify === "no"}
              onPress={() => updateField("waNotify", "no")}
              isDark={isDark}
            />
          </View>

          {formData.waNotify === "yes" && (
            <PhoneField
              label="WhatsApp Number"
              value={formData.waNumber}
              countryCode={formData.waCountryCode}
              countryIso={formData.waCountryIso}
              onChangeText={(value) =>
                updateField("waNumber", value)
              }
              onCountryChange={(iso, callingCode) => {
                setFormData((previous) => ({
                  ...previous,
                  waCountryIso: iso,
                  waCountryCode: callingCode,
                }));
                setSubmitMessage("");
              }}
              isDark={isDark}
            />
          )}

          {/* Additional information */}
          <SectionTitle
            title="Additional Information"
            isDark={isDark}
          />

          <Text
            className="mb-2 text-sm font-medium"
            style={{ color: colors.textSecondary }}
          >
            Description
          </Text>

          <TextInput
            className="mb-5 min-h-28 rounded-xl border px-4 py-3 text-base"
            style={{
              backgroundColor: colors.input,
              borderColor: colors.border,
              color: colors.text,
            }}
            placeholder="Enter any additional requirements"
            placeholderTextColor={colors.placeholder}
            value={formData.description}
            onChangeText={(value) =>
              updateField("description", value)
            }
            multiline
            textAlignVertical="top"
          />

          {/* Submission feedback */}
          {submitMessage !== "" && (
            <View
              className="mb-4 rounded-lg border p-3"
              style={{
                borderColor: submitSuccess
                  ? isDark
                    ? "#166534"
                    : "#86efac"
                  : isDark
                    ? "#7f1d1d"
                    : "#fca5a5",
                backgroundColor: submitSuccess
                  ? isDark
                    ? "#052e16"
                    : "#f0fdf4"
                  : isDark
                    ? "#450a0a"
                    : "#fef2f2",
              }}
            >
              <View className="flex-row items-start">
                <Ionicons
                  name={
                    submitSuccess
                      ? "checkmark-circle-outline"
                      : "alert-circle-outline"
                  }
                  size={19}
                  color={
                    submitSuccess
                      ? isDark
                        ? "#86efac"
                        : "#166534"
                      : isDark
                        ? "#fca5a5"
                        : "#b91c1c"
                  }
                  style={{
                    marginRight: 8,
                    marginTop: 1,
                  }}
                />

                <Text
                  className="flex-1 text-sm leading-5"
                  style={{
                    color: submitSuccess
                      ? isDark
                        ? "#86efac"
                        : "#166534"
                      : isDark
                        ? "#fca5a5"
                        : "#b91c1c",
                  }}
                >
                  {submitMessage}
                </Text>
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={() => {
              if (!isLoggedIn) {
                Alert.alert(
                  "Sign In Required",
                  "Please sign in or register before submitting this request.",
                  [
                    {
                      text: "Cancel",
                      style: "cancel",
                    },
                    {
                      text: "Sign In",
                      onPress: requestSignIn,
                    },
                    {
                      text: "Register",
                      onPress: requestRegister,
                    },
                  ],
                );
                return;
              }

              handleSubmit();
            }}
            disabled={submitting || confirmVisible}
            accessibilityRole="button"
            accessibilityLabel={
              isLoggedIn
                ? "Submit property request"
                : "Sign in to submit request"
            }
            className={`mb-4 min-h-14 flex-row items-center justify-center rounded-xl px-5 py-4 ${
              submitting || confirmVisible
                ? "bg-red-900"
                : "bg-red-600"
            }`}
          >
            {submitting ? (
              <>
                <ActivityIndicator
                  size="small"
                  color="#ffffff"
                />
                <Text className="ml-2 font-semibold text-white">
                  Submitting...
                </Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="paper-plane-outline"
                  size={18}
                  color="#ffffff"
                  style={{ marginRight: 8 }}
                />
                <Text className="font-semibold text-white">
                  {isLoggedIn
                    ? "Submit Request"
                    : "Sign In to Submit"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ConfirmationModal
        visible={confirmVisible} isDark={isDark} colors={colors}
        authenticatedFirstName={authenticatedFirstName}
        authenticatedLastName={authenticatedLastName}
        authenticatedEmail={authenticatedEmail} formData={formData}
        submitting={submitting} pendingPayload={pendingPayload}
        cancelConfirmation={cancelConfirmation} confirmSubmit={confirmSubmit}
        formatPrice={formatPrice} combinePhoneNumber={combinePhoneNumber}
      />
      <LocationSelectorModal
        activeSelect={activeSelect} selectTitle={selectTitle}
        filteredOptions={filteredOptions} optionSearch={optionSearch}
        setOptionSearch={setOptionSearch} setActiveSelect={setActiveSelect}
        formData={formData} handleSelectOption={handleSelectOption}
        locationError={locationError} loadLocations={loadLocations}
        isDark={isDark} colors={colors}
      />
    </KeyboardAvoidingView>
  );
}
