import axios from "axios";
import type {
  Buyer,
  BuyerListItem,
  CreateBuyerRequest,
  UpdateBuyerRequest,
} from "@/features/buyers/types/buyer";
import type { BuyerFormState } from "@/features/buyers/types/buyerForm";
import { createValidationResult } from "@/utils/validation";

export function toBuyerFormState(buyer: Buyer): BuyerFormState {
  return {
    id: buyer.id,
    userId: buyer.userId,
    userName: buyer.userName,
    email: buyer.email,
    isEmailConfirmed: buyer.isEmailConfirmed,
    isActive: buyer.isActive,
    firstName: buyer.firstName,
    middleName: buyer.middleName,
    lastName: buyer.lastName,
    pesel: buyer.pesel,
    gender: buyer.gender.toString(),
    birthDate: buyer.birthDate ?? "",
    contactPhoneNumber: buyer.contactPhoneNumber,
    contactEmail: buyer.contactEmail,
    identityDocumentType: buyer.identityDocumentType.toString(),
    identityDocumentNumber: buyer.identityDocumentNumber,
    country: buyer.country,
    city: buyer.city,
    street: buyer.street,
    houseNumber: buyer.houseNumber,
    apartmentNumber: buyer.apartmentNumber,
    postalCode: buyer.postalCode,
    postOffice: buyer.postOffice,
    invoiceBuyerKind: String(buyer.invoiceBuyerKind ?? 0),
    companyName: buyer.companyName ?? "",
    nip: buyer.nip ?? "",
    orderCount: buyer.orderCount,
    totalSpent: buyer.totalSpent,
    status: buyer.status,
  };
}

export function toBuyerListItem(buyer: Buyer): BuyerListItem {
  return {
    id: buyer.id,
    userId: buyer.userId,
    userName: buyer.userName,
    email: buyer.email,
    isEmailConfirmed: buyer.isEmailConfirmed,
    isActive: buyer.isActive,
    fullName: buyer.fullName,
    city: buyer.city,
    orderCount: buyer.orderCount,
    totalSpent: buyer.totalSpent,
    status: buyer.status,
  };
}

export function getBuyerValidationResult(formState: BuyerFormState) {
  const userIdMissing = !formState.userId.trim();
  const firstNameMissing = !formState.firstName.trim();
  const lastNameMissing = !formState.lastName.trim();
  const contactEmailValue = formState.contactEmail.trim();
  const contactEmailInvalid =
    Boolean(contactEmailValue) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmailValue);
  const companyMissing = formState.invoiceBuyerKind === "1" && !formState.companyName.trim();
  const nipDigits = formState.nip.replace(/\D/g, "");
  const nipInvalid = formState.invoiceBuyerKind === "1" && nipDigits.length !== 10;

  return createValidationResult(
    [
      ["userId", userIdMissing ? "Wybierz konto użytkownika." : null],
      ["firstName", firstNameMissing ? "Uzupełnij imię." : null],
      ["lastName", lastNameMissing ? "Uzupełnij nazwisko." : null],
      ["contactEmail", contactEmailInvalid ? "Podaj poprawny e-mail kontaktowy." : null],
      ["companyName", companyMissing ? "Uzupełnij nazwę firmy." : null],
      ["nip", nipInvalid ? "Podaj 10-cyfrowy NIP." : null],
    ],
    [
      ...(userIdMissing ? ["Konto użytkownika"] : []),
      ...(firstNameMissing ? ["Imię"] : []),
      ...(lastNameMissing ? ["Nazwisko"] : []),
      ...(contactEmailInvalid ? ["E-mail kontaktowy"] : []),
      ...(companyMissing ? ["Nazwa firmy"] : []),
      ...(nipInvalid ? ["NIP"] : []),
    ]
  );
}

export function getBuyerValidationError(formState: BuyerFormState) {
  return getBuyerValidationResult(formState).message;
}

export function toCreateBuyerRequest(formState: BuyerFormState): CreateBuyerRequest {
  return {
    userId: formState.userId.trim(),
    firstName: formState.firstName.trim(),
    middleName: formState.middleName.trim(),
    lastName: formState.lastName.trim(),
    pesel: formState.pesel.trim(),
    gender: Number(formState.gender),
    birthDate: formState.birthDate || null,
    contactPhoneNumber: formState.contactPhoneNumber.trim(),
    contactEmail: formState.contactEmail.trim(),
    identityDocumentType: Number(formState.identityDocumentType),
    identityDocumentNumber: formState.identityDocumentNumber.trim(),
    country: formState.country.trim(),
    city: formState.city.trim(),
    street: formState.street.trim(),
    houseNumber: formState.houseNumber.trim(),
    apartmentNumber: formState.apartmentNumber.trim(),
    postalCode: formState.postalCode.trim(),
    postOffice: formState.postOffice.trim(),
    invoiceBuyerKind: Number(formState.invoiceBuyerKind),
    companyName: formState.companyName.trim(),
    nip: formState.nip.trim(),
  };
}

export function toUpdateBuyerRequest(formState: BuyerFormState): UpdateBuyerRequest {
  return {
    id: formState.id!,
    userName: formState.userName.trim(),
    email: formState.email.trim(),
    isEmailConfirmed: formState.isEmailConfirmed,
    isActive: formState.isActive,
    ...toCreateBuyerRequest(formState),
  };
}

export function getBuyersApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as unknown;

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof (data as { message?: unknown }).message === "string" &&
      (data as { message: string }).message.trim()
    ) {
      return (data as { message: string }).message;
    }

    // ASP.NET ModelState errors (ValidationProblemDetails): { errors: { Field: ["msg", ...] } }
    if (data && typeof data === "object" && "errors" in data) {
      const errors = (data as { errors?: unknown }).errors;
      if (errors && typeof errors === "object") {
        const firstMessage = Object.values(errors as Record<string, unknown>)
          .flatMap((value) => (Array.isArray(value) ? value : []))
          .find((value) => typeof value === "string" && value.trim());
        if (typeof firstMessage === "string") {
          return firstMessage;
        }
      }
    }
  }

  return fallbackMessage;
}
