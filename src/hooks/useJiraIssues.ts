import { useState, useEffect, useCallback } from 'react';
import { jiraService } from '../services/jiraService';
import type { JiraIssue } from '../types/jira';
import type { JiraConfig } from '../services/jiraService';

interface UseJiraIssuesOptions {
  jql?: string;
  maxResults?: number;
  autoFetch?: boolean;
}

interface UseJiraIssuesResult {
  issues: JiraIssue[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  configure: (config: JiraConfig) => void;
  isConfigured: boolean;
}

export function useJiraIssues(options: UseJiraIssuesOptions = {}): UseJiraIssuesResult {
  const { jql, maxResults = 50, autoFetch = false } = options;
  const [issues, setIssues] = useState<JiraIssue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(jiraService.isConfigured());

  const configure = useCallback((config: JiraConfig) => {
    jiraService.configure(config);
    setIsConfigured(true);
  }, []);

  const fetchIssues = useCallback(async () => {
    if (!jiraService.isConfigured()) {
      setError('JIRA service not configured. Please provide your JIRA credentials.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fetchedIssues = await jiraService.fetchIssues(jql, maxResults);
      setIssues(fetchedIssues);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch JIRA issues';
      setError(errorMessage);
      console.error('Error fetching JIRA issues:', err);
    } finally {
      setLoading(false);
    }
  }, [jql, maxResults]);

  useEffect(() => {
    if (autoFetch && isConfigured) {
      fetchIssues();
    }
  }, [autoFetch, isConfigured, fetchIssues]);

  return {
    issues,
    loading,
    error,
    refetch: fetchIssues,
    configure,
    isConfigured,
  };
}
