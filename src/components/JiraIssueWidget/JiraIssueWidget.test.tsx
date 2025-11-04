import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JiraIssueWidget from './JiraIssueWidget';
import type { JiraIssue } from '../../types/jira';

const mockIssues: JiraIssue[] = [
    {
        id: '1',
        key: 'TEST-101',
        summary: 'First test issue',
        description: 'This is a test description',
        type: 'Bug',
        status: 'To Do',
        priority: 'High',
        assignee: {
            name: 'John Doe',
            avatarUrl: 'https://example.com/avatar.jpg',
        },
        createdAt: '2024-10-01T10:00:00Z',
        updatedAt: '2024-10-01T10:00:00Z',
        storyPoints: 5,
        labels: ['frontend', 'critical'],
    },
    {
        id: '2',
        key: 'TEST-102',
        summary: 'Second test issue',
        type: 'Story',
        status: 'In Progress',
        priority: 'Medium',
        assignee: {
            name: 'Jane Smith',
        },
        createdAt: '2024-10-02T10:00:00Z',
        updatedAt: '2024-10-02T10:00:00Z',
        storyPoints: 3,
    },
    {
        id: '3',
        key: 'TEST-103',
        summary: 'Third test issue',
        type: 'Task',
        status: 'Done',
        priority: 'Low',
        createdAt: '2024-10-03T10:00:00Z',
        updatedAt: '2024-10-03T10:00:00Z',
    },
];

