import Api from './api';

export const joinEvent = async (
    inviteCode: string,
    status: number | string
) => {
    const response = await Api.post('userevents/invite', {
        invitecode: inviteCode,
        status,
    });

    return response.data;
};

export const changeRole = async (
    eventId: number | string,
    userId: number | string,
    role: number
) => {
    const response = await Api.put('userevents/change-role', {
        eventid: eventId,
        userid: userId,
        role,
    });

    return response.data;
};

export const changeStatus = async (
    eventId: number | string,
    status: number | string
) => {
    const response = await Api.put('userevents/change-status', {
        eventid: eventId,
        status,
    });

    return response.data;
};

export const removeFromEvent = async (
    eventId: number | string,
    userId: number | string
) => {
    const response = await Api.delete(`userevents/${eventId}/${userId}`);
    return response.data;
};

export const leaveEvent = async (eventId: number | string) => {
    const response = await Api.post('userevents', {
        eventid: eventId,
    });

    return response.data;
};

export const getAllByEventId = async (eventId: number | string) => {
    const response = await Api.get(`userevents/event/${eventId}`);
    return response.data;
};