import axios from "axios";
import type {
  Buyer,
  CreateBuyerRequest,
  UpdateBuyerRequest,
} from "@/features/buyers/types/buyer";
import type { BuyerFormState } from "@/features/buyers/types/buyerForm";
import { createValidationResult } from "@/utils/validation";

export function toBuyerFormState(buyer: Buyer): BuyerFormState {
  return {
    id: buyer.id,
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
    orderCount: buyer.orderCount,
    totalSpent: buyer.totalSpent,
    status: buyer.status,
  };
}

export function getBuyerValidationResult(formState: BuyerFormState) {
  const userNameMissing = !formState.userName.trim();
  const emailMissing = !formState.email.trim();
  const firstNameMissing = !formState.firstName.trim();
  const lastNameMissing = !formState.lastName.trim();

  return createValidationResult(
    [
      ["userName", userNameMissing ? "Uzupełnij login." : null],
      ["email", emailMissing ? "Uzupełnij adres e-mail." : null],
      ["firstName", firstNameMissing ? "Uzupełnij imię." : null],
      ["lastName", lastNameMissing ? "Uzupełnij nazwisko." : null],
    ],
    [
      ...(userNameMissing ? ["Login"] : []),
      ...(emailMissing ? ["E-mail"] : []),
      ...(firstNameMissing ? ["Imię"] : []),
      ...(lastNameMissing ? ["Nazwisko"] : []),
    ]
  );
}

export function getBuyerValidationError(formState: BuyerFormState) {
  return getBuyerValidationResult(formState).message;
}

export function toCreateBuyerRequest(formState: BuyerFormState): CreateBuyerRequest {
  return {
    userName: formState.userName.trim(),
    email: formState.email.trim(),
    isEmailConfirmed: formState.isEmailConfirmed,
    isActive: formState.isActive,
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
  };
}

export function toUpdateBuyerRequest(formState: BuyerFormState): UpdateBuyerRequest {
  return {
    id: formState.id!,
    ...toCreateBuyerRequest(formState),
  };
}

export function getBuyersApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}
