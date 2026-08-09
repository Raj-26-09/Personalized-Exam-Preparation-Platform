export const mockStudyTasks = [
  {
    id: 'task_1',
    timeSlot: '09:00 AM - 10:30 AM',
    title: 'DBMS: Normalization & 3NF/BCNF numericals',
    subject: 'DBMS',
    durationMinutes: 90,
    priority: 'HIGH',
    completed: true,
    tab: 'today',
    dateStr: 'Today'
  },
  {
    id: 'task_2',
    timeSlot: '11:00 AM - 12:30 PM',
    title: 'OS: Process Scheduling Gantt Chart Problems',
    subject: 'Operating Systems',
    durationMinutes: 90,
    priority: 'HIGH',
    completed: false,
    tab: 'today',
    dateStr: 'Today'
  },
  {
    id: 'task_3',
    timeSlot: '05:00 PM - 06:30 PM',
    title: 'Data Structures: Tree Traversals & BST Insertions',
    subject: 'Programming & DS',
    durationMinutes: 90,
    priority: 'MEDIUM',
    completed: false,
    tab: 'today',
    dateStr: 'Today'
  },
  {
    id: 'task_4',
    timeSlot: '10:00 AM - 12:00 PM',
    title: 'CN: IPv4 Subnetting & CIDR Host Range Exercises',
    subject: 'Computer Networks',
    durationMinutes: 120,
    priority: 'HIGH',
    completed: false,
    tab: 'this_week',
    dateStr: 'Tomorrow'
  },
  {
    id: 'task_5',
    timeSlot: '03:00 PM - 04:30 PM',
    title: 'Algorithms: Dijkstra Shortest Path Proofs',
    subject: 'Algorithms',
    durationMinutes: 90,
    priority: 'MEDIUM',
    completed: false,
    tab: 'this_week',
    dateStr: 'Wednesday'
  },
  {
    id: 'task_6',
    timeSlot: '06:00 PM - 07:30 PM',
    title: 'Digital Logic: Minimization using K-Maps',
    subject: 'Digital Logic',
    durationMinutes: 90,
    priority: 'LOW',
    completed: false,
    tab: 'upcoming',
    dateStr: 'Friday'
  }
];

export const mockCalendarEvents = [
  { id: 'cal_1', title: 'OS Process Scheduling', time: '09:00 AM', day: 8, subject: 'Operating Systems', color: 'blue' },
  { id: 'cal_2', title: 'DBMS Concurrency Test', time: '11:30 AM', day: 9, subject: 'DBMS', color: 'green' },
  { id: 'cal_3', title: 'CN Subnetting PYQ', time: '02:00 PM', day: 11, subject: 'Computer Networks', color: 'amber' },
  { id: 'cal_4', title: 'Full Length Mock 1', time: '10:00 AM', day: 15, subject: 'GATE Full Test', color: 'purple' },
  { id: 'cal_5', title: 'Algorithms DP Revision', time: '04:00 PM', day: 18, subject: 'Algorithms', color: 'blue' }
];
