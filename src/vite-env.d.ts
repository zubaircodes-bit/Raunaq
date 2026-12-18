/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  readonly VITE_REVIEW_PASSCODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
