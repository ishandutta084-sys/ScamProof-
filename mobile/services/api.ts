export type TransactionType =
  | 'PAYMENT'
  | 'TRANSFER'
  | 'CASH_OUT'
  | 'CASH_IN'
  | 'DEBIT';

export interface TransactionRequest {
  type: TransactionType;
  amount: number;
  oldbalanceOrg: number;
  newbalanceOrig: number;
  oldbalanceDest: number;
  newbalanceDest: number;
}

export interface PredictionResponse {
  fraud_probability: number;
  prediction: 'FRAUD' | 'LEGITIMATE';
  threshold: number;
  risk_level: 'HIGH' | 'LOW';
}

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const REQUEST_TIMEOUT_MS = 10_000;

function getApiBaseUrl(): string {
  const raw = process.env.EXPO_PUBLIC_API_URL?.trim() ?? '';
  if (!raw) {
    throw new ApiError(
      'Backend URL is not configured. Set EXPO_PUBLIC_API_URL in mobile/.env and restart Expo.'
    );
  }
  return raw.replace(/\/+$/, '');
}

function extractErrorDetail(body: unknown): string | null {
  if (!body || typeof body !== 'object') {
    return null;
  }
  const detail = (body as { detail?: unknown }).detail;
  if (typeof detail === 'string' && detail.trim().length > 0) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0];
    if (first && typeof first === 'object' && 'msg' in first) {
      const msg = (first as { msg?: unknown }).msg;
      if (typeof msg === 'string' && msg.trim().length > 0) {
        return msg;
      }
    }
  }
  return null;
}

export async function predictTransaction(
  payload: TransactionRequest
): Promise<PredictionResponse> {
  const baseUrl = getApiBaseUrl();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const detail = extractErrorDetail(data);
      if (response.status === 422) {
        throw new ApiError(
          detail ?? 'Invalid transaction values. Please check your inputs.',
          422
        );
      }
      if (response.status === 503) {
        throw new ApiError(
          detail ?? 'Fraud detection model is currently unavailable.',
          503
        );
      }
      throw new ApiError(
        detail ?? 'Unable to complete the risk check right now.',
        response.status
      );
    }

    if (
      !data ||
      typeof data !== 'object' ||
      typeof (data as PredictionResponse).fraud_probability !== 'number' ||
      ((data as PredictionResponse).prediction !== 'FRAUD' &&
        (data as PredictionResponse).prediction !== 'LEGITIMATE') ||
      typeof (data as PredictionResponse).threshold !== 'number' ||
      ((data as PredictionResponse).risk_level !== 'HIGH' &&
        (data as PredictionResponse).risk_level !== 'LOW')
    ) {
      throw new ApiError('Received an unexpected response from the backend.');
    }

    return data as PredictionResponse;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        'Request timed out. Confirm the ScamProof backend is running and reachable.'
      );
    }
    throw new ApiError(
      'Unable to reach the ScamProof backend. Check your network and EXPO_PUBLIC_API_URL.'
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
