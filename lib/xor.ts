export interface XorByteStep {
  index: number;
  cipherByte: number;
  keyByte: number;
  plainByte: number;
  cipherHex: string;
  keyChar: string;
  plainChar: string;
  cipherBin: string;
  keyBin: string;
  plainBin: string;
}

export const W1SEGUY_CHALLENGE = {
  plaintext: 'THM{xor_key_is_now_plaintext!}',
  key: 'K3y5!',
  knownPrefix: 'THM{',
  knownSuffix: '}',
} as const;

export function toHexByte(byte: number): string {
  return (byte & 0xff).toString(16).padStart(2, '0');
}

export function toBinByte(byte: number): string {
  return (byte & 0xff).toString(2).padStart(8, '0');
}

export function sanitizeHex(input: string): string {
  return input.replace(/[^0-9a-fA-F]/g, '').toLowerCase();
}

export function hexToBytes(hex: string): number[] {
  const clean = sanitizeHex(hex);
  const out: number[] = [];
  for (let i = 0; i + 1 < clean.length; i += 2) {
    out.push(parseInt(clean.slice(i, i + 2), 16));
  }
  return out;
}

export function stringToBytes(text: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    bytes.push(text.charCodeAt(i) & 0xff);
  }
  return bytes;
}

export function bytesToDisplayText(bytes: number[]): string {
  return bytes
    .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
    .join('');
}

export function xorEncryptHex(plaintext: string, key: string): string {
  const plainBytes = stringToBytes(plaintext);
  const keyBytes = stringToBytes(key);
  if (keyBytes.length === 0) {
    return plainBytes.map(toHexByte).join('');
  }
  return plainBytes
    .map((b, i) => toHexByte(b ^ keyBytes[i % keyBytes.length]))
    .join('');
}

export function xorDecryptHex(cipherHex: string, key: string): {
  plaintext: string;
  steps: XorByteStep[];
} {
  const cipherBytes = hexToBytes(cipherHex);
  const keyBytes = stringToBytes(key);

  const steps: XorByteStep[] = cipherBytes.map((cipherByte, index) => {
    const keyByte = keyBytes.length > 0 ? keyBytes[index % keyBytes.length] : 0;
    const plainByte = cipherByte ^ keyByte;
    return {
      index,
      cipherByte,
      keyByte,
      plainByte,
      cipherHex: toHexByte(cipherByte),
      keyChar: keyByte >= 32 && keyByte <= 126 ? String.fromCharCode(keyByte) : '.',
      plainChar: plainByte >= 32 && plainByte <= 126 ? String.fromCharCode(plainByte) : '.',
      cipherBin: toBinByte(cipherByte),
      keyBin: toBinByte(keyByte),
      plainBin: toBinByte(plainByte),
    };
  });

  return {
    plaintext: steps.map((s) => s.plainChar).join(''),
    steps,
  };
}

/**
 * Known-plaintext repeating-key XOR recovery (mirroring TryHackMe W1seGuy):
 * Given a known 4-byte prefix ("THM{") and 1-byte suffix ("}") with key length 5,
 * every key byte is mathematically determined by C[i] XOR P[i].
 */
export function recoverXorKeyFromPrefix(
  cipherHex: string,
  knownPrefix: string = W1SEGUY_CHALLENGE.knownPrefix,
  knownSuffix: string = W1SEGUY_CHALLENGE.knownSuffix,
  keyLength = 5,
): { recoveredKey: string; plaintext: string } {
  const cipherBytes = hexToBytes(cipherHex);
  const prefixBytes = stringToBytes(knownPrefix);
  const suffixBytes = stringToBytes(knownSuffix);

  if (cipherBytes.length === 0 || keyLength <= 0) {
    return { recoveredKey: '', plaintext: '' };
  }

  const keySlot = new Array<number | null>(keyLength).fill(null);

  for (let i = 0; i < Math.min(prefixBytes.length, cipherBytes.length); i++) {
    keySlot[i % keyLength] = cipherBytes[i] ^ prefixBytes[i];
  }

  for (let s = 0; s < suffixBytes.length; s++) {
    const cipherIdx = cipherBytes.length - suffixBytes.length + s;
    if (cipherIdx >= 0) {
      const slot = cipherIdx % keyLength;
      if (keySlot[slot] === null) {
        keySlot[slot] = cipherBytes[cipherIdx] ^ suffixBytes[s];
      }
    }
  }

  const recoveredKey = keySlot
    .map((b) => (b !== null && b >= 32 && b <= 126 ? String.fromCharCode(b) : '?'))
    .join('');

  const { plaintext } = xorDecryptHex(cipherHex, recoveredKey);
  return { recoveredKey, plaintext };
}

export const INITIAL_CIPHER_HEX = xorEncryptHex(
  W1SEGUY_CHALLENGE.plaintext,
  W1SEGUY_CHALLENGE.key,
);
