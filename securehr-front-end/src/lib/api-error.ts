// Narrowing helper for the errors thrown by axiosInstance. Callers catch an
// `unknown` (what TypeScript gives in a catch clause) and read the message the
// backend sent in its standard envelope { success, message, data, errors }.

export interface ApiErrorData {
  message?: string | null;
  errors?: Record<string, string[]> | null;
}

interface ApiErrorShape {
  response?: {
    status?: number;
    data?: ApiErrorData;
  };
}

const asApiError = (error: unknown): ApiErrorShape =>
  typeof error === "object" && error !== null ? (error as ApiErrorShape) : {};

/** Message sent by the backend, or `fallback` when it did not send one. */
export const getApiErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  const data = asApiError(error).response?.data;
  // A field refused by validation has no message, only { errors: { Field: [why] } }.
  return data?.message ?? Object.values(data?.errors ?? {}).flat()[0] ?? fallback;
};

/** HTTP status of the failed response, when there was one. */
export const getApiErrorStatus = (error: unknown): number | undefined =>
  asApiError(error).response?.status;

/** Raw error body, for callers that also need the per-field `errors` map. */
export const getApiErrorData = (error: unknown): ApiErrorData | undefined =>
  asApiError(error).response?.data;
