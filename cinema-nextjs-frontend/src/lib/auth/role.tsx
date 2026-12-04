export type AppRole = "ADMIN" | "STAFF" | "CUSTOMER" | "MEMBER" | "UNKNOWN";

function readPayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split(".")[1];
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");

    const binary = atob(base64);

    const json = decodeURIComponent(
      Array.from(binary)
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join(""),
    );

    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getCurrentRole(): AppRole {
  if (typeof window === "undefined") {
    return "UNKNOWN";
  }

  const token = localStorage.getItem("cinema_token");

  if (!token) {
    return "UNKNOWN";
  }

  const payload = readPayload(token);

  if (!payload) {
    return "UNKNOWN";
  }

  const claim =
    payload.role ??
    payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ??
    payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role"];

  const role = String(claim ?? "").toLowerCase();

  if (["1", "admin", "administrator"].includes(role)) {
    return "ADMIN";
  }

  if (["2", "staff", "employee", "nhanvien"].includes(role)) {
    return "STAFF";
  }

  if (role === "member") return "MEMBER";

  if (["0", "customer", "user", "khachhang"].includes(role)) {
    return "CUSTOMER";
  }

  return "UNKNOWN";
}
