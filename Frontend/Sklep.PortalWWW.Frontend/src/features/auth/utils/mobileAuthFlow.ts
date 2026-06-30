import { authApi } from "@/features/auth/api/authApi";

export interface MobileLoginParams {
  redirectUri: string;
  state: string;
  codeChallenge: string;
}

export function getMobileLoginParamsFromHash(): MobileLoginParams | null {
  const hash = window.location.hash.replace("#", "");
  const queryStart = hash.indexOf("?");
  if (queryStart < 0) {
    return null;
  }

  const path = hash.slice(0, queryStart);
  if (path !== "login" && path !== "register") {
    return null;
  }

  const params = new URLSearchParams(hash.slice(queryStart + 1));
  if (params.get("mobile") !== "1") {
    return null;
  }

  const redirectUri = params.get("redirect_uri") ?? "";
  const state = params.get("state") ?? "";
  const codeChallenge = params.get("code_challenge") ?? "";

  if (!redirectUri || !state || !codeChallenge) {
    return null;
  }

  return {
    redirectUri,
    state,
    codeChallenge,
  };
}

export function buildMobileAuthHash(
  page: "login" | "register",
  mobileLoginParams: MobileLoginParams,
): string {
  const search = new URLSearchParams({
    mobile: "1",
    redirect_uri: mobileLoginParams.redirectUri,
    state: mobileLoginParams.state,
    code_challenge: mobileLoginParams.codeChallenge,
  });

  return `#${page}?${search.toString()}`;
}

export async function redirectToMobileCallback(mobileLoginParams: MobileLoginParams) {
  const ticket = await authApi.createMobileLoginTicket({
    state: mobileLoginParams.state,
    codeChallenge: mobileLoginParams.codeChallenge,
    redirectUri: mobileLoginParams.redirectUri,
  });

  const callbackUrl = new URL(ticket.redirectUri);
  callbackUrl.searchParams.set("code", ticket.code);
  callbackUrl.searchParams.set("state", ticket.state);
  window.location.href = callbackUrl.toString();
}
