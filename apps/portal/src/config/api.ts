/* Step 1 of the data path: the address comes from the root `.env` (`VITE_API_URL`), read by Vite at start.
   Change `.env`, then restart `npm run dev`.

   - Empty: the app runs on sample data (stores in `src/stores/`). Sales demos and first-day work use this.
   - Set:   the app calls the API through `lib/axios.ts`.
   Every screen has both branches, picked with `isConnected`. */
export const API_URL: string = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export const isConnected = API_URL !== "";
