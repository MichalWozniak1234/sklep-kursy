import axios from "axios";
import type {
  CreateWorkerRequest,
  Worker,
  WorkerListItem,
  UpdateWorkerRequest,
} from "@/features/workers/types/worker";
import type { WorkerFormState } from "@/features/workers/types/workerForm";
import { createValidationResult } from "@/utils/validation";

export function toWorkerFormState(worker: Worker): WorkerFormState {
  return {
    id: worker.id,
    firstName: worker.firstName,
    lastName: worker.lastName,
    contactEmail: worker.contactEmail,
    contactPhone: worker.contactPhone,
    departmentId: String(worker.departmentId),
    jobPositionId: String(worker.jobPositionId),
    status: String(worker.status),
    employeeNumber: worker.employeeNumber,
    notes: worker.notes,
    institutionalEmail: worker.institutionalEmail,
    hasPortalAccount: worker.hasPortalAccount,
    portalFunctionIds: worker.portalFunctionIds.map(String),
  };
}

export function toWorkerListItem(worker: Worker): WorkerListItem {
  return {
    id: worker.id,
    firstName: worker.firstName,
    lastName: worker.lastName,
    fullName: worker.fullName,
    contactEmail: worker.contactEmail,
    contactPhone: worker.contactPhone,
    departmentId: worker.departmentId,
    departmentName: worker.departmentName,
    jobPositionId: worker.jobPositionId,
    jobPositionName: worker.jobPositionName,
    status: worker.status,
    statusLabel: worker.statusLabel,
    institutionalEmail: worker.institutionalEmail,
    hasPortalAccount: worker.hasPortalAccount,
  };
}

export function getWorkerValidationResult(formState: WorkerFormState) {
  const firstNameMissing = !formState.firstName.trim();
  const lastNameMissing = !formState.lastName.trim();
  const emailValue = formState.contactEmail.trim();
  const emailMissing = emailValue.length === 0;
  const emailInvalid =
    emailValue.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);
  const phoneValue = formState.contactPhone.trim();
  const phoneMissing = phoneValue.length === 0;
  const phoneInvalid =
    phoneValue.length > 0 && !/^[+]?[\d\s().-]{5,}$/.test(phoneValue);
  const departmentMissing = !formState.departmentId.trim();
  const jobPositionMissing = !formState.jobPositionId.trim();

  return createValidationResult(
    [
      ["firstName", firstNameMissing ? "Uzupelnij imie pracownika." : null],
      ["lastName", lastNameMissing ? "Uzupelnij nazwisko pracownika." : null],
      [
        "contactEmail",
        emailMissing
          ? "Uzupelnij mail kontaktowy."
          : emailInvalid
            ? "Mail kontaktowy ma nieprawidlowy format."
            : null,
      ],
      [
        "contactPhone",
        phoneMissing
          ? "Uzupelnij telefon kontaktowy."
          : phoneInvalid
            ? "Telefon kontaktowy ma nieprawidlowy format."
            : null,
      ],
      ["departmentId", departmentMissing ? "Wybierz dzial." : null],
      ["jobPositionId", jobPositionMissing ? "Wybierz stanowisko." : null],
    ],
    [
      ...(firstNameMissing ? ["Imie"] : []),
      ...(lastNameMissing ? ["Nazwisko"] : []),
      ...(emailMissing || emailInvalid ? ["Mail kontaktowy"] : []),
      ...(phoneMissing || phoneInvalid ? ["Telefon"] : []),
      ...(departmentMissing ? ["Dzial"] : []),
      ...(jobPositionMissing ? ["Stanowisko"] : []),
    ]
  );
}

export function toCreateWorkerRequest(formState: WorkerFormState): CreateWorkerRequest {
  return {
    firstName: formState.firstName.trim(),
    lastName: formState.lastName.trim(),
    contactEmail: formState.contactEmail.trim(),
    contactPhone: formState.contactPhone.trim(),
    departmentId: Number(formState.departmentId),
    jobPositionId: Number(formState.jobPositionId),
    status: Number(formState.status),
    employeeNumber: formState.employeeNumber.trim(),
    notes: formState.notes.trim(),
  };
}

export function toUpdateWorkerRequest(formState: WorkerFormState): UpdateWorkerRequest {
  return {
    id: formState.id!,
    ...toCreateWorkerRequest(formState),
  };
}

export function getWorkersApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}
