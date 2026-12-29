import { useState } from 'react';
import { selectParticipant, useAppDispatch, useAppSelector } from '../../app/store';
import { useGetParticipantsQuery } from '../../shared/api/participantsApi';
import { useGetTrajectoryQuery } from './trajectoriesApi';
import { TrajectoriesPresenter } from './TrajectoriesPresenter';
export function TrajectoriesContainer() {
    const user = useAppSelector(state => state.session.user);
    const participant = user?.role === 'participant';
    const id = useAppSelector(state => state.selection.selectedParticipantId);
    const dispatch = useAppDispatch();
    const [demoError, setDemoError] = useState(false);
    const directory = useGetParticipantsQuery({ search: '', region: 'all', age: 'all', page: 1, pageSize: 2000 }, { skip: participant });
    const trajectory = useGetTrajectoryQuery({ id, demoError });
    return <TrajectoriesPresenter id={id} ids={participant ? [user!.participantId!] : directory.data?.rows.map(row => row.id) ?? []} data={trajectory.data} loading={directory.isLoading || trajectory.isLoading || trajectory.isFetching} error={directory.isError || trajectory.isError} onSelect={value => { dispatch(selectParticipant(value)); setDemoError(false); }} onDemoError={() => setDemoError(true)} onRetry={() => { setDemoError(false); trajectory.refetch(); if (!participant)
        directory.refetch(); }}/>;
}
