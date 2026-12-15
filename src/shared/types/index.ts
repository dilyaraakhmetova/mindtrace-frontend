export type Method = 'Pill' | 'IUD' | 'Implant' | 'Injection' | 'Condom' | 'No use';
export type MethodValue = Method | null;
export type Round = {
    round: number;
    mentalHealthScore: number | null;
    method: MethodValue;
};
export type Participant = {
    id: string;
    ageGroup: string;
    region: string;
    rounds: Round[];
};
export type ParticipantRow = Pick<Participant, 'id' | 'ageGroup' | 'region'> & {
    observedRounds: number;
    latestScore: number | null;
    latestMethod: MethodValue;
};
export type DatasetSummary = {
    participantCount: number;
    observationCount: number;
    scoreCount: number;
    methodCount: number;
    rounds: number;
    note: string;
};
export type ParticipantPage = {
    rows: ParticipantRow[];
    total: number;
    page: number;
    pageSize: number;
};
export type Trajectory = {
    participant: Participant;
    observedScores: number;
    observedMethods: number;
    observedChanges: number;
};
export type Metric = 'mae' | 'rmse' | 'r2';
export type ModelResult = {
    id: 'M1' | 'M2' | 'M3' | 'M4';
    label: string;
    features: string[];
    mae: number;
    rmse: number;
    r2: number;
};
export type ModelComparison = {
    models: ModelResult[];
    target: string;
    note: string;
};
