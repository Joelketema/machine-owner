export const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:401";
export const BASE_URL = import.meta.env.VITE_BASE_URL ?? "";

// Storage keys isolated for machine owner
export const TOKEN_KEY = "zmachineOwnerToken";
export const USER_KEY = "zmachineOwner_user";
export const PRE_AUTH_TOKEN_KEY = "zmachineOwner_preAuthToken";
export const TEMP_EMAIL_KEY = "zmachineOwner_tempEmail";
export const THEME_KEY = "zmachine_owner_theme";