describe('JiraIssueWidget', () => {
    describe('Loading state', () => {
        it('should render loading spinner when loading is true', () => {
            render(<JiraIssueWidget issues={[]} loading={true} />);

            expect(screen.getByTestId('jira-widget')).toBeInTheDocument();
            expect(screen.getByText('Loading JIRA issues...')).toBeInTheDocument();
            expect(document.querySelector('.spinner')).toBeInTheDocument();
        });
    });

    describe('Error state', () => {
        it('should render error message when error is provided', () => {
            const errorMessage = 'Failed to load issues';
            render(<JiraIssueWidget issues={[]} error={errorMessage} />);

            expect(screen.getByText(errorMessage)).toBeInTheDocument();
            expect(screen.getByText('⚠️')).toBeInTheDocument();
        });
    });

    describe('Empty state', () => {
        it('should render no issues message when issues array is empty', () => {
            render(<JiraIssueWidget issues={[]} />);

            expect(screen.getByText('No issues found')).toBeInTheDocument();
        });
    });

    describe('Issue rendering', () => {
        it('should render all issues', () => {
            render(<JiraIssueWidget issues={mockIssues} />);

            expect(screen.getByTestId('issue-card-TEST-101')).toBeInTheDocument();
            expect(screen.getByTestId('issue-card-TEST-102')).toBeInTheDocument();
            expect(screen.getByTestId('issue-card-TEST-103')).toBeInTheDocument();
        });

        it('should display issue count correctly', () => {
            render(<JiraIssueWidget issues={mockIssues} />);

            expect(screen.getByText('3 issues')).toBeInTheDocument();
        });

        it('should display singular "issue" for single issue', () => {
            render(<JiraIssueWidget issues={[mockIssues[0]]} />);

            expect(screen.getByText('1 issue')).toBeInTheDocument();
        });

        it('should render issue key, summary, and metadata', () => {
            render(<JiraIssueWidget issues={[mockIssues[0]]} showFilters={false} />);

            expect(screen.getByText('TEST-101')).toBeInTheDocument();
            expect(screen.getByText('First test issue')).toBeInTheDocument();
            expect(screen.getByText('This is a test description')).toBeInTheDocument();
            expect(screen.getByText('To Do')).toBeInTheDocument();
            expect(screen.getByText('5 SP')).toBeInTheDocument();
        });

        it('should render issue labels', () => {
            render(<JiraIssueWidget issues={[mockIssues[0]]} />);

            expect(screen.getByText('frontend')).toBeInTheDocument();
            expect(screen.getByText('critical')).toBeInTheDocument();
        });

        it('should render assignee with avatar', () => {
            render(<JiraIssueWidget issues={[mockIssues[0]]} />);

            const avatar = screen.getByAltText('John Doe');
            expect(avatar).toBeInTheDocument();
            expect(avatar).toHaveAttribute('src', 'https://example.com/avatar.jpg');
        });

        it('should render assignee initials when no avatar', () => {
            render(<JiraIssueWidget issues={[mockIssues[1]]} />);

            expect(screen.getByText('JS')).toBeInTheDocument();
        });
    });

    describe('Filtering', () => {
        it('should show filters when showFilters is true', () => {
            render(<JiraIssueWidget issues={mockIssues} showFilters={true} />);

            expect(screen.getByTestId('search-input')).toBeInTheDocument();
            expect(screen.getByTestId('status-filter')).toBeInTheDocument();
            expect(screen.getByTestId('priority-filter')).toBeInTheDocument();
        });

        it('should hide filters when showFilters is false', () => {
            render(<JiraIssueWidget issues={mockIssues} showFilters={false} />);

            expect(screen.queryByTestId('search-input')).not.toBeInTheDocument();
            expect(screen.queryByTestId('status-filter')).not.toBeInTheDocument();
            expect(screen.queryByTestId('priority-filter')).not.toBeInTheDocument();
        });

        it('should filter issues by search term', async () => {
            const user = userEvent.setup();
            render(<JiraIssueWidget issues={mockIssues} showFilters={true} />);

            const searchInput = screen.getByTestId('search-input');
            await user.type(searchInput, 'TEST-101');

            expect(screen.getByTestId('issue-card-TEST-101')).toBeInTheDocument();
            expect(screen.queryByTestId('issue-card-TEST-102')).not.toBeInTheDocument();
            expect(screen.queryByTestId('issue-card-TEST-103')).not.toBeInTheDocument();
            expect(screen.getByText('1 issue')).toBeInTheDocument();
        });

        it('should filter issues by summary text', async () => {
            const user = userEvent.setup();
            render(<JiraIssueWidget issues={mockIssues} showFilters={true} />);

            const searchInput = screen.getByTestId('search-input');
            await user.type(searchInput, 'Second');

            expect(screen.queryByTestId('issue-card-TEST-101')).not.toBeInTheDocument();
            expect(screen.getByTestId('issue-card-TEST-102')).toBeInTheDocument();
            expect(screen.queryByTestId('issue-card-TEST-103')).not.toBeInTheDocument();
        });

        it('should filter issues by status', async () => {
            const user = userEvent.setup();
            render(<JiraIssueWidget issues={mockIssues} showFilters={true} />);

            const statusFilter = screen.getByTestId('status-filter');
            await user.selectOptions(statusFilter, 'In Progress');

            expect(screen.queryByTestId('issue-card-TEST-101')).not.toBeInTheDocument();
            expect(screen.getByTestId('issue-card-TEST-102')).toBeInTheDocument();
            expect(screen.queryByTestId('issue-card-TEST-103')).not.toBeInTheDocument();
            expect(screen.getByText('1 issue')).toBeInTheDocument();
        });

        it('should filter issues by priority', async () => {
            const user = userEvent.setup();
            render(<JiraIssueWidget issues={mockIssues} showFilters={true} />);

            const priorityFilter = screen.getByTestId('priority-filter');
            await user.selectOptions(priorityFilter, 'High');

            expect(screen.getByTestId('issue-card-TEST-101')).toBeInTheDocument();
            expect(screen.queryByTestId('issue-card-TEST-102')).not.toBeInTheDocument();
            expect(screen.queryByTestId('issue-card-TEST-103')).not.toBeInTheDocument();
        });

        it('should combine multiple filters', async () => {
            const user = userEvent.setup();
            render(<JiraIssueWidget issues={mockIssues} showFilters={true} />);

            const statusFilter = screen.getByTestId('status-filter');
            await user.selectOptions(statusFilter, 'To Do');

            const priorityFilter = screen.getByTestId('priority-filter');
            await user.selectOptions(priorityFilter, 'High');

            expect(screen.getByTestId('issue-card-TEST-101')).toBeInTheDocument();
            expect(screen.queryByTestId('issue-card-TEST-102')).not.toBeInTheDocument();
            expect(screen.queryByTestId('issue-card-TEST-103')).not.toBeInTheDocument();
        });

        it('should show no issues message when filters return no results', async () => {
            const user = userEvent.setup();
            render(<JiraIssueWidget issues={mockIssues} showFilters={true} />);

            const searchInput = screen.getByTestId('search-input');
            await user.type(searchInput, 'nonexistent');

            expect(screen.getByText('No issues found')).toBeInTheDocument();
            expect(screen.getByText('0 issues')).toBeInTheDocument();
        });
    });

    describe('Click handling', () => {
        it('should call onIssueClick when issue is clicked', () => {
            const handleClick = vi.fn();
            render(<JiraIssueWidget issues={[mockIssues[0]]} onIssueClick={handleClick} />);

            const issueCard = screen.getByTestId('issue-card-TEST-101');
            fireEvent.click(issueCard);

            expect(handleClick).toHaveBeenCalledTimes(1);
            expect(handleClick).toHaveBeenCalledWith(mockIssues[0]);
        });

        it('should handle keyboard events (Enter key)', () => {
            const handleClick = vi.fn();
            render(<JiraIssueWidget issues={[mockIssues[0]]} onIssueClick={handleClick} />);

            const issueCard = screen.getByTestId('issue-card-TEST-101');
            fireEvent.keyDown(issueCard, { key: 'Enter', code: 'Enter' });

            expect(handleClick).toHaveBeenCalledTimes(1);
            expect(handleClick).toHaveBeenCalledWith(mockIssues[0]);
        });

        it('should handle keyboard events (Space key)', () => {
            const handleClick = vi.fn();
            render(<JiraIssueWidget issues={[mockIssues[0]]} onIssueClick={handleClick} />);

            const issueCard = screen.getByTestId('issue-card-TEST-101');
            fireEvent.keyDown(issueCard, { key: ' ', code: 'Space' });

            expect(handleClick).toHaveBeenCalledTimes(1);
            expect(handleClick).toHaveBeenCalledWith(mockIssues[0]);
        });

        it('should not call onIssueClick for other keys', () => {
            const handleClick = vi.fn();
            render(<JiraIssueWidget issues={[mockIssues[0]]} onIssueClick={handleClick} />);

            const issueCard = screen.getByTestId('issue-card-TEST-101');
            fireEvent.keyDown(issueCard, { key: 'a', code: 'KeyA' });

            expect(handleClick).not.toHaveBeenCalled();
        });

        it('should not have click handlers when onIssueClick is not provided', () => {
            render(<JiraIssueWidget issues={[mockIssues[0]]} />);

            const issueCard = screen.getByTestId('issue-card-TEST-101');
            expect(issueCard).not.toHaveAttribute('role');
            expect(issueCard).not.toHaveAttribute('tabIndex');
        });
    });

    describe('Custom styling', () => {
        it('should apply custom maxHeight', () => {
            render(<JiraIssueWidget issues={mockIssues} maxHeight="300px" />);

            const content = document.querySelector('.jira-widget-content');
            expect(content).toHaveStyle({ maxHeight: '300px' });
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA labels and roles when interactive', () => {
            render(<JiraIssueWidget issues={[mockIssues[0]]} onIssueClick={() => { }} />);

            const issueCard = screen.getByTestId('issue-card-TEST-101');
            expect(issueCard).toHaveAttribute('role', 'button');
            expect(issueCard).toHaveAttribute('tabIndex', '0');
        });

        it('should have accessible form inputs', () => {
            render(<JiraIssueWidget issues={mockIssues} showFilters={true} />);

            const searchInput = screen.getByTestId('search-input');
            expect(searchInput).toHaveAttribute('placeholder', 'Search by key or summary...');

            const statusFilter = screen.getByTestId('status-filter');
            expect(statusFilter).toBeInTheDocument();

            const priorityFilter = screen.getByTestId('priority-filter');
            expect(priorityFilter).toBeInTheDocument();
        });
    });
});
