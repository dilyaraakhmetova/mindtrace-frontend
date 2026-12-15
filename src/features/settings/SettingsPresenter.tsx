import { useState } from 'react';
import { Alert, Button, Card, Select, Stack, Switch, TextInput, Text } from '@mantine/core';
import type { User, Preferences } from '../../shared/types/workspace';
export function SettingsPresenter({ user, prefs, busy, error, saved, onProfile, onPrefs }: {
    user: User;
    prefs: Preferences;
    busy: boolean;
    error: boolean;
    saved: boolean;
    onProfile: (name: string) => void;
    onPrefs: (prefs: Preferences) => void;
}) { const [name, setName] = useState(user.name); const [theme, setTheme] = useState(prefs.theme); const [reminders, setReminders] = useState(prefs.reminders); return <Stack>{error && <Alert color="red">Could not save changes. Please retry.</Alert>}{saved && <Alert color="teal">Saved for this demo session.</Alert>}<Card withBorder><form onSubmit={e => { e.preventDefault(); onProfile(name); }}><Stack><Text fw={700}>Profile</Text><TextInput label="Display name" required maxLength={80} value={name} onChange={e => setName(e.currentTarget.value)}/><TextInput label="Email" value={user.email} readOnly/><TextInput label="Role" value={user.role} readOnly/><Button type="submit" loading={busy} disabled={!name.trim()}>Save profile</Button></Stack></form></Card><Card withBorder><Stack><Text fw={700}>User settings</Text><Select label="Appearance" data={['light', 'dark']} value={theme} onChange={v => setTheme(v as Preferences['theme'])}/><Switch label="Show reminder badge in navigation" checked={reminders} onChange={e => setReminders(e.currentTarget.checked)}/><Button loading={busy} onClick={() => onPrefs({ theme, reminders })}>Save settings</Button><Text size="xs" c="dimmed">Preferences apply to this account for the current demo session.</Text></Stack></Card></Stack>; }
