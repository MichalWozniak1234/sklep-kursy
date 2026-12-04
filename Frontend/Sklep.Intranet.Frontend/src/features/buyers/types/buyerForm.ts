export type BuyerSortKey =
  | "id"
  | "fullName"
  | "email"
  | "city"
  | "status"
  | "orderCount"
  | "totalSpent";

export type BuyerSortDirection = "asc" | "desc";
export type BuyerTab = "personal" | "address" | "account" | "summary";

export interface BuyerFormState {
  id: number | null;
  userId: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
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
  orderCount: number;
  totalSpent: number;
  status: string;
}

export interface BuyerFiltersState {
  searchText: string;
  statusFilter: string;
  cityFilter: string;
}

export type EditableBuyerField = keyof BuyerFormState;

export const numericBuyerSortKeys: BuyerSortKey[] = ["id", "orderCount", "totalSpent"];

export const genderOptions = [
  { value: "0", label: "Nieznana" },
  { value: "1", label: "Kobieta" },
  { value: "2", label: "Mezczyzna" },
  { value: "3", label: "Niebinarna" },
] as const;

export const identityDocumentTypeOptions = [
  { value: "0", label: "Dowod osobisty" },
  { value: "1", label: "Paszport" },
  { value: "2", label: "Karta pobytu" },
  { value: "3", label: "Prawo jazdy" },
  { value: "4", label: "Inny" },
] as const;

export const invoiceBuyerKindOptions = [
  { value: "0", label: "Osoba fizyczna" },
  { value: "1", label: "Firma" },
] as const;

export const buyerStatusOptions = [
  { value: "Nowy", label: "Nowy" },
  { value: "Aktywny", label: "Aktywny" },
  { value: "VIP", label: "VIP" },
] as const;

export const emptyBuyerFormState: BuyerFormState = {
  id: null,
  userId: "",
  userName: "",
  email: "",
  isEmailConfirmed: false,
  isActive: true,
  firstName: "",
  middleName: "",
  lastName: "",
  pesel: "",
  gender: "0",
  birthDate: "",
  contactPhoneNumber: "",
  contactEmail: "",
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
  orderCount: 0,
  totalSpent: 0,
  status: "Nowy",
};

export const initialBuyerFiltersState: BuyerFiltersState = {
  searchText: "",
  statusFilter: "",
  cityFilter: "",
};
