export interface CreateMyBuyerProfileRequest {
  firstName: string;
  middleName: string;
  lastName: string;
  pesel: string;
  gender: number;
  birthDate: string | null;
  contactPhoneNumber: string;
  contactEmail: string;
  identityDocumentType: number;
  identityDocumentNumber: string;
  country: string;
  city: string;
  street: string;
  houseNumber: string;
  apartmentNumber: string;
  postalCode: string;
  postOffice: string;
  invoiceBuyerKind: number;
  companyName: string;
  nip: string;
}

export interface BuyerProfileFormState {
  firstName: string;
  middleName: string;
  lastName: string;
  pesel: string;
  gender: string;
  birthDate: string;
  contactPhoneNumber: string;
  contactEmail: string;
  identityDocumentType: string;
  identityDocumentNumber: string;
  country: string;
  city: string;
  street: string;
  houseNumber: string;
  apartmentNumber: string;
  postalCode: string;
  postOffice: string;
  invoiceBuyerKind: string;
  companyName: string;
  nip: string;
}

export type BuyerProfileFieldErrors = Partial<Record<keyof BuyerProfileFormState, string>>;

export const genderOptions = [
  { value: "0", label: "Nieznana" },
  { value: "1", label: "Kobieta" },
  { value: "2", label: "Mężczyzna" },
  { value: "3", label: "Niebinarna" },
] as const;

export const identityDocumentTypeOptions = [
  { value: "0", label: "Dowód osobisty" },
  { value: "1", label: "Paszport" },
  { value: "2", label: "Karta pobytu" },
  { value: "3", label: "Prawo jazdy" },
  { value: "4", label: "Inny" },
] as const;

export const invoiceBuyerKindOptions = [
  { value: "0", label: "Osoba fizyczna" },
  { value: "1", label: "Firma" },
] as const;

export function createEmptyBuyerProfileFormState(contactEmail = ""): BuyerProfileFormState {
  return {
    firstName: "",
    middleName: "",
    lastName: "",
    pesel: "",
    gender: "0",
    birthDate: "",
    contactPhoneNumber: "",
    contactEmail,
    identityDocumentType: "0",
    identityDocumentNumber: "",
    country: "",
    city: "",
    street: "",
    houseNumber: "",
    apartmentNumber: "",
    postalCode: "",
    postOffice: "",
    invoiceBuyerKind: "0",
    companyName: "",
    nip: "",
  };
}

export function toCreateMyBuyerProfileRequest(
  formState: BuyerProfileFormState
): CreateMyBuyerProfileRequest {
  return {
    firstName: formState.firstName.trim(),
    middleName: formState.middleName.trim(),
    lastName: formState.lastName.trim(),
    pesel: formState.pesel.trim(),
    gender: Number(formState.gender),
    birthDate: formState.birthDate.trim() || null,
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

export function validateBuyerProfileForm(
  formState: BuyerProfileFormState
): BuyerProfileFieldErrors {
  const errors: BuyerProfileFieldErrors = {};

  if (!formState.firstName.trim()) {
    errors.firstName = "Uzupełnij imię.";
  }

  if (!formState.lastName.trim()) {
    errors.lastName = "Uzupełnij nazwisko.";
  }

  const contactEmail = formState.contactEmail.trim();
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    errors.contactEmail = "Podaj poprawny e-mail kontaktowy.";
  }

  if (formState.invoiceBuyerKind === "1") {
    if (!formState.companyName.trim()) {
      errors.companyName = "Uzupełnij nazwę firmy.";
    }

    const nipDigits = formState.nip.replace(/\D/g, "");
    if (nipDigits.length !== 10) {
      errors.nip = "Podaj 10-cyfrowy NIP.";
    }
  }

  return errors;
}
