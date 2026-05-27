import * as Crypto from 'expo-crypto';

function base64UrlEncode(value: string) {
  return value.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function bytesToBase64Url(bytes: Uint8Array) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let output = '';

  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index];
    const second = bytes[index + 1];
    const third = bytes[index + 2];
    const hasSecond = index + 1 < bytes.length;
    const hasThird = index + 2 < bytes.length;
    const triplet = (first << 16) | ((second ?? 0) << 8) | (third ?? 0);

    output += alphabet[(triplet >> 18) & 63];
    output += alphabet[(triplet >> 12) & 63];
    if (hasSecond) {
      output += alphabet[(triplet >> 6) & 63];
    }
    if (hasThird) {
      output += alphabet[triplet & 63];
    }
  }

  return output;
}

export async function createPkcePair() {
  const verifier = bytesToBase64Url(await Crypto.getRandomBytesAsync(32));
  const challenge = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    verifier,
    { encoding: Crypto.CryptoEncoding.BASE64 },
  );

  return {
    codeChallenge: base64UrlEncode(challenge),
    codeVerifier: verifier,
  };
}

export async function createState() {
  return bytesToBase64Url(await Crypto.getRandomBytesAsync(24));
}
