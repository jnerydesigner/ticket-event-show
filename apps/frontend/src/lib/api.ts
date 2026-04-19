import { env } from "@/config/env";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Requisicao falhou" }));
    throw new Error(error.message ?? JSON.stringify(error));
  }

  return response.json() as Promise<T>;
}
