export interface LoginResponse {
    token: string;
    email: string;
    userName: string;
    /** true quando a senha está certa mas falta o código do MFA (token vem vazio). */
    mfaRequired?: boolean;
}

export interface MfaSetupResponse {
    secret: string;
    otpAuthUri: string;
}

export interface MfaStatusResponse {
    mfaEnabled: boolean;
}
