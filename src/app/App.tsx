import { AppShell, Badge, Box, Burger, Button, Group, NavLink, Text, ThemeIcon, useMantineColorScheme, Alert } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconActivityHeartbeat, IconChartBar, IconChevronRight, IconDatabase, IconLayoutDashboard, IconBell, IconChecklist, IconSettings, IconUsers } from '@tabler/icons-react';
import { Navigate, NavLink as RouterNavLink, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { LoadingState } from '../shared/components/States';
import { useAppDispatch, useAppSelector } from './store';
import { setSession } from '../shared/model/session';
import { baseApi } from '../shared/api/baseApi';
import { useLogoutMutation } from '../shared/api/identityApi';
import { useNoticesQuery } from '../features/notifications/notificationsApi';
import { usePreferencesQuery } from '../features/settings/settingsApi';
import type { Role } from '../shared/types/workspace';
const AuthContainer = lazy(() => import('../features/auth/AuthContainer').then(m => ({ default: m.AuthContainer })));
const DashboardContainer = lazy(() => import('../features/dashboard/DashboardContainer').then(m => ({ default: m.DashboardContainer })));
const DatasetContainer = lazy(() => import('../features/dataset/DatasetContainer').then(m => ({ default: m.DatasetContainer })));
const TrajectoriesContainer = lazy(() => import('../features/trajectories/TrajectoriesContainer').then(m => ({ default: m.TrajectoriesContainer })));
const ModelsContainer = lazy(() => import('../features/models/ModelsContainer').then(m => ({ default: m.ModelsContainer })));
const TasksContainer = lazy(() => import('../features/tasks/TasksContainer').then(m => ({ default: m.TasksContainer })));
const NotificationsContainer = lazy(() => import('../features/notifications/NotificationsContainer').then(m => ({ default: m.NotificationsContainer })));
const SettingsContainer = lazy(() => import('../features/settings/SettingsContainer').then(m => ({ default: m.SettingsContainer })));
const UsersContainer = lazy(() => import('../features/users/UsersContainer').then(m => ({ default: m.UsersContainer })));
const nav = [
    { path: '/dashboard', label: 'Dashboard', icon: IconLayoutDashboard },
    { path: '/dataset', label: 'Dataset Explorer', icon: IconDatabase, roles: ['researcher', 'admin'] },
    { path: '/trajectories', label: 'Health Trajectories', icon: IconActivityHeartbeat },
    { path: '/models', label: 'Model Comparison', icon: IconChartBar, roles: ['researcher', 'admin'] },
    { path: '/tasks', label: 'Study tasks', icon: IconChecklist },
    { path: '/notifications', label: 'Notifications', icon: IconBell },
    { path: '/settings', label: 'Profile and settings', icon: IconSettings },
    { path: '/users', label: 'Users and roles', icon: IconUsers, roles: ['admin'] },
];
function RoleRoute({ roles, children }: {
    roles: Role[];
    children: ReactNode;
}) { const role = useAppSelector(s => s.session.user?.role); return role && roles.includes(role) ? children : <Alert color="red" title="Access denied">Your role cannot open this view.</Alert>; }
export function App() {
    const user = useAppSelector(s => s.session.user);
    const dispatch = useAppDispatch();
    const location = useLocation();
    const [opened, { toggle, close }] = useDisclosure();
    const [logout, l] = useLogoutMutation();
    const notices = useNoticesQuery(false, { skip: !user });
    const preferences = usePreferencesQuery(false, { skip: !user });
    const { setColorScheme } = useMantineColorScheme();
    useEffect(() => { setColorScheme(preferences.data?.theme ?? 'light'); }, [preferences.data?.theme, setColorScheme]);
    if (!user)
        return <Suspense fallback={<LoadingState />}><Routes><Route path="/login" element={<AuthContainer />}/><Route path="*" element={<Navigate to="/login" replace/>}/></Routes></Suspense>;
    const unread = notices.data?.filter(n => !n.read).length ?? 0;
    return <AppShell header={{ height: 70 }} navbar={{ width: 244, breakpoint: 'sm', collapsed: { mobile: !opened } }} padding="xl">
 <AppShell.Header className="topbar"><Group h="100%" px="lg" justify="space-between"><Group gap="sm"><Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm"/><ThemeIcon size={34} radius="md"><IconLayoutDashboard size={19}/></ThemeIcon><Text fw={800} size="lg" className="brand">mindtrace<span>.</span></Text></Group><Group gap="xs"><Text size="sm" visibleFrom="sm">{user.name}</Text><Badge variant="light">{user.role}</Badge><Button size="xs" variant="subtle" loading={l.isLoading} onClick={async () => { try {
        await logout().unwrap();
        dispatch(setSession(null));
        dispatch(baseApi.util.resetApiState());
    }
    catch { /* Error shown below. */ } }}>Sign out</Button></Group></Group></AppShell.Header>
 <AppShell.Navbar className="sidebar" p="md"><Text className="sidebar-caption" mb="md">RESEARCH WORKSPACE</Text>{nav.filter(n => !n.roles || n.roles.includes(user.role)).map(n => <NavLink key={n.path} component={RouterNavLink} to={n.path} label={n.label} className="side-link" active={location.pathname === n.path} onClick={close} leftSection={<n.icon size={18}/>} rightSection={n.path === '/notifications' && preferences.data?.reminders !== false && unread ? <Badge size="sm">{unread}</Badge> : location.pathname === n.path ? <IconChevronRight size={14}/> : undefined}/>)}</AppShell.Navbar>
 <AppShell.Main><Box className="content">{l.isError && <Alert color="red">Sign out failed. Please retry.</Alert>}<Suspense fallback={<LoadingState label="Opening workspace…"/>}><Routes>
 <Route path="/" element={<Navigate to="/dashboard" replace/>}/><Route path="/login" element={<Navigate to="/dashboard" replace/>}/>
 <Route path="/dashboard" element={<DashboardContainer />}/><Route path="/dataset" element={<RoleRoute roles={['researcher', 'admin']}><DatasetContainer /></RoleRoute>}/>
 <Route path="/trajectories" element={<TrajectoriesContainer />}/><Route path="/models" element={<RoleRoute roles={['researcher', 'admin']}><ModelsContainer /></RoleRoute>}/>
 <Route path="/tasks" element={<TasksContainer />}/><Route path="/notifications" element={<NotificationsContainer />}/><Route path="/settings" element={<SettingsContainer />}/>
 <Route path="/users" element={<RoleRoute roles={['admin']}><UsersContainer /></RoleRoute>}/><Route path="*" element={<Navigate to="/dashboard" replace/>}/>
 </Routes></Suspense><Text c="dimmed" size="xs" mt={34} pb={12}>All records and model metrics are synthetic. Demo changes reset on reload.</Text></Box></AppShell.Main></AppShell>;
}
