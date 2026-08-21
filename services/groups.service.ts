import Api from './api';

export type Group = {
    Id: number;
    Name: string;
    Description?: string | null;
    InviteCode?: string;
    NextEventDate?: string;
    MemberCount: number;
    EventCount?: number;
    CanEdit?: boolean;
};

export const getGroupsByUser = async () => {
    const response = await Api.get('groups/user');
    return response.data;
};

export const getGroupById = async (id: number | string) => {
    const response = await Api.get(`groups/${id}`);
    return response.data;
};

export const getGroupByCode = async (inviteCode: string) => {
    const response = await Api.get(`groups/invitecode/${inviteCode}`);
    return response.data;
};

export const createGroup = async (group: {
    name: string;
    description?: string;
}) => {
    const response = await Api.post('groups', group);
    return response.data;
};

export const updateGroup = async (group: Group) => {
    const response = await Api.put('groups', group);
    return response.data;
};

export const deleteGroup = async (groupId: number | string) => {
    const response = await Api.delete(`groups/${groupId}`);
    return response.data;
};