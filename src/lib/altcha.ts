import { CappedMap, createChallenge, randomInt, verifySolution, type Challenge, type Payload } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';

const CHALLENGE_TTL_SECONDS = 300;
const CHALLENGE_ALGORITHM = 'PBKDF2/SHA-256';
const CHALLENGE_COST = 1000;

// Stores recently redeemed challenge signatures for replay protection.
const usedSignatures = new CappedMap<string, number>({ maxSize: 2000 });

function getHmacSecret(): string {
  const configured = process.env.ALTCHA_HMAC_KEY?.trim();
  if (configured) return configured;
  // Deterministic fallback for local builds/preview when ALTCHA_HMAC_KEY is not set in env.
  return 'ahma-local-dev-altcha-hmac-key-configure-ALTCHA_HMAC_KEY';
}

export async function createAltchaChallenge(): Promise<Challenge> {
  const expiresAt = Math.floor(Date.now() / 1000) + CHALLENGE_TTL_SECONDS;
  return createChallenge({
    algorithm: CHALLENGE_ALGORITHM,
    cost: CHALLENGE_COST,
    counter: randomInt(200, 1500),
    deriveKey,
    expiresAt,
    hmacSignatureSecret: getHmacSecret(),
  });
}

export async function verifyAltchaPayload(payloadRaw: string): Promise<{
  verified: boolean;
  reason?: 'malformed' | 'expired' | 'invalid' | 'replayed';
}> {
  const trimmed = payloadRaw.trim();
  if (!trimmed || trimmed.length > 16_384) {
    return { verified: false, reason: 'malformed' };
  }

  let decoded: Payload;
  try {
    const jsonString = trimmed.startsWith('{')
      ? trimmed
      : Buffer.from(trimmed, 'base64').toString('utf-8');
    decoded = JSON.parse(jsonString) as Payload;
  } catch {
    return { verified: false, reason: 'malformed' };
  }

  if (
    !decoded?.challenge?.parameters ||
    !decoded?.solution ||
    decoded.challenge.parameters.algorithm !== CHALLENGE_ALGORITHM
  ) {
    return { verified: false, reason: 'malformed' };
  }

  const signature = decoded.challenge.signature;
  if (!signature) {
    return { verified: false, reason: 'invalid' };
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const existingExp = usedSignatures.get(signature);
  if (existingExp !== undefined && existingExp >= nowSeconds) {
    return { verified: false, reason: 'replayed' };
  }

  const result = await verifySolution({
    challenge: decoded.challenge,
    solution: decoded.solution,
    deriveKey,
    hmacSignatureSecret: getHmacSecret(),
  });

  if (!result.verified) {
    return {
      verified: false,
      reason: result.expired ? 'expired' : 'invalid',
    };
  }

  const expiry = decoded.challenge.parameters.expiresAt || nowSeconds + CHALLENGE_TTL_SECONDS;
  usedSignatures.set(signature, expiry);

  return { verified: true };
}
