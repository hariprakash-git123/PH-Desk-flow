/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_OG_IMAGE_URL?: string;
  readonly VITE_CONTACT_ENDPOINT?: string;
  readonly VITE_CONTACT_EMAIL?: string;
  readonly VITE_COMPANY_LEGAL_NAME?: string;
  readonly VITE_COMPANY_ADDRESS?: string;
  readonly VITE_STREAMER_DOWNLOAD_URL?: string;
  readonly VITE_STREAMER_VERSION?: string;
  readonly VITE_STREAMER_SHA256?: string;
  readonly VITE_BUSINESS_DOWNLOAD_URL?: string;
  readonly VITE_BUSINESS_VERSION?: string;
  readonly VITE_BUSINESS_SHA256?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
