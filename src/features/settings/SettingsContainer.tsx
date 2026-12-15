import { usePreferencesQuery, useSavePreferencesMutation } from './settingsApi';
import { useProfileMutation } from '../../shared/api/identityApi';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { setSession } from '../../shared/model/session';
import { useDemoRequest } from '../../shared/hooks/useDemoRequest';
import { RequestPanel } from '../../shared/components/RequestPanel';
import { SettingsPresenter } from './SettingsPresenter';
export function SettingsContainer() { const demo = useDemoRequest(); const q = usePreferencesQuery(demo.demoError); const [save, s] = useSavePreferencesMutation(); const [profile, p] = useProfileMutation(); const user = useAppSelector(s => s.session.user!); const dispatch = useAppDispatch(); return <RequestPanel title="Profile and settings" loading={q.isLoading} error={q.isError} onError={demo.simulateError} onRetry={() => demo.retry(q.refetch)}>{q.data && <SettingsPresenter key={`${user.id}-${q.data.theme}-${q.data.reminders}`} user={user} prefs={q.data} busy={s.isLoading || p.isLoading} error={s.isError || p.isError} saved={s.isSuccess || p.isSuccess} onPrefs={v => { save(v); }} onProfile={async (name) => { try {
    dispatch(setSession(await profile({ name }).unwrap()));
}
catch { /* Show mutation error. */ } }}/>}</RequestPanel>; }
