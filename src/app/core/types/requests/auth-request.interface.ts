export interface LoginRequest {
    email: string;
    password: string;
    /** Código de 6 dígitos do app autenticador, quando o MFA está ativo. */
    mfaCode?: string;
}
