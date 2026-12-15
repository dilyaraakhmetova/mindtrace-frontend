import { baseApi } from '../../shared/api/baseApi';
import type { Task } from '../../shared/types/workspace';
export const tasksApi = baseApi.injectEndpoints({ endpoints: b => ({
        tasks: b.query<Task[], boolean>({ query: demoError => ({ url: 'tasks', params: { demoError: demoError ? '1' : '0' } }), providesTags: ['Tasks'] }),
        addTask: b.mutation<Task, Pick<Task, 'title' | 'assigneeId' | 'dueDate'>>({ query: body => ({ url: 'tasks', method: 'POST', body }), invalidatesTags: ['Tasks', 'Dashboard', 'Notifications'] }),
        updateTask: b.mutation<Task, Pick<Task, 'id' | 'status'>>({ query: ({ id, ...body }) => ({ url: `tasks/${id}`, method: 'PATCH', body }), invalidatesTags: ['Tasks', 'Dashboard'] })
    }) });
export const { useTasksQuery, useAddTaskMutation, useUpdateTaskMutation } = tasksApi;
