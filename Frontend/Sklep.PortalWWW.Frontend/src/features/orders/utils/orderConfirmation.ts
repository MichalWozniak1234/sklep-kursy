export type CheckoutStatus = "success" | "cancelled" | "pending";

export function parseCheckoutStatus(value: string | null | undefined): CheckoutStatus | undefined {
  if (value === "success" || value === "cancelled" || value === "pending") {
    return value;
  }

  if (value === "canceled") {
    return "cancelled";
  }

  return undefined;
}

export function buildOrderConfirmationHash(
  orderNumber: string | undefined,
  status: CheckoutStatus,
): string {
  const params = new URLSearchParams();
  params.set("status", status);
  if (orderNumber?.trim()) {
    params.set("orderNumber", orderNumber.trim());
  }

  return `#order-confirmation?${params.toString()}`;
}

function parseCheckoutFlag(value: string | null): CheckoutStatus | undefined {
  if (value === "success") {
    return "success";
  }

  if (value === "cancelled" || value === "canceled") {
    return "cancelled";
  }

  return undefined;
}

export function getCheckoutReturnFromLocation(): {
  orderNumber?: string;
  checkoutStatus: CheckoutStatus;
} | null {
  const hash = window.location.hash.replace(/^#/, "");
  const [hashPath, hashQueryString] = hash.split("?");
  const hashParams = new URLSearchParams(hashQueryString ?? "");
  const searchParams = new URLSearchParams(window.location.search);
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";

  const orderNumber =
    hashParams.get("orderNumber")?.trim() ||
    searchParams.get("orderNumber")?.trim() ||
    undefined;

  const checkoutStatus =
    parseCheckoutStatus(hashParams.get("status")) ??
    parseCheckoutStatus(searchParams.get("status")) ??
    parseCheckoutFlag(hashParams.get("checkout")) ??
    parseCheckoutFlag(searchParams.get("checkout"));

  const isConfirmationPath =
    pathname === "/order-confirmation" || hashPath === "order-confirmation";

  if (isConfirmationPath) {
    return { orderNumber, checkoutStatus: checkoutStatus ?? "success" };
  }

  if (checkoutStatus) {
    return { orderNumber, checkoutStatus };
  }

  return null;
}

export function syncCheckoutReturnUrl(
  orderNumber: string | undefined,
  status: CheckoutStatus,
): void {
  const nextHash = buildOrderConfirmationHash(orderNumber, status);
  const nextUrl = `${window.location.pathname === "/order-confirmation" ? "/" : window.location.pathname}${nextHash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (current !== nextUrl) {
    window.history.replaceState(null, "", nextUrl);
  }
}
