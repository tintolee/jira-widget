import { useState, useMemo } from 'react';
import type { JiraIssueWidgetProps, JiraIssueStatus, JiraIssuePriority } from '../../types/jira';
import './JiraIssueWidget.css';

const JiraIssueWidget = ({
    issues,
    loading = false,
    error,
    onIssueClick,
    maxHeight = '600px',
    showFilters = true
}: JiraIssueWidgetProps) => {
    const [filterStatus, setFilterStatus] = useState<JiraIssueStatus | 'All'>('All');
    const [filterPriority, setFilterPriority] = useState<JiraIssuePriority | 'All'>('All');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredIssues = useMemo(() => {
        return issues.filter(issue => {
            const matchesStatus = filterStatus === 'All' || issue.status === filterStatus;
            const matchesPriority = filterPriority === 'All' || issue.priority === filterPriority;
            const matchesSearch = searchTerm === '' ||
                issue.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
                issue.summary.toLowerCase().includes(searchTerm.toLowerCase());

            return matchesStatus && matchesPriority && matchesSearch;
        });
    }, [issues, filterStatus, filterPriority, searchTerm]);

    const getStatusColor = (status: JiraIssueStatus): string => {
        const colors: Record<JiraIssueStatus, string> = {
            'To Do': '#42526E',
            'In Progress': '#0052CC',
            'In Review': '#5E4DB2',
            'Done': '#00875A',
            'Blocked': '#DE350B'
        };
        return colors[status];
    };

    const getPriorityIcon = (priority: JiraIssuePriority): string => {
        const icons: Record<JiraIssuePriority, string> = {
            'Highest': '⬆️⬆️',
            'High': '⬆️',
            'Medium': '➡️',
            'Low': '⬇️',
            'Lowest': '⬇️⬇️'
        };
        return icons[priority];
    };

    const getTypeIcon = (type: string): string => {
        const icons: Record<string, string> = {
            'Bug': '🐛',
            'Task': '✅',
            'Story': '📖',
            'Epic': '⚡',
            'Subtask': '📋'
        };
        return icons[type] || '📌';
    };

    if (loading) {
        return (
            <div className="jira-widget" data-testid="jira-widget">
                <div className="jira-widget-loading">
                    <div className="spinner"></div>
                    <p>Loading JIRA issues...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="jira-widget" data-testid="jira-widget">
                <div className="jira-widget-error">
                    <span className="error-icon">⚠️</span>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="jira-widget" data-testid="jira-widget">
            <div className="jira-widget-header">
                <h2>JIRA Issues</h2>
                <span className="issue-count">{filteredIssues.length} {filteredIssues.length === 1 ? 'issue' : 'issues'}</span>
            </div>

            {showFilters && (
                <div className="jira-widget-filters">
                    <input
                        type="text"
                        placeholder="Search by key or summary..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                        data-testid="search-input"
                    />

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as JiraIssueStatus | 'All')}
                        className="filter-select"
                        data-testid="status-filter"
                    >
                        <option value="All">All Statuses</option>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="In Review">In Review</option>
                        <option value="Done">Done</option>
                        <option value="Blocked">Blocked</option>
                    </select>

                    <select
                        value={filterPriority}
                        onChange={(e) => setFilterPriority(e.target.value as JiraIssuePriority | 'All')}
                        className="filter-select"
                        data-testid="priority-filter"
                    >
                        <option value="All">All Priorities</option>
                        <option value="Highest">Highest</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                        <option value="Lowest">Lowest</option>
                    </select>
                </div>
            )}

            <div className="jira-widget-content" style={{ maxHeight }}>
                {filteredIssues.length === 0 ? (
                    <div className="no-issues">
                        <p>No issues found</p>
                    </div>
                ) : (
                    <div className="issues-list">
                        {filteredIssues.map((issue) => (
                            <div
                                key={issue.id}
                                className="issue-card"
                                onClick={() => onIssueClick?.(issue)}
                                onKeyDown={(e) => {
                                    if (onIssueClick && (e.key === 'Enter' || e.key === ' ')) {
                                        e.preventDefault();
                                        onIssueClick(issue);
                                    }
                                }}
                                role={onIssueClick ? 'button' : undefined}
                                tabIndex={onIssueClick ? 0 : undefined}
                                data-testid={`issue-card-${issue.key}`}
                            >
                                <div className="issue-header">
                                    <div className="issue-key-type">
                                        <span className="issue-type" title={issue.type}>
                                            {getTypeIcon(issue.type)}
                                        </span>
                                        <span className="issue-key">{issue.key}</span>
                                    </div>
                                    <span
                                        className="issue-priority"
                                        title={issue.priority}
                                    >
                                        {getPriorityIcon(issue.priority)}
                                    </span>
                                </div>

                                <div className="issue-summary">{issue.summary}</div>

                                {issue.description && (
                                    <div className="issue-description">{issue.description}</div>
                                )}

                                <div className="issue-metadata">
                                    <span
                                        className="issue-status"
                                        style={{ backgroundColor: getStatusColor(issue.status) }}
                                    >
                                        {issue.status}
                                    </span>

                                    {issue.assignee && (
                                        <div className="issue-assignee" title={`Assigned to ${issue.assignee.name}`}>
                                            {issue.assignee.avatarUrl ? (
                                                <img src={issue.assignee.avatarUrl} alt={issue.assignee.name} />
                                            ) : (
                                                <span className="assignee-initials">
                                                    {issue.assignee.name.split(' ').map(n => n[0]).join('')}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {issue.storyPoints && (
                                        <span className="story-points" title="Story Points">
                                            {issue.storyPoints} SP
                                        </span>
                                    )}
                                </div>

                                {issue.labels && issue.labels.length > 0 && (
                                    <div className="issue-labels">
                                        {issue.labels.map((label) => (
                                            <span key={`${issue.id}-${label}`} className="label">{label}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default JiraIssueWidget;
