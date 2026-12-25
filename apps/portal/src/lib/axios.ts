import axios, { type AxiosError } from "axios";

import { API_URL } from "@/config/api";
import type { ApiEnvelope } from "@/types/api-types";

/* Step 2 of the data path: the one Axios instance. Every service uses it, nothing else calls Axios.
   It sends the sign-in cookie, the `X-Requested-With` header the API requires on changes, and turns every
   failure into an `ApiError` whose message is written for a non-technical person. */
export class ApiError extends Error {
  constructor(message: string, readonly code: string) {
    super(message);
  }
}

export const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30_000,
  headers: { "X-Requested-With": "shieldbot-portal" },
});

type SessionListener = (code: "UNAUTHORIZED" | "SUSPENDED") => void;

let onSessionLost: SessionListener = () => {};

export const listenForSessionLoss = (listener: SessionListener) => {
  onSessionLost = listener;
};

type Failure = AxiosError<ApiEnvelope<never> | Blob>;

/* A call that asked for a file gets its error as a file too. */
const bodyOf = async (error: Failure) => {
  const data = error.response?.data;
  if (!(data instanceof Blob)) return data;
  try {
    const body: ApiEnvelope<never> = JSON.parse(await data.text());
    return body;
  } catch {
    return undefined;
  }
};

const toApiError = (body?: ApiEnvelope<never>) => {
  if (!body?.code) return new ApiError("We could not connect. Check your internet and try again.", "NETWORK");
  return new ApiError(body.errors?.[0]?.message ?? body.message, body.code);
};

http.interceptors.response.use(undefined, async (error: Failure) => {
  const problem = toApiError(await bodyOf(error));
  // A wrong password is also "unauthorized", but that is for the sign-in form to show.
  const isSigningIn = error.config?.url?.startsWith("/v1/auth/") ?? false;
  if (!isSigningIn && (problem.code === "UNAUTHORIZED" || problem.code === "SUSPENDED")) onSessionLost(problem.code);
  return Promise.reject(problem);
});
