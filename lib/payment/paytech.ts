import { createHmac, createHash } from 'node:crypto';

const PAYTECH_BASE = 'https://paytech.sn/api';

export interface PaytechConfig {
  apiKey: string;
  apiSecret: string;
  mode: 'test' | 'prod';
}

export interface RequestPaymentInput {
  itemName: string;
  itemPriceXof: number;
  refCommand: string;
  commandName: string;
  ipnUrl: string;
  successUrl: string;
  cancelUrl: string;
  customField?: Record<string, unknown>;
  /** Restreindre à un sous-ensemble de moyens (CSV). Si omis = tous. */
  targetPayment?: string;
}

export interface RequestPaymentResult {
  ok: true;
  token: string;
  redirectUrl: string;
}

export interface RequestPaymentError {
  ok: false;
  error: string;
}

/**
 * Démarre une transaction PayTech.
 * @returns token + URL de checkout vers laquelle rediriger le client.
 */
export async function requestPayment(
  input: RequestPaymentInput,
  config: PaytechConfig,
): Promise<RequestPaymentResult | RequestPaymentError> {
  const { apiKey, apiSecret, mode } = config;

  const body = {
    item_name: input.itemName,
    item_price: input.itemPriceXof,
    currency: 'XOF',
    ref_command: input.refCommand,
    command_name: input.commandName,
    env: mode,
    ipn_url: input.ipnUrl,
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    ...(input.targetPayment && { target_payment: input.targetPayment }),
    ...(input.customField && { custom_field: JSON.stringify(input.customField) }),
  };

  let res: Response;
  try {
    res = await fetch(`${PAYTECH_BASE}/payment/request-payment`, {
      method: 'POST',
      headers: {
        API_KEY: apiKey,
        API_SECRET: apiSecret,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'network_error' };
  }

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    return { ok: false, error: `paytech_invalid_json (HTTP ${res.status})` };
  }

  const obj = (typeof json === 'object' && json !== null ? json : {}) as Record<string, unknown>;

  if (obj.success === 1 && typeof obj.token === 'string' && typeof obj.redirect_url === 'string') {
    return { ok: true, token: obj.token, redirectUrl: obj.redirect_url };
  }

  const errMsg =
    typeof obj.error === 'string'
      ? obj.error
      : Array.isArray(obj.errors)
        ? obj.errors.join(', ')
        : `paytech_error (HTTP ${res.status})`;
  return { ok: false, error: errMsg };
}

/**
 * Vérifie qu'un payload IPN provient bien de PayTech.
 *
 * Doc PayTech : `HMAC-SHA256(api_secret, "${final_item_price}|${ref_command}|${api_key}") === hmac_compute`
 *
 * Fallback : si `hmac_compute` absent, on vérifie le couple `api_key_sha256` + `api_secret_sha256`.
 */
export interface IpnPayload {
  type_event?: string;
  ref_command?: string;
  final_item_price?: number | string;
  hmac_compute?: string;
  api_key_sha256?: string;
  api_secret_sha256?: string;
  [k: string]: unknown;
}

export function verifyIpnSignature(payload: IpnPayload, config: PaytechConfig): boolean {
  const { apiKey, apiSecret } = config;

  if (typeof payload.hmac_compute === 'string' && payload.ref_command && payload.final_item_price !== undefined) {
    const message = `${payload.final_item_price}|${payload.ref_command}|${apiKey}`;
    const expected = createHmac('sha256', apiSecret).update(message).digest('hex');
    return safeEqual(expected, payload.hmac_compute);
  }

  // Fallback : ancienne forme de signature.
  if (typeof payload.api_key_sha256 === 'string' && typeof payload.api_secret_sha256 === 'string') {
    const expK = createHash('sha256').update(apiKey).digest('hex');
    const expS = createHash('sha256').update(apiSecret).digest('hex');
    return safeEqual(expK, payload.api_key_sha256) && safeEqual(expS, payload.api_secret_sha256);
  }

  return false;
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

export interface PaymentStatus {
  found: boolean;
  status?: string;
  amountXof?: number;
  method?: string;
  raw?: unknown;
}

/**
 * Statut d'une transaction (pour la reconciliation cron).
 */
export async function getPaymentStatus(
  token: string,
  config: PaytechConfig,
): Promise<PaymentStatus> {
  const { apiKey, apiSecret } = config;

  let res: Response;
  try {
    res = await fetch(
      `${PAYTECH_BASE}/payment/get-status?token_payment=${encodeURIComponent(token)}`,
      {
        headers: { API_KEY: apiKey, API_SECRET: apiSecret },
        signal: AbortSignal.timeout(10000),
      },
    );
  } catch {
    return { found: false };
  }

  if (res.status === 404) return { found: false };

  const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!json) return { found: false };

  return {
    found: true,
    status: typeof json.status === 'string' ? json.status : undefined,
    amountXof: typeof json.item_price === 'number' ? json.item_price : undefined,
    method: typeof json.payment_method === 'string' ? json.payment_method : undefined,
    raw: json,
  };
}

/**
 * Décode un `custom_field` retourné par PayTech (encodé Base64 dans l'IPN).
 */
export function decodeCustomField(raw: string | null | undefined): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    // Soit Base64 (cas IPN), soit JSON brut (cas où PayTech échoue à l'encoder).
    let decoded: string;
    try {
      decoded = Buffer.from(raw, 'base64').toString('utf-8');
      JSON.parse(decoded);
    } catch {
      decoded = raw;
    }
    const parsed = JSON.parse(decoded);
    return typeof parsed === 'object' && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
}
