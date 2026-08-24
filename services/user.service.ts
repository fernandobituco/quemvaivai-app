import Api from './api';
import NoInterceptorApi from './nointerceptorapi';

type CreateUser = {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
};

export const getProfile = async () => {
  const response = await Api.get(
    '/users/profile'
  );

  return response.data;
};

export const createUser = async (user: CreateUser) => {
  const response =
    await NoInterceptorApi.post(
      '/users',
      user
    );

  return response.data;
};

export const updateUser = async (user: unknown) => {
  const response = await Api.put(
    '/users',
    user
  );

  return response.data;
};

export const deleteUser = async (userId: number | string) => {
  const response = await Api.delete(
    `/users/${userId}`
  );

  return response.data;
};

export const ResetPassword = async (
  token: string,
  userId: number | string,
  newPassword: string
) => {
  const response =
    await NoInterceptorApi.post(
      '/users/reset-password',
      {
        token,
        userId,
        newPassword,
      }
    );

  return response.data.Success;
};

export const ForgotPassword = async (
  email: string
) => {
  const response =
    await NoInterceptorApi.get(
      `/users/forgot-password/${encodeURIComponent(
        email
      )}`
    );

  return response.data.Success;
};