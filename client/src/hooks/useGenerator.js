import { useState, useCallback, useEffect } from 'react';

const API_URL = '/api';

/**
 * useGenerator — manages the full generate/modify/rollback lifecycle.
 */
export default function useGenerator() {
  const [code, setCode] = useState('');
  const [plan, setPlan] = useState(null);
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [currentVersionId, setCurrentVersionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [warnings, setWarnings] = useState([]);

  const addMessage = (role, content) => {
    setMessages(prev => [...prev, { role, content, timestamp: new Date().toISOString() }]);
  };

  const generate = useCallback(async (prompt) => {
    setLoading(true);
    setError('');
    addMessage('user', prompt);

    try {
      const res = await fetch(`${API_URL}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.message || 'Generation failed');
      }

      setCode(data.code);
      setPlan(data.plan);
      setExplanation(data.explanation);
      setCurrentVersionId(data.version.id);
      setWarnings(data.validationWarnings || []);
      addMessage('assistant', data.explanation);

      // Refresh history
      await fetchHistory();
    } catch (err) {
      setError(err.message);
      addMessage('assistant', `Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  const rollbackTo = useCallback(async (versionId) => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/rollback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Rollback failed');
      }

      setCode(data.code);
      setPlan(data.plan);
      setExplanation(data.explanation);
      setCurrentVersionId(data.version.id);
      addMessage('assistant', data.explanation);

      await fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/history`);
      const data = await res.json();
      setHistory(data.history || []);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  }, []);

  // On mount: load history and restore latest version from DB
  useEffect(() => {
    async function restore() {
      await fetchHistory();
      try {
        const res = await fetch(`${API_URL}/latest`);
        const data = await res.json();
        if (data.version) {
          setCode(data.code);
          setPlan(data.plan);
          setExplanation(data.explanation);
          setCurrentVersionId(data.version.id);
        }
      } catch (err) {
        console.error('Failed to restore latest version:', err);
      }
    }
    restore();
  }, [fetchHistory]);

  return {
    code,
    setCode,
    plan,
    explanation,
    loading,
    error,
    history,
    currentVersionId,
    messages,
    warnings,
    generate,
    rollbackTo,
    fetchHistory,
  };
}
