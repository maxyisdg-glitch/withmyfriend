/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SPADES_BACKEND_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
