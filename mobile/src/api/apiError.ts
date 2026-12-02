export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public messages: string[] = [],
  ) {
    super(message);
  }
}

export async function apiErrorFrom(res: Response): Promise<ApiError> {
  let body: any = null;
  try {
    body = await res.json();
  } catch {}
  const fieldMessages = Object.values(body?.errors ?? {})
    .flat()
    .filter((m): m is string => typeof m === "string");
  const text =
    typeof body?.detail === "string"
      ? body.detail
      : typeof body?.title === "string"
        ? body.title
        : "";
  return new ApiError(res.status, text, fieldMessages);
}

/** Ekranda gösterilecek mesaj listesi. 5xx ve ağ hatalarında genel metin kullanılır. */
export function errorMessages(err: unknown, fallback: string): string[] {
  if (err instanceof ApiError && err.status < 500) {
    if (err.messages.length) return err.messages;
    if (err.message) return [err.message];
  }
  return [fallback];
}
