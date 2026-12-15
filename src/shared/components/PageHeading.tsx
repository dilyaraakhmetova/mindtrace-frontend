import { Box, Button, Group, Text, Title } from '@mantine/core';
import { IconDatabase } from '@tabler/icons-react';
import { NavLink as RouterNavLink } from 'react-router-dom';
export function PageHeading({ eyebrow, title, description, badge }: {
    eyebrow: string;
    title: string;
    description: string;
    badge?: string;
}) {
    return <Group justify="space-between" align="end" mb={30} gap="md"><Box><Text className="eyebrow">{eyebrow}</Text><Title order={1} className="page-title">{title}</Title><Text c="dimmed" size="sm" mt={7}>{description}</Text></Box>{badge && <Button component={RouterNavLink} to="/dataset" variant="light" color="teal" size="xs" leftSection={<IconDatabase size={14}/>}>{badge}</Button>}</Group>;
}
