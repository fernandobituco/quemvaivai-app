import Api from './api';

export const confirmAccount = async (token: string) => {
    const response = await Api.get(`email-confirmation/${token}`);
    return response.data;
};