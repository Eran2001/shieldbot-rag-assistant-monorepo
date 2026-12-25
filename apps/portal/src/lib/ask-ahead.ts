import type { FetchQueryOptions, QueryKey } from "@tanstack/react-query";

import { isConnected } from "@/config/api";
import { queryClient } from "@/lib/query-client";

/** Asks for a page's records before it is drawn. A failure is left for the page to show. */
export const askAhead = <Data, Key extends QueryKey>(options: FetchQueryOptions<Data, Error, Data, Key>) =>
  isConnected ? queryClient.prefetchQuery(options) : undefined;
