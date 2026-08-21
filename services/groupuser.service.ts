import Api from './api';

export interface GroupMember {
    Id: number;
    Name: string;
    Role: number;
}

export interface GroupUserResponse {
    StatusCode: number;
    IsSuccess: boolean;
    Data: GroupMember[];
    Error: string | null;
}

export interface GroupUserActionResponse {
    StatusCode: number;
    IsSuccess: boolean;
    Data?: unknown;
    Error: string | null;
}

export const joinGroup = async (
    inviteCode: string
): Promise<GroupUserActionResponse> => {
    const response = await Api.post('groupusers/invite', {
        invitecode: inviteCode,
    });

    return response.data;
};

export const changeRole = async (
    groupId: number,
    userId: number,
    role: number
): Promise<GroupUserActionResponse> => {
    const response = await Api.put('groupusers', {
        groupid: groupId,
        userid: userId,
        role,
    });

    return response.data;
};

export const removeFromGroup = async (
    groupId: number,
    userId: number
): Promise<GroupUserActionResponse> => {
    const response = await Api.delete(
        `groupusers/${groupId}/${userId}`
    );

    return response.data;
};

export const leaveGroup = async (
    groupId: number
): Promise<GroupUserActionResponse> => {
    const response = await Api.post('groupusers', {
        groupid: groupId,
    });

    return response.data;
};

export const getAllByGroupId = async (
    groupId: number
): Promise<GroupUserResponse> => {
    const response = await Api.get(
        `groupusers/group/${groupId}`
    );

    return response.data;
};