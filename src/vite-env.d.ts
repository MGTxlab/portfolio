/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL du service de formulaire (Formspree : https://formspree.io/f/xxxx). Voir README. */
  readonly VITE_FORM_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
