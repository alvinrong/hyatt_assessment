/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the tickets API. When unset, the app uses an in-browser mock. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
