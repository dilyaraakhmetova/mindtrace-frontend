import type { ProfilerOnRenderCallback } from 'react';

export const recordTableCommit: ProfilerOnRenderCallback = (id, phase, actual, base, start, commit) => {
    if (import.meta.env.MODE !== 'profiling') return;
    performance.measure(`React: ${id} (${phase})`, {
        start,
        duration: actual,
        detail: { id, phase, actual, base, commit }
    });
};
