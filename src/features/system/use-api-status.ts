import { useEffect, useState } from 'react';

import { api, type HttpClient } from '@/shared/api';

export type ApiStatus = 'checking' | 'online' | 'offline';

/** Checks the backend liveness endpoint once on mount. */
export function useApiStatus(client: HttpClient = api): ApiStatus {
  const [status, setStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    let active = true;
    client
      .get<{ status: string }>('/health')
      .then((res) => active && setStatus(res.status === 'ok' ? 'online' : 'offline'))
      .catch(() => active && setStatus('offline'));
    return () => {
      active = false;
    };
  }, [client]);

  return status;
}
