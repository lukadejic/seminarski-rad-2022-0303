// mali wrapper oko fetch-a za pozive nasem API-ju

export async function api<T = unknown>(
  url: string,
  options: Omit<RequestInit, "body"> & { body?: unknown } = {},
) {
  const { body, headers, ...rest } = options;

  const res = await fetch(url, {
    ...rest,
    credentials: "include",
    cache: "no-store",
    headers: body !== undefined ? { "Content-Type": "application/json", ...headers } : headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error ?? `Zahtev nije uspeo (${res.status})`);
  }
  return data as T;
}

export function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Nepoznata greska";
}
