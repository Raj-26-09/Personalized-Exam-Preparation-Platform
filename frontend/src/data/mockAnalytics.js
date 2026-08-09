export const mockAnalyticsData = {
  studyConsistencyScore: 92,
  averageAccuracy: 78,
  totalPracticeAttempted: 186,
  correctAttempts: 145,
  difficultyDistribution: [
    { label: 'Easy', count: 70, accuracy: 88, color: '#10B981' },
    { label: 'Medium', count: 80, accuracy: 76, color: '#3B82F6' },
    { label: 'Hard', count: 36, accuracy: 64, color: '#F59E0B' }
  ],
  monthlyTrend: [
    { month: 'Week 1', progress: 42, hours: 22 },
    { month: 'Week 2', progress: 50, hours: 28 },
    { month: 'Week 3', progress: 58, hours: 34 },
    { month: 'Week 4', progress: 68, hours: 42 }
  ],
  aiInsights: [
    {
      id: 'ins_1',
      type: 'STRENGTH',
      title: 'High Consistency on Weekends',
      description: 'Your peak study throughput occurs on Saturday with an average of 6.0 hours logged and 91% accuracy.',
      iconName: 'Award'
    },
    {
      id: 'ins_2',
      type: 'FOCUS',
      title: 'Attention Needed: Computer Networks',
      description: 'Subnetting accuracy is currently 45%. Spending 90 minutes on CIDR mask calculations will boost score predictions by +4 marks.',
      iconName: 'AlertTriangle'
    },
    {
      id: 'ins_3',
      type: 'MILESTONE',
      title: '7-Day Study Streak Active!',
      description: 'You have logged at least 3 study hours every day for a full week. Keep this momentum to stay ahead of target schedule.',
      iconName: 'Zap'
    }
  ]
};
