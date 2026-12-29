import type { Method, Participant, Round, ModelComparison, Trajectory } from '../types';
const methods: Method[] = ['Pill', 'IUD', 'Implant', 'Injection', 'Condom', 'No use'];
const regions = ['North', 'Central', 'South', 'West'];
const ages = ['18–24', '25–34', '35–44'];
function roundFor(index: number, round: number): Round {
    const missingScore = (index * 7 + round * 3) % 13 === 0;
    const missingMethod = (index * 5 + round * 4) % 11 === 0;
    const score = Math.min(100, Math.max(20, 48 + ((index * 13 + round * 7) % 39) - 12 + (round - 3) * 2));
    const baseMethod = methods[(index + Math.floor((round - 1) / 2)) % methods.length];
    return { round, mentalHealthScore: missingScore ? null : score, method: missingMethod ? null : baseMethod };
}
export const participants: Participant[] = Array.from({ length: 2000 }, (_, i) => ({
    id: `MT-${String(i + 1).padStart(3, '0')}`,
    ageGroup: ages[i % ages.length],
    region: regions[(i * 3) % regions.length],
    rounds: Array.from({ length: 5 }, (_, r) => roundFor(i, r + 1)),
}));
// One record deliberately has no observations, to make missing values visible in the UI.
participants[47].rounds = Array.from({ length: 5 }, (_, r) => ({ round: r + 1, mentalHealthScore: null, method: null }));
export function getTrajectory(participant: Participant): Trajectory {
    let changes = 0;
    for (let i = 1; i < participant.rounds.length; i++) {
        const previous = participant.rounds[i - 1].method;
        const current = participant.rounds[i].method;
        if (previous !== null && current !== null && previous !== current)
            changes++;
    }
    return {
        participant,
        observedScores: participant.rounds.filter(r => r.mentalHealthScore !== null).length,
        observedMethods: participant.rounds.filter(r => r.method !== null).length,
        observedChanges: changes,
    };
}
export const comparison: ModelComparison = {
    target: 'Mental health score',
    note: 'Illustrative results only. No model was trained and these values are not research findings.',
    models: [
        { id: 'M1', label: 'Baseline', features: ['Age group', 'Region'], mae: 12.4, rmse: 15.7, r2: 0.18 },
        { id: 'M2', label: 'History', features: ['Age group', 'Region', 'Previous score'], mae: 10.8, rmse: 13.9, r2: 0.35 },
        { id: 'M3', label: 'Method', features: ['Age group', 'Region', 'Previous score', 'Current method'], mae: 9.6, rmse: 12.5, r2: 0.47 },
        { id: 'M4', label: 'Context', features: ['Age group', 'Region', 'Previous score', 'Current method', 'Previous method', 'Observed method change'], mae: 9.1, rmse: 12.0, r2: 0.52 },
    ],
};
