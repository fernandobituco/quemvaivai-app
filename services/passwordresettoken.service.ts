import NoInterceptorApi from './nointerceptorapi';

export const getToken = async (
    email: string
): Promise<boolean> => {
    const response = await NoInterceptorApi.get(
        `passwordresettoken/${encodeURIComponent(email)}`
    );

    return response.data.IsSuccess;
};

export const resetPassword = async (
    userid: string,
    password: string,
    passwordConfirmation: string,
    token: string
): Promise<boolean> => {
    const response = await NoInterceptorApi.post(
        'passwordresettoken',
        {
            userId: userid,
            password,
            passwordConfirmation,
            passwordResetToken: token,
        }
    );

    return response.data.IsSuccess;
};