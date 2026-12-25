import type { AxiosResponse } from "axios";

import type { ApiEnvelope } from "@/types/api-types";

/** The data inside the API's answer. An answer with none is a fault we can only tell the person to retry. */
export const unwrap = <T>({ data }: AxiosResponse<ApiEnvelope<T>>) => {
  if (!data.data) throw new Error("We could not load this. Refresh the page and try again.");
  return data.data;
};
