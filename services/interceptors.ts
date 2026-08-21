import authService from './auth.service';

export const attachInterceptors = (
    Api: any,
    showNotification: (message: string) => void,
    t: (key: string) => string
) => {
    const requestInterceptor = Api.interceptors.request.use(
        async (config: any) => {
            if (
                config.skipAuthInterceptor ||
                authService.isPublicEndpoint(config.url)
            ) {
                return config;
            }

            if (authService.isTokenExpiringSoon()) {
                await authService.refreshTokenSilently();
            }

            if (authService.accessToken) {
                config.headers = config.headers ?? {};
                config.headers.Authorization =
                    `Bearer ${authService.accessToken}`;
            }

            return config;
        },
        (error: any) => Promise.reject(error)
    );

    const responseInterceptor = Api.interceptors.response.use(
        (response: any) => response,

        async (error: any) => {
            const originalRequest = error.config;

            if (
                error.response?.status === 401 &&
                originalRequest &&
                !originalRequest._retry
            ) {
                originalRequest._retry = true;

                try {
                    const refreshed =
                        await authService.refreshTokenSilently();

                    if (refreshed) {
                        originalRequest.headers =
                            originalRequest.headers ?? {};

                        originalRequest.headers.Authorization =
                            `Bearer ${authService.accessToken}`;

                        return Api(originalRequest);
                    }

                    authService.logout();
                    return Promise.reject(error);

                } catch (refreshError) {
                    authService.logout();
                    return Promise.reject(refreshError);
                }
            }

            if (error.response?.status !== 401) {
                const message =
                    error.response?.data?.Error ||
                    t('server.comunication.error');

                showNotification(error.response?.status);
            }

            return Promise.reject(error);
        }
    );

    // Remove os interceptors quando o Provider for desmontado
    return () => {
        Api.interceptors.request.eject(requestInterceptor);
        Api.interceptors.response.eject(responseInterceptor);
    };
};