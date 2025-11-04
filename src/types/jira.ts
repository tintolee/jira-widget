export type JiraIssuePriority = 'Highest' | 'High' | 'Medium' | 'Low' | 'Lowest';
export type JiraIssueStatus = 'To Do' | 'In Progress' | 'In Review' | 'Done' | 'Blocked';
export type JiraIssueType = 'Bug' | 'Task' | 'Story' | 'Epic' | 'Subtask';

export interface JiraIssue {
  id: string;
  key: string;
  summary: string;
  description?: string;
  type: JiraIssueType;
  status: JiraIssueStatus;
  priority: JiraIssuePriority;
  assignee?: {
    name: string;
    avatarUrl?: string;
  };
  reporter?: {
    name: string;
    avatarUrl?: string;
  };
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  labels?: string[];
  storyPoints?: number;
}

export interface JiraIssueWidgetProps {
  issues: JiraIssue[];
  loading?: boolean;
  error?: string;
  onIssueClick?: (issue: JiraIssue) => void;
  maxHeight?: string;
  showFilters?: boolean;
}
