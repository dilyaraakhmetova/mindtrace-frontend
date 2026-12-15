import { useState } from 'react';
import { Alert, Button, Card, Container, PasswordInput, Select, Stack, Text, TextInput, Title } from '@mantine/core';
export function AuthPresenter({ loading, error, onLogin }: {
    loading: boolean;
    error: boolean;
    onLogin: (email: string, password: string) => void;
}) {
    const [email, setEmail] = useState('researcher@mindtrace.demo');
    const [password, setPassword] = useState('mindtrace-demo');
    return <Container size={460} py={70}><Title mb={8}>mindtrace.</Title><Text c="dimmed" mb="xl">Longitudinal health research workspace</Text><Card withBorder p="xl"><form onSubmit={e => { e.preventDefault(); onLogin(email, password); }}><Stack><Title order={2}>Sign in</Title><Text size="sm">Demo accounts only. All records are synthetic. Changes reset on page reload.</Text><Select label="Choose a demo account" value={email} onChange={v => v && setEmail(v)} data={['participant', 'researcher', 'admin'].map(role => ({ value: `${role}@mindtrace.demo`, label: role === 'admin' ? 'Administrator' : role[0].toUpperCase() + role.slice(1) }))}/><TextInput type="email" label="Email" required value={email} onChange={e => setEmail(e.currentTarget.value)}/><PasswordInput label="Password" required value={password} onChange={e => setPassword(e.currentTarget.value)} description="Demo password: mindtrace-demo"/>{error && <Alert color="red">Sign-in failed. Check the demo credentials and retry.</Alert>}<Button type="submit" loading={loading}>Sign in</Button></Stack></form></Card></Container>;
}
