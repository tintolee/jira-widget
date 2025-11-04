import { useState } from 'react'
import './App.css'
import JiraIssueWidget from './components/JiraIssueWidget/JiraIssueWidget'
import JiraIntegration from './components/JiraIntegration'
import type { JiraIssue } from './types/jira'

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
]

function App() {
  const [useRealJira, setUseRealJira] = useState(false)

  const handleIssueClick = (issue: JiraIssue) => {
    console.log('Issue clicked:', issue)
    alert(`Viewing issue: ${issue.key}\n${issue.summary}`)
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>JIRA Issues Dashboard</h1>
        <div style={{ marginTop: '20px', display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setUseRealJira(false)}
            style={{
              padding: '10px 20px',
              borderRadius: '6px',
              border: useRealJira ? '2px solid #DFE1E6' : '2px solid #0052CC',
              background: useRealJira ? 'white' : '#0052CC',
              color: useRealJira ? '#172B4D' : 'white',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            📊 Demo Mode (Sample Data)
          </button>
          <button
            onClick={() => setUseRealJira(true)}
            style={{
              padding: '10px 20px',
              borderRadius: '6px',
              border: useRealJira ? '2px solid #0052CC' : '2px solid #DFE1E6',
              background: useRealJira ? '#0052CC' : 'white',
              color: useRealJira ? 'white' : '#172B4D',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            🔗 Connect to Real JIRA
          </button>
        </div>
      </div>

      {useRealJira ? (
        <JiraIntegration />
      ) : (
        <JiraIssueWidget
          issues={sampleIssues}
          onIssueClick={handleIssueClick}
          showFilters={true}
          maxHeight="700px"
        />
      )}
    </div>
  )
}

export default App
