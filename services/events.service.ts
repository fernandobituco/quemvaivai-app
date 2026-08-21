import Api from './api';

export interface EventFilters {
    groupId?: number | string;
    status?: number | string;
    situation?: number | string;
}

export const getEventsByUser = async (filters?: EventFilters) => {
    const { groupId, status, situation } = filters || {};

    const response = await Api.get('events/user', {
        params: {
            groupId: groupId || undefined,
            status: status || undefined,
            situation: situation || undefined,
        },
    });

    return response.data;
};

export const getEventById = async (id: number | string) => {
    const response = await Api.get(`events/${id}`);
    return response.data;
};

export const getEventByCode = async (inviteCode: string) => {
    const response = await Api.get(`events/invitecode/${inviteCode}`);
    return response.data;
};

export const createEvent = async (event: Record<string, any>) => {
    const response = await Api.post('events', event);
    return response.data;
};

export const updateEvent = async (event: Record<string, any>) => {
    const response = await Api.put('events', event);
    return response.data;
};

export const deleteEvent = async (eventId: number | string) => {
    const response = await Api.delete(`events/${eventId}`);
    return response.data;
};