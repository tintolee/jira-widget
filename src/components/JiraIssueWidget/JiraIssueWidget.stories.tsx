import type { Meta, StoryObj } from '@storybook/react';
import JiraIssueWidget from './JiraIssueWidget';
import type { JiraIssue } from '../../types/jira';

const meta = {
    title: 'Components/JiraIssueWidget',
    component: JiraIssueWidget,
    parameters: {
        layout: 'centered',
    },
    tags: ['autodocs'],
    argTypes: {
        onIssueClick: { action: 'issue clicked' },
    },
} satisfies Meta<typeof JiraIssueWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

const sampleIssues: JiraIssue[] = [
    {
        id: '1',
        key: 'PROJ-123',
        summary: 'Implement user authentication system',
        description: 'Add OAuth2 support with social login providers',
        type: 'Story',
        status: 'In Progress',
        priority: 'High',
        assignee: {
            name: 'John Doe',
            avatarUrl: 'https://i.pravatar.cc/150?img=12',
        },
        reporter: {
            name: 'Jane Smith',
        },
        createdAt: '2024-10-15T10:00:00Z',
        updatedAt: '2024-11-01T14:30:00Z',
        storyPoints: 8,
        labels: ['authentication', 'security'],
    },
    {
        id: '2',
        key: 'PROJ-124',
        summary: 'Fix memory leak in dashboard component',
        description: 'Dashboard component is causing memory issues when unmounted',
        type: 'Bug',
        status: 'To Do',
        priority: 'Highest',
        assignee: {
            name: 'Alice Johnson',
            avatarUrl: 'https://i.pravatar.cc/150?img=20',
        },
        createdAt: '2024-10-20T09:00:00Z',
        updatedAt: '2024-10-20T09:00:00Z',
        storyPoints: 5,
        labels: ['bug', 'performance'],
    },
    {
        id: '3',
        key: 'PROJ-125',
        summary: 'Update API documentation',
        description: 'Refresh API docs to reflect the latest endpoints',
        type: 'Task',
        status: 'Done',
        priority: 'Medium',
        assignee: {
            name: 'Bob Wilson',
        },
        createdAt: '2024-10-10T08:00:00Z',
        updatedAt: '2024-10-25T16:00:00Z',
        storyPoints: 3,
        labels: ['documentation'],
    },
    {
        id: '4',
        key: 'PROJ-126',
        summary: 'Design new landing page',
        description: 'Create mockups and prototypes for the new landing page',
        type: 'Story',
        status: 'In Review',
        priority: 'Medium',
        assignee: {
            name: 'Carol Davis',
            avatarUrl: 'https://i.pravatar.cc/150?img=45',
        },
        createdAt: '2024-10-18T11:00:00Z',
        updatedAt: '2024-10-30T13:00:00Z',
        dueDate: '2024-11-10T00:00:00Z',
        storyPoints: 13,
        labels: ['design', 'ui'],
    },
    {
        id: '5',
        key: 'PROJ-127',
        summary: 'Database migration for user preferences',
        description: 'Migrate user preferences to new schema structure',
        type: 'Task',
        status: 'Blocked',
        priority: 'High',
        assignee: {
            name: 'David Brown',
        },
        createdAt: '2024-10-22T07:00:00Z',
        updatedAt: '2024-11-02T10:00:00Z',
        storyPoints: 8,
        labels: ['database', 'migration'],
    },
    {
        id: '6',
        key: 'PROJ-128',
        summary: 'Add unit tests for payment module',
        type: 'Subtask',
        status: 'To Do',
        priority: 'Low',
        assignee: {
            name: 'Eve Martinez',
            avatarUrl: 'https://i.pravatar.cc/150?img=33',
        },
        createdAt: '2024-10-25T12:00:00Z',
        updatedAt: '2024-10-25T12:00:00Z',
        storyPoints: 2,
        labels: ['testing'],
    },
];

export const Default: Story = {
    args: {
        issues: sampleIssues,
        showFilters: true,
    },
};

export const Loading: Story = {
    args: {
        issues: [],
        loading: true,
    },
};

export const Error: Story = {
    args: {
        issues: [],
        error: 'Failed to fetch JIRA issues. Please check your connection and try again.',
    },
};

export const Empty: Story = {
    args: {
        issues: [],
    },
};

export const NoFilters: Story = {
    args: {
        issues: sampleIssues,
        showFilters: false,
    },
};

export const SingleIssue: Story = {
    args: {
        issues: [sampleIssues[0]],
        showFilters: true,
    },
};

export const ManyIssues: Story = {
    args: {
        issues: [
            ...sampleIssues,
            ...sampleIssues.map((issue, index) => ({
                ...issue,
                id: `${issue.id}-${index}`,
                key: `${issue.key}-${index}`,
            })),
            ...sampleIssues.map((issue, index) => ({
                ...issue,
                id: `${issue.id}-${index}-2`,
                key: `${issue.key}-${index}-2`,
            })),
        ],
        maxHeight: '400px',
    },
};

export const OnlyBugs: Story = {
    args: {
        issues: sampleIssues.filter((issue) => issue.type === 'Bug'),
    },
};

export const HighPriorityOnly: Story = {
    args: {
        issues: sampleIssues.filter(
            (issue) => issue.priority === 'Highest' || issue.priority === 'High'
        ),
    },
};

export const WithClickHandler: Story = {
    args: {
        issues: sampleIssues,
        onIssueClick: (issue) => {
            alert(`Clicked on ${issue.key}: ${issue.summary}`);
        },
    },
};

export const CustomHeight: Story = {
    args: {
        issues: sampleIssues,
        maxHeight: '300px',
    },
};
