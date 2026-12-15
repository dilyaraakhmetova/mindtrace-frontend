import { http, HttpResponse, delay } from 'msw';
import { participants } from '../data/synthetic';
import type { User, Task, Notice, Preferences, Role } from '../types/workspace';
const users: User[] = [
    { id: 'u1', name: 'Demo Participant', email: 'participant@mindtrace.demo', role: 'participant', participantId: 'MT-001' },
    { id: 'u2', name: 'Demo Researcher', email: 'researcher@mindtrace.demo', role: 'researcher' },
    { id: 'u3', name: 'Demo Administrator', email: 'admin@mindtrace.demo', role: 'admin' },
];
let currentId: string | null = null;
let nextId = 10;
const tasks: Task[] = [{ id: 't1', title: 'Review round 5 record', assigneeId: 'u1', status: 'Todo', dueDate: '2026-12-20' }, { id: 't2', title: 'Check missing observations', assigneeId: 'u2', status: 'In progress', dueDate: '2026-12-22' }];
const notices: Notice[] = users.map(u => ({ id: `n${u.id}`, userId: u.id, title: 'Welcome to the synthetic research workspace.', read: false }));
const prefs: Record<string, Preferences> = {};
export const currentUser = () => users.find(u => u.id === currentId);
export const accessError = (roles?: Role[]) => !currentUser() ? HttpResponse.json({ message: 'Sign in required' }, { status: 401 }) : roles && !roles.includes(currentUser()!.role) ? HttpResponse.json({ message: 'Access denied for this role' }, { status: 403 }) : null;
const fail = async (request: Request) => { await delay(250); return new URL(request.url).searchParams.get('demoError') === '1' ? HttpResponse.json({ message: 'Demo request failed' }, { status: 503 }) : null; };
const invalid = () => HttpResponse.json({ message: 'Invalid form values' }, { status: 400 });
export const workspaceHandlers = [
    http.post('/api/auth/login', async ({ request }) => { await delay(250); const body = await request.json() as {
        email?: string;
        password?: string;
    }; const user = users.find(u => u.email === body.email); if (!user || body.password !== 'mindtrace-demo')
        return HttpResponse.json({ message: 'Incorrect demo email or password' }, { status: 401 }); currentId = user.id; return HttpResponse.json(user); }),
    http.get('/api/auth/session', () => currentUser() ? HttpResponse.json(currentUser()) : HttpResponse.json({ message: 'Signed out' }, { status: 401 })),
    http.post('/api/auth/logout', () => { currentId = null; return HttpResponse.json({ success: true }); }),
    http.patch('/api/profile', async ({ request }) => { const error = accessError(); if (error)
        return error; await delay(200); const { name } = await request.json() as {
        name?: string;
    }; if (!name?.trim() || name.length > 80)
        return invalid(); currentUser()!.name = name.trim(); return HttpResponse.json(currentUser()); }),
    http.get('/api/users', async ({ request }) => { const error = accessError(['admin', 'researcher']) || await fail(request); return error || HttpResponse.json(users); }),
    http.patch('/api/users/:id', async ({ params, request }) => { const error = accessError(['admin']); if (error)
        return error; const { role } = await request.json() as {
        role: Role;
    }; const user = users.find(u => u.id === params.id); if (!user || !['participant', 'researcher', 'admin'].includes(role) || user.id === currentId)
        return invalid(); if (role === 'participant' && !user.participantId)
        return HttpResponse.json({ message: 'This account has no linked participant record.' }, { status: 400 }); user.role = role; return HttpResponse.json(user); }),
    http.get('/api/dashboard', async ({ request }) => { const error = accessError() || await fail(request); if (error)
        return error; const user = currentUser()!; const cohort = user.role === 'participant' ? participants.filter(p => p.id === user.participantId) : participants; const visible = tasks.filter(t => user.role !== 'participant' || t.assigneeId === user.id); return HttpResponse.json({ participants: cohort.length, observations: cohort.reduce((n, p) => n + p.rounds.filter(r => r.mentalHealthScore !== null).length, 0), tasks: visible.length, completed: visible.filter(t => t.status === 'Done').length, rounds: [1, 2, 3, 4, 5].map(round => { const scores = cohort.flatMap(p => p.rounds.filter(r => r.round === round && r.mentalHealthScore !== null).map(r => r.mentalHealthScore!)); return { round: `R${round}`, score: scores.length ? Math.round(scores.reduce((a, c) => a + c, 0) / scores.length) : null }; }) }); }),
    http.get('/api/tasks', async ({ request }) => { const error = accessError() || await fail(request); return error || HttpResponse.json(tasks.filter(t => currentUser()!.role !== 'participant' || t.assigneeId === currentId)); }),
    http.post('/api/tasks', async ({ request }) => { const error = accessError(['admin', 'researcher']); if (error)
        return error; await delay(200); const body = await request.json() as Pick<Task, 'title' | 'assigneeId' | 'dueDate'>; if (!body.title?.trim() || body.title.length > 120 || !users.some(u => u.id === body.assigneeId) || !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate))
        return invalid(); const task: Task = { ...body, title: body.title.trim(), id: `t${nextId++}`, status: 'Todo' }; tasks.push(task); notices.push({ id: `n${nextId++}`, userId: task.assigneeId, title: `New task: ${task.title}`, read: false }); return HttpResponse.json(task, { status: 201 }); }),
    http.patch('/api/tasks/:id', async ({ params, request }) => { const error = accessError(); if (error)
        return error; const task = tasks.find(t => t.id === params.id); if (!task)
        return HttpResponse.json({}, { status: 404 }); if (currentUser()!.role === 'participant' && task.assigneeId !== currentId)
        return HttpResponse.json({}, { status: 403 }); const { status } = await request.json() as Pick<Task, 'status'>; if (!['Todo', 'In progress', 'Done'].includes(status))
        return invalid(); task.status = status; return HttpResponse.json(task); }),
    http.get('/api/notifications', async ({ request }) => { const error = accessError() || await fail(request); return error || HttpResponse.json(notices.filter(n => n.userId === currentId)); }),
    http.patch('/api/notifications/:id', ({ params }) => { const error = accessError(); if (error)
        return error; const notice = notices.find(n => n.id === params.id && n.userId === currentId); if (!notice)
        return HttpResponse.json({}, { status: 404 }); notice.read = true; return HttpResponse.json(notice); }),
    http.get('/api/settings', async ({ request }) => { const error = accessError() || await fail(request); return error || HttpResponse.json(prefs[currentId!] ?? { theme: 'light', reminders: true }); }),
    http.patch('/api/settings', async ({ request }) => { const error = accessError(); if (error)
        return error; const body = await request.json() as Preferences; if (!['light', 'dark'].includes(body.theme) || typeof body.reminders !== 'boolean')
        return invalid(); prefs[currentId!] = body; return HttpResponse.json(body); }),
];
