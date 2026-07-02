/** Minimal client helper for consuming a plain-text streaming response. */
export async function consumeTextStream(
  response: Response,
  onDelta: (chunk: string) => void,
  signal?: AbortSignal
): Promise<string> {
  if (!response.body) throw new Error("Response has no body");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let full = "";

  try {
    // eslint-disable-next-line no-constant-condition
    while (true) {
      if (signal?.aborted) break;
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      if (chunk) {
        full += chunk;
        onDelta(chunk);
      }
    }
  } finally {
    reader.releaseLock();
  }

  return full;
}

export async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}
