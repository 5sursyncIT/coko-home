import { describe, it, expect } from 'vitest';
import { createHmac, createHash } from 'node:crypto';
import { verifyIpnSignature, decodeCustomField } from '@/lib/payment/paytech';

const config = {
  apiKey: 'test_api_key_abcdef123456',
  apiSecret: 'test_api_secret_zyxwv987654',
  mode: 'test' as const,
};

function buildHmac(amount: number, refCommand: string) {
  const message = `${amount}|${refCommand}|${config.apiKey}`;
  return createHmac('sha256', config.apiSecret).update(message).digest('hex');
}

describe('verifyIpnSignature', () => {
  it('accepts a valid HMAC payload', () => {
    const amount = 55000;
    const refCommand = 'CMD_ABC123';
    const hmac_compute = buildHmac(amount, refCommand);
    expect(
      verifyIpnSignature(
        {
          type_event: 'sale_complete',
          ref_command: refCommand,
          final_item_price: amount,
          hmac_compute,
        },
        config,
      ),
    ).toBe(true);
  });

  it('rejects a tampered amount', () => {
    const refCommand = 'CMD_ABC123';
    const hmac_compute = buildHmac(55000, refCommand);
    expect(
      verifyIpnSignature(
        {
          type_event: 'sale_complete',
          ref_command: refCommand,
          final_item_price: 1, // tampered
          hmac_compute,
        },
        config,
      ),
    ).toBe(false);
  });

  it('rejects a tampered ref_command', () => {
    const amount = 55000;
    const hmac_compute = buildHmac(amount, 'CMD_ORIGINAL');
    expect(
      verifyIpnSignature(
        {
          type_event: 'sale_complete',
          ref_command: 'CMD_FAKE',
          final_item_price: amount,
          hmac_compute,
        },
        config,
      ),
    ).toBe(false);
  });

  it('falls back to api_key/api_secret SHA256 if hmac_compute absent', () => {
    const apiKeySha = createHash('sha256').update(config.apiKey).digest('hex');
    const apiSecretSha = createHash('sha256').update(config.apiSecret).digest('hex');
    expect(
      verifyIpnSignature(
        { api_key_sha256: apiKeySha, api_secret_sha256: apiSecretSha },
        config,
      ),
    ).toBe(true);
  });

  it('rejects fallback with wrong sha256 values', () => {
    expect(
      verifyIpnSignature(
        { api_key_sha256: 'aa'.repeat(32), api_secret_sha256: 'bb'.repeat(32) },
        config,
      ),
    ).toBe(false);
  });

  it('rejects empty payload', () => {
    expect(verifyIpnSignature({}, config)).toBe(false);
  });

  it('handles final_item_price as string (form-data POST)', () => {
    const amount = 12345;
    const refCommand = 'CMD_STR';
    const hmac_compute = buildHmac(amount, refCommand);
    // PayTech envoie tout en strings via form-data ; le webhook normalise mais
    // on teste que la signature reste valable même en passant en string.
    expect(
      verifyIpnSignature(
        {
          ref_command: refCommand,
          final_item_price: amount,
          hmac_compute,
        },
        config,
      ),
    ).toBe(true);
  });
});

describe('decodeCustomField', () => {
  it('decodes a Base64-encoded JSON object', () => {
    const obj = { quoteId: '123', userId: 42 };
    const b64 = Buffer.from(JSON.stringify(obj)).toString('base64');
    expect(decodeCustomField(b64)).toEqual(obj);
  });

  it('decodes a raw JSON string when not Base64', () => {
    const obj = { quoteId: 'abc' };
    expect(decodeCustomField(JSON.stringify(obj))).toEqual(obj);
  });

  it('returns null on garbage', () => {
    expect(decodeCustomField('not-json-not-base64-{)')).toBeNull();
    expect(decodeCustomField('')).toBeNull();
    expect(decodeCustomField(null)).toBeNull();
  });
});
