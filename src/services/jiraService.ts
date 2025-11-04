import type { JiraIssue, JiraIssueType, JiraIssueStatus, JiraIssuePriority } from '../types/jira';

export interface JiraConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey?: string;
}

interface AdfContent {
  type: string;
  text?: string;
  content?: AdfContent[];
}

export interface JiraApiIssue {
  id: string;
  key: string;
  fields: {
    summary: string;
    description?: string | { content: AdfContent[] };
    issuetype: {
      name: string;
      iconUrl?: string;
    };
    status: {
      name: string;
    };
    priority?: {
      name: string;
    };
    assignee?: {
      displayName: string;
      avatarUrls?: {
        '48x48'?: string;
      };
    };
    reporter?: {
      displayName: string;
      avatarUrls?: {
        '48x48'?: string;
      };
    };
    created: string;
    updated: string;
    duedate?: string;
    labels?: string[];
    customfield_10016?: number;
  };
}

class JiraService {
  private config: JiraConfig | null = null;

  configure(config: JiraConfig) {
    this.config = config;
  }

  isConfigured(): boolean {
    return this.config !== null;
  }

  private getAuthHeader(): string {
    if (!this.config) {
      throw new Error('JIRA service not configured');
    }
    const auth = btoa(`${this.config.email}:${this.config.apiToken}`);
    return `Basic ${auth}`;
  }

  private mapIssueType(jiraType: string): JiraIssueType {
    const typeMap: Record<string, JiraIssueType> = {
      'Bug': 'Bug',
      'Task': 'Task',
      'Story': 'Story',
      'Epic': 'Epic',
      'Sub-task': 'Subtask',
      'Subtask': 'Subtask',
    };
    return typeMap[jiraType] || 'Task';
  }

  private mapStatus(jiraStatus: string): JiraIssueStatus {
    const statusMap: Record<string, JiraIssueStatus> = {
      'To Do': 'To Do',
      'Open': 'To Do',
      'Backlog': 'To Do',
      'In Progress': 'In Progress',
      'In Development': 'In Progress',
      'In Review': 'In Review',
      'Code Review': 'In Review',
      'Done': 'Done',
      'Closed': 'Done',
      'Resolved': 'Done',
      'Blocked': 'Blocked',
      'Impediment': 'Blocked',
    };
    return statusMap[jiraStatus] || 'To Do';
  }

  private mapPriority(jiraPriority?: string): JiraIssuePriority {
    if (!jiraPriority) return 'Medium';
    
    const priorityMap: Record<string, JiraIssuePriority> = {
      'Highest': 'Highest',
      'High': 'High',
      'Medium': 'Medium',
      'Low': 'Low',
      'Lowest': 'Lowest',
    };
    return priorityMap[jiraPriority] || 'Medium';
  }

  private extractDescription(description?: string | { content: AdfContent[] }): string | undefined {
    if (!description) return undefined;
    
    if (typeof description === 'string') {
      return description;
    }
    
    if (description.content && Array.isArray(description.content)) {
      return description.content
        .map((block: AdfContent) => {
          if (block.type === 'paragraph' && block.content) {
            return block.content
              .map((item: AdfContent) => item.text || '')
              .join('');
          }
          return '';
        })
        .join(' ')
        .trim();
    }
    
    return undefined;
  }

  private transformIssue(apiIssue: JiraApiIssue): JiraIssue {
    return {
      id: apiIssue.id,
      key: apiIssue.key,
      summary: apiIssue.fields.summary,
      description: this.extractDescription(apiIssue.fields.description),
      type: this.mapIssueType(apiIssue.fields.issuetype.name),
      status: this.mapStatus(apiIssue.fields.status.name),
      priority: this.mapPriority(apiIssue.fields.priority?.name),
      assignee: apiIssue.fields.assignee ? {
        name: apiIssue.fields.assignee.displayName,
        avatarUrl: apiIssue.fields.assignee.avatarUrls?.['48x48'],
      } : undefined,
      reporter: apiIssue.fields.reporter ? {
        name: apiIssue.fields.reporter.displayName,
        avatarUrl: apiIssue.fields.reporter.avatarUrls?.['48x48'],
      } : undefined,
      createdAt: apiIssue.fields.created,
      updatedAt: apiIssue.fields.updated,
      dueDate: apiIssue.fields.duedate,
      labels: apiIssue.fields.labels,
      storyPoints: apiIssue.fields.customfield_10016,
    };
  }

  async fetchIssues(jql?: string, maxResults: number = 50): Promise<JiraIssue[]> {
    if (!this.config) {
      throw new Error('JIRA service not configured. Call configure() first.');
    }

    let query = jql || '';
    if (!query && this.config.projectKey) {
      query = `project = ${this.config.projectKey} ORDER BY updated DESC`;
    } else if (!query) {
      query = 'ORDER BY updated DESC';
    }

    const url = `${this.config.baseUrl}/rest/api/3/search`;
    const params = new URLSearchParams({
      jql: query,
      maxResults: maxResults.toString(),
      fields: 'summary,description,issuetype,status,priority,assignee,reporter,created,updated,duedate,labels,customfield_10016',
    });

    try {
      const response = await fetch(`${url}?${params}`, {
        method: 'GET',
        headers: {
          'Authorization': this.getAuthHeader(),
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`JIRA API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      return data.issues.map((issue: JiraApiIssue) => this.transformIssue(issue));
    } catch (error) {
      console.error('Failed to fetch JIRA issues:', error);
      throw error;
    }
  }

  async fetchProjectIssues(projectKey: string, maxResults: number = 50): Promise<JiraIssue[]> {
    const jql = `project = ${projectKey} ORDER BY updated DESC`;
    return this.fetchIssues(jql, maxResults);
  }

  async fetchMyIssues(maxResults: number = 50): Promise<JiraIssue[]> {
    const jql = 'assignee = currentUser() ORDER BY updated DESC';
    return this.fetchIssues(jql, maxResults);
  }

  async fetchIssuesByStatus(status: string, maxResults: number = 50): Promise<JiraIssue[]> {
    const jql = `status = "${status}" ORDER BY updated DESC`;
    return this.fetchIssues(jql, maxResults);
  }

  async testConnection(): Promise<boolean> {
    if (!this.config) {
      throw new Error('JIRA service not configured');
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/rest/api/3/myself`, {
        method: 'GET',
        headers: {
          'Authorization': this.getAuthHeader(),
          'Accept': 'application/json',
        },
      });

      return response.ok;
    } catch (error) {
      console.error('JIRA connection test failed:', error);
      return false;
    }
  }
}

export const jiraService = new JiraService();
