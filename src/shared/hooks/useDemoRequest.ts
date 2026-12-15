import { useState } from 'react';
export function useDemoRequest() {
    const [demoError, setError] = useState(false);
    return { demoError, simulateError: () => setError(true), retry: (refetch: () => unknown) => { if (demoError)
            setError(false);
        else
            refetch(); } };
}
