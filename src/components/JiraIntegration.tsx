import { useState } from 'react';
import { useJiraIssues } from '../hooks/useJiraIssues';
import JiraIssueWidget from './JiraIssueWidget/JiraIssueWidget';
import type { JiraConfig } from '../services/jiraService';
import './JiraIntegration.css';

export default function JiraIntegration() {
    const [config, setConfig] = useState<Partial<JiraConfig>>({
        baseUrl: '',
        email: '',
        apiToken: '',
        projectKey: '',
    });
    const [showConfig, setShowConfig] = useState(true);

    const { issues, loading, error, refetch, configure, isConfigured } = useJiraIssues({
        autoFetch: false,
    });

    const handleConfigChange = (field: keyof JiraConfig, value: string) => {
        setConfig((prev) => ({ ...prev, [field]: value }));
    };

    const handleConnect = (e: React.FormEvent) => {
        e.preventDefault();

        if (!config.baseUrl || !config.email || !config.apiToken) {
            alert('Please fill in all required fields');
            return;
        }

        configure({
            baseUrl: config.baseUrl,
            email: config.email,
            apiToken: config.apiToken,
            projectKey: config.projectKey,
        });

        setShowConfig(false);
        refetch();
    };

    const handleRefresh = () => {
        refetch();
    };

    const handleReconfigure = () => {
        setShowConfig(true);
    };

    return (
        <div className="jira-integration">
            {showConfig || !isConfigured ? (
                <div className="jira-config-panel">
                    <h2>Connect to JIRA</h2>
                    <p className="config-description">
                        Enter your JIRA credentials to fetch real issues. You'll need to create an API token
                        from your Atlassian account settings.
                    </p>

                    <form onSubmit={handleConnect} className="config-form">
                        <div className="form-group">
                            <label htmlFor="baseUrl">
                                JIRA Base URL <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="baseUrl"
                                placeholder="https://your-domain.atlassian.net"
                                value={config.baseUrl}
                                onChange={(e) => handleConfigChange('baseUrl', e.target.value)}
                                required
                            />
                            <small>Your JIRA cloud instance URL</small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">
                                Email <span className="required">*</span>
                            </label>
                            <input
                                type="email"
                                id="email"
                                placeholder="your-email@example.com"
                                value={config.email}
                                onChange={(e) => handleConfigChange('email', e.target.value)}
                                required
                            />
                            <small>Email address associated with your JIRA account</small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="apiToken">
                                API Token <span className="required">*</span>
                            </label>
                            <input
                                type="password"
                                id="apiToken"
                                placeholder="Your JIRA API token"
                                value={config.apiToken}
                                onChange={(e) => handleConfigChange('apiToken', e.target.value)}
                                required
                            />
                            <small>
                                Create an API token at{' '}
                                <a
                                    href="https://id.atlassian.com/manage-profile/security/api-tokens"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Atlassian Account Settings
                                </a>
                            </small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="projectKey">Project Key (Optional)</label>
                            <input
                                type="text"
                                id="projectKey"
                                placeholder="PROJ"
                                value={config.projectKey}
                                onChange={(e) => handleConfigChange('projectKey', e.target.value)}
                            />
                            <small>Filter issues by project (e.g., PROJ, DEV, TEAM)</small>
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="btn-primary">
                                Connect to JIRA
                            </button>
                        </div>
                    </form>

                    <div className="config-help">
                        <h3>How to get your API token:</h3>
                        <ol>
                            <li>
                                Go to{' '}
                                <a
                                    href="https://id.atlassian.com/manage-profile/security/api-tokens"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    https://id.atlassian.com/manage-profile/security/api-tokens
                                </a>
                            </li>
                            <li>Click "Create API token"</li>
                            <li>Give it a label (e.g., "JIRA Widget")</li>
                            <li>Copy the token and paste it above</li>
                        </ol>
                        <p className="warning">
                            ⚠️ <strong>Security Note:</strong> Your credentials are only stored in your browser's
                            memory and are never sent to any third-party servers. They are used only to
                            communicate directly with your JIRA instance.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="jira-connected">
                    <div className="connection-header">
                        <div className="connection-info">
                            <span className="status-indicator connected">●</span>
                            <span>Connected to {config.baseUrl}</span>
                        </div>
                        <div className="connection-actions">
                            <button onClick={handleRefresh} className="btn-secondary" disabled={loading}>
                                {loading ? '🔄 Refreshing...' : '🔄 Refresh'}
                            </button>
                            <button onClick={handleReconfigure} className="btn-secondary">
                                ⚙️ Reconfigure
                            </button>
                        </div>
                    </div>

                    <JiraIssueWidget
                        issues={issues}
                        loading={loading}
                        error={error || undefined}
                        showFilters={true}
                        maxHeight="700px"
                    />
                </div>
            )}
        </div>
    );
}
