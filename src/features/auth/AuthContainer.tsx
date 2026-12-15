import { Navigate } from 'react-router-dom';
import { useLoginMutation } from '../../shared/api/identityApi';
import { useAppDispatch, useAppSelector, selectParticipant } from '../../app/store';
import { setSession } from '../../shared/model/session';
import { baseApi } from '../../shared/api/baseApi';
import { AuthPresenter } from './AuthPresenter';
export function AuthContainer() {
    const user = useAppSelector(s => s.session.user);
    const dispatch = useAppDispatch();
    const [login, q] = useLoginMutation();
    if (user)
        return <Navigate to="/dashboard" replace/>;
    return <AuthPresenter loading={q.isLoading} error={q.isError} onLogin={async (email, password) => { try {
        const u = await login({ email, password }).unwrap();
        dispatch(baseApi.util.resetApiState());
        dispatch(setSession(u));
        dispatch(selectParticipant(u.participantId ?? 'MT-001'));
    }
    catch { /* Mutation status renders the failure. */ } }}/>;
}
