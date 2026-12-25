/** How the API answers, every time. */
export interface ApiEnvelope<T> {
  code: string;
  message: string;
  data?: T;
  errors?: { field: string; message: string }[];
}

/** One page of a list the server filtered. `total` is how many rows match in all. */
export interface ListPage<Row> {
  result: Row[];
  total: number;
}
