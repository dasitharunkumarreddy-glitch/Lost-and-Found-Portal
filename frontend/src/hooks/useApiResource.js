import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../services/errors';

export default function useApiResource(loader) {
  const [data, setData] = useState(null);
  const [loadedFor, setLoadedFor] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setRefreshing(true);
    setError('');
    try {
      const result = await loader();
      setData(result);
      setLoadedFor(() => loader);
      return result;
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      return null;
    } finally {
      setRefreshing(false);
    }
  }, [loader]);

  useEffect(() => {
    let active = true;
    const fetchResource = async () => {
      try {
        const result = await loader();
        if (active) {
          setData(result);
          setError('');
          setLoadedFor(() => loader);
        }
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError));
          setLoadedFor(() => loader);
        }
      }
    };
    fetchResource();
    return () => { active = false; };
  }, [loader]);

  return { data, setData, loading: refreshing || loadedFor !== loader, error, reload };
}
