import * as SecureStore from 'expo-secure-store';

import NoInterceptorApi from './nointerceptorapi';

type TokenData = {
    AccessToken: string;
    AccessTokenExpiry: string;
    RefreshToken?: string;
    RefreshTokenExpiry?: string;
};

type AuthResponse = {
    IsSuccess: boolean;
    StatusCode: number;
    Error: string | null;
    Data: TokenData;
};

class AuthService {
    accessToken: string | null = null;
    tokenExpiryTime: Date | null = null;

    private isRefreshing = false;
    private refreshPromise: Promise<boolean> | null = null;
    private initializationPromise: Promise<boolean> | null = null;

    async initialize(): Promise<boolean> {
        if (this.initializationPromise) {
            return this.initializationPromise;
        }

        this.initializationPromise = this.performInitialization();

        return this.initializationPromise;
    }

    private async performInitialization(): Promise<boolean> {
        try {
            const refreshToken = await SecureStore.getItemAsync(
                'refreshToken'
            );

            if (!refreshToken) {
                return false;
            }

            return await this.refreshTokenSilently();
        } catch (error) {
            console.error(
                'Failed to initialize auth:',
                error
            );

            this.clearTokens();

            return false;
        }
    }

    isPublicEndpoint(url?: string): boolean {
        if (!url) return false;

        const publicEndpoints = [
            '/auth/login',
            '/auth/register',
            '/auth/confirm-account',
            '/auth/forgot-password',
            '/auth/reset-password',
            '/auth/refresh',
            '/auth/force-refresh',
        ];

        return publicEndpoints.some(endpoint =>
            url.includes(endpoint)
        );
    }

    setTokens(tokenData: TokenData) {
        if (!tokenData?.AccessToken) {
            this.clearTokens();
            return;
        }

        this.accessToken = tokenData.AccessToken;

        this.tokenExpiryTime = new Date(
            tokenData.AccessTokenExpiry
        );

        if (tokenData.RefreshToken) {
            SecureStore.setItemAsync(
                'refreshToken',
                tokenData.RefreshToken
            ).catch(error => {
                console.error(
                    'Erro ao armazenar refresh token:',
                    error
                );
            });
        }
    }

    isAuthenticated(): boolean {
        return !!(
            this.accessToken &&
            !this.isTokenExpired()
        );
    }

    isTokenExpired(): boolean {
        if (!this.tokenExpiryTime) {
            return true;
        }

        return (
            Date.now() >=
            this.tokenExpiryTime.getTime()
        );
    }

    isTokenExpiringSoon(): boolean {
        if (!this.tokenExpiryTime) {
            return true;
        }

        return (
            this.tokenExpiryTime.getTime() -
            Date.now() <
            5 * 60 * 1000
        );
    }

    async refreshTokenSilently(): Promise<boolean> {
        if (this.refreshPromise) {
            return this.refreshPromise;
        }

        if (this.isRefreshing) {
            return false;
        }

        this.isRefreshing = true;

        this.refreshPromise =
            this.performRefresh();

        try {
            return await this.refreshPromise;
        } finally {
            this.isRefreshing = false;
            this.refreshPromise = null;
        }
    }

    private async performRefresh(): Promise<boolean> {
        try {
            const refreshToken =
                await SecureStore.getItemAsync(
                    'refreshToken'
                );

            if (!refreshToken) {
                this.clearTokens();
                return false;
            }

            const response =
                await NoInterceptorApi.post<AuthResponse>(
                    '/auth/refresh',
                    refreshToken
                );

            if (
                response.status === 200 &&
                response.data.IsSuccess
            ) {
                this.setTokens(response.data.Data);

                return true;
            }

            this.clearTokens();

            return false;
        } catch (error) {
            console.error(
                'Token refresh failed:',
                error
            );

            this.clearTokens();

            return false;
        }
    }

    async forceRefreshToken(): Promise<boolean> {
        try {
            const refreshToken =
                await SecureStore.getItemAsync(
                    'refreshToken'
                );

            if (!refreshToken) {
                return false;
            }

            const response =
                await NoInterceptorApi.post<AuthResponse>(
                    '/auth/force-refresh',
                    refreshToken
                );

            if (
                response.status === 200 &&
                response.data.IsSuccess
            ) {
                this.setTokens(response.data.Data);

                return true;
            }

            this.clearTokens();

            return false;
        } catch (error) {
            this.clearTokens();

            return false;
        }
    }

    clearTokens() {
        this.accessToken = null;
        this.tokenExpiryTime = null;

        SecureStore.deleteItemAsync(
            'refreshToken'
        ).catch(error => {
            console.error(
                'Erro ao remover refresh token:',
                error
            );
        });
    }

    async logout() {
        try {
            await NoInterceptorApi.post(
                '/auth/logout'
            );
        } catch (error) {
            console.warn(
                'Erro ao fazer logout:',
                error
            );
        } finally {
            this.clearTokens();
        }
    }

    async Login(
        email: string,
        password: string
    ): Promise<AuthResponse> {
        const response =
            await NoInterceptorApi.post<AuthResponse>(
                '/auth/login',
                {
                    email,
                    password,
                    platform: 'mobile',
                }
            );

        if (
            response.status === 200 &&
            response.data.IsSuccess
        ) {
            this.setTokens(response.data.Data);
        }

        return response.data;
    }
}

const authService = new AuthService();

export default authService;