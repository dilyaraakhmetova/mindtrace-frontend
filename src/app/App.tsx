import { AppShell, Box, Burger, Group, NavLink, Text, ThemeIcon } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconActivityHeartbeat, IconChartBar, IconChevronRight, IconDatabase, IconLayoutDashboard } from '@tabler/icons-react';
import { Navigate, NavLink as RouterNavLink, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { LoadingState } from '../shared/components/States';

const DatasetContainer = lazy(() => import('../features/dataset/DatasetContainer').then(m => ({ default: m.DatasetContainer })));
const TrajectoriesContainer = lazy(() => import('../features/trajectories/TrajectoriesContainer').then(m => ({ default: m.TrajectoriesContainer })));
const ModelsContainer = lazy(() => import('../features/models/ModelsContainer').then(m => ({ default: m.ModelsContainer })));

const nav = [
  { path: '/dataset', label: 'Dataset Explorer', icon: IconDatabase, section: 'EXPLORE' },
  { path: '/trajectories', label: 'Health Trajectories', icon: IconActivityHeartbeat, section: 'ANALYZE' },
  { path: '/models', label: 'Model Comparison', icon: IconChartBar, section: '' },
];

export function App() {
  const [opened, { toggle, close }] = useDisclosure();
  const location = useLocation();
  return <AppShell header={{ height: 70 }} navbar={{ width: 244, breakpoint: 'sm', collapsed: { mobile: !opened } }} padding="xl">
    <AppShell.Header className="topbar"><Group h="100%" px="xl" justify="space-between">
      <Group gap="sm"><Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm"/><ThemeIcon size={34} radius="md" color="teal" variant="filled"><IconLayoutDashboard size={19}/></ThemeIcon><Text fw={800} size="lg" className="brand">mindtrace<span>.</span></Text></Group>
    </Group></AppShell.Header>
    <AppShell.Navbar className="sidebar" p="md"><Box><Text className="sidebar-caption" mb="md">RESEARCH WORKSPACE</Text>{nav.map((item, i) => <Box key={item.path}>{item.section && <Text className="nav-section" mt={i ? 22 : 0} mb={8}>{item.section}</Text>}<NavLink component={RouterNavLink} to={item.path} onClick={close} label={item.label} leftSection={<item.icon size={18}/>} rightSection={location.pathname === item.path ? <IconChevronRight size={14}/> : undefined} active={location.pathname === item.path} className="side-link"/></Box>)}</Box></AppShell.Navbar>
    <AppShell.Main><Box className="content"><Suspense fallback={<LoadingState label="Opening workspace…"/>}><Routes><Route path="/" element={<Navigate to="/dataset" replace/>}/><Route path="/dataset" element={<DatasetContainer/>}/><Route path="/trajectories" element={<TrajectoriesContainer/>}/><Route path="/models" element={<ModelsContainer/>}/><Route path="*" element={<Navigate to="/dataset" replace/>}/></Routes></Suspense><Text c="dimmed" size="xs" mt={34} pb={12}>MindTrace · Architecture prototype · All data and metrics shown are synthetic.</Text></Box></AppShell.Main>
  </AppShell>;
}

