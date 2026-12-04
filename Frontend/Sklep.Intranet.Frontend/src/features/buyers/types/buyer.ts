export interface Buyer {
  id: number;
  userId: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
  firstName: string;
  middleName: string;
  lastName: string;
  fullName: string;
  pesel: string;
  gender: number;
  genderLabel: string;
  birthDate: string | null;
  contactPhoneNumber: string;
  contactEmail: string;
  identityDocumentType: number;
  identityDocumentTypeLabel: string;
  identityDocumentNumber: string;
  country: string;
  city: string;
  street: string;
  houseNumber: string;
  apartmentNumber: string;
  postalCode: string;
  postOffice: string;
  invoiceBuyerKind: number;
  invoiceBuyerKindLabel: string;
  companyName: string;
  nip: string;
  orderCount: number;
  totalSpent: number;
  status: "Nowy" | "Aktywny" | "VIP";
}

export interface BuyerListItem {
  id: number;
  userId: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
  fullName: string;
  city: string;
  orderCount: number;
  totalSpent: number;
  status: "Nowy" | "Aktywny" | "VIP";
}

export interface BuyerPickerItem {
  id: number;
  fullName: string;
  email: string;
  contactEmail: string;
  orderCount: number;
  status: "Nowy" | "Aktywny" | "VIP";
  isActive: boolean;
}

export interface CreateBuyerRequest {
  userId: string;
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

export interface UpdateBuyerRequest extends CreateBuyerRequest {
  id: number;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
}
