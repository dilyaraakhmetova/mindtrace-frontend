import { useState } from 'react';
import { selectParticipant, useAppDispatch, useAppSelector } from '../../app/store';
import { useGetParticipantsQuery } from '../../shared/api/participantsApi';
import { useGetTrajectoryQuery } from './trajectoriesApi';
import { TrajectoriesPresenter } from './TrajectoriesPresenter';

export function TrajectoriesContainer() {
  const id = useAppSelector(state => state.selection.selectedParticipantId);
  const dispatch = useAppDispatch();
  const [demoError, setDemoError] = useState(false);
  const directory = useGetParticipantsQuery({ search: '', region: 'all', age: 'all', page: 1, pageSize: 100 });
  const trajectory = useGetTrajectoryQuery({ id, demoError });
  return <TrajectoriesPresenter id={id} ids={directory.data?.rows.map(row => row.id) ?? []} data={trajectory.data} loading={directory.isLoading || trajectory.isLoading || trajectory.isFetching} error={directory.isError || trajectory.isError} onSelect={value => { dispatch(selectParticipant(value)); setDemoError(false); }} onDemoError={() => setDemoError(true)} onRetry={() => { setDemoError(false); trajectory.refetch(); directory.refetch(); }}/>
}
