export type DownloadFile = {
  content: string;
  filename: string;
  size: number;
  label: string;
};

export const CIPHER_METHODS = [
  { value: "caesar", label: "Caesar Cipher" },
  { value: "permute", label: "Permutation Cipher" },
  { value: "vigenere", label: "Vigenère Cipher" },
  { value: "playfair", label: "Playfair Cipher (8x8)" },
  { value: "hill", label: "Hill Cipher (2x2)" },
  { value: "des", label: "DES" },
  { value: "aes", label: "AES" },
  { value: "rc5", label: "RC5" },
] as const;

export const SUPPORTED_CIPHERS = CIPHER_METHODS.map(({ label }) =>
  label.replace(" Cipher", ""),
);

export const ATTACK_CIPHER_METHODS = CIPHER_METHODS.filter((m) =>
  ["caesar", "permute", "vigenere", "hill"].includes(m.value),
);

export const ALGO_SUFFIX_MAP: Record<string, string> = {
  caesar: "_CC",
  permute: "_PC",
  vigenere: "_VC",
  playfair: "_PFC",
  hill: "_HC",
  des: "_DC",
  aes: "_AES",
  rc5: "_RC5",
};

export function createTextInputFile(
  text: string,
  filename: string,
): File | null {
  if (text.trim().length === 0) return null;
  return new File([text], filename, { type: "text/plain" });
}

export function makeDownloadFile(
  content: string,
  filename: string,
  label: string,
): DownloadFile {
  return {
    content,
    filename,
    size: new Blob([content]).size,
    label,
  };
}

export function formatCipherKey(rawKey: unknown): string {
  if (typeof rawKey === "object" && rawKey !== null) {
    const record = rawKey as Record<string, unknown>;
    if ("matrix" in record && record.matrix !== undefined) {
      return JSON.stringify(record.matrix);
    }
    return JSON.stringify(rawKey);
  }
  return String(rawKey);
}

/**
 * Formats RC5/AES key file content consistently for Encrypt and Decrypt downloads.
 */
export function buildKeyDownloadText({
  method,
  rawKey,
  aesSize,
  rc5W,
  rc5R,
  rc5B,
}: {
  method: string | null;
  rawKey: unknown;
  aesSize: string;
  rc5W: string;
  rc5R: number;
  rc5B: number;
}): string {
  if (method === "rc5") {
    return (
      `Key: ${rawKey}\nWord Size (w): ${rc5W}-bit\n` +
      `Rounds (r): ${rc5R}\nKey Size (b): ${rc5B} bytes\n`
    );
  }
  if (method === "aes") {
    return `Key: ${rawKey}\nKey Size: ${aesSize}-bit\n`;
  }
  return formatCipherKey(rawKey);
}

/**
 * Infers AES bit size and RC5 byte size from a hex-encoded key string.
 */
export function inferHexKeyParams(keyVal: string): {
  aesSize?: string;
  rc5B?: number;
} {
  const bytes = Math.ceil(keyVal.length / 2);
  if (bytes <= 0) return {};

  const inferred: { aesSize?: string; rc5B?: number } = {
    rc5B: Math.max(0, Math.min(255, bytes)),
  };

  if (bytes <= 32) {
    if (bytes <= 16) inferred.aesSize = "128";
    else if (bytes <= 24) inferred.aesSize = "192";
    else inferred.aesSize = "256";
  }

  return inferred;
}

/**
 * Validates and serializes a 2x2 Hill cipher key matrix string for the API.
 */
export function serializeHillKey(raw: string): string {
  let matrix: unknown;
  try {
    matrix = JSON.parse(raw);
  } catch {
    throw new Error("Invalid Hill cipher key. Expected JSON 2x2 matrix.");
  }
  return JSON.stringify({ size: 2, matrix });
}

export function triggerFileDownload(file: DownloadFile): void {
  const url = URL.createObjectURL(
    new Blob([file.content], { type: "text/plain" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", file.filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
