export type Role = 'participant' | 'researcher' | 'admin';
export type User = {
    id: string;
    name: string;
    email: string;
    role: Role;
    participantId?: string;
};
export type Task = {
    id: string;
    title: string;
    assigneeId: string;
    status: 'Todo' | 'In progress' | 'Done';
    dueDate: string;
};
export type Notice = {
    id: string;
    userId: string;
    title: string;
    read: boolean;
};
export type Preferences = {
    theme: 'light' | 'dark';
    reminders: boolean;
};
export type Dashboard = {
    participants: number;
    observations: number;
    tasks: number;
    completed: number;
    rounds: {
        round: string;
        score: number | null;
    }[];
};
