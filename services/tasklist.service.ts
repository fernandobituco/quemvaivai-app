import Api from './api';

export const getTaskList = async (id: number | string) => {
    const response = await Api.get(`tasklists/${id}`);
    return response.data;
};

export const getAllByEventId = async (eventId: number | string) => {
    const response = await Api.get(`tasklists/event/${eventId}`);
    return response.data;
};

export const createTaskList = async (taskList: Record<string, any>) => {
    const response = await Api.post('tasklists', taskList);
    return response.data;
};

export const updateTaskList = async (taskList: Record<string, any>) => {
    const response = await Api.put('tasklists', taskList);
    return response.data;
};

export const deleteTaskList = async (taskListId: number | string) => {
    const response = await Api.delete(`tasklists/${taskListId}`);
    return response.data;
};