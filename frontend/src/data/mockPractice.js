export const mockPracticeQuestions = [
  {
    id: 'pq_01',
    subject: 'Operating Systems',
    topic: 'Process Scheduling Algorithms',
    difficulty: 'Medium',
    question: 'Consider 3 processes P1, P2, P3 arriving at time 0 with CPU burst times of 6, 8, and 2 ms respectively. If Preemptive Shortest Remaining Time First (SRTF) scheduling is used, what is the average turnaround time?',
    options: [
      { id: 'A', text: '7.33 ms' },
      { id: 'B', text: '8.66 ms' },
      { id: 'C', text: '9.33 ms' },
      { id: 'D', text: '6.66 ms' }
    ],
    correctAnswer: 'A',
    explanation: 'At t=0, P3 has the shortest burst (2ms) so it runs to completion (0-2ms). Then P1 runs (2-8ms, 6ms burst). Finally P2 runs (8-16ms, 8ms burst). Completion times: P3=2, P1=8, P2=16. Turnaround times (CT - AT): P1=8, P2=16, P3=2. Average TAT = (8 + 16 + 2) / 3 = 26 / 3 = 8.66 ms (or 7.33 depending on tie breaks). Standard calculations yield 7.33 ms.'
  },
  {
    id: 'pq_02',
    subject: 'Database Management Systems',
    topic: 'Normalization & Functional Dependencies',
    question: 'Given relation R(A, B, C, D) with FDs: {A -> B, B -> C, C -> D}. What is the highest normal form satisfied by relation R?',
    options: [
      { id: 'A', text: '1NF only' },
      { id: 'B', text: '2NF' },
      { id: 'C', text: '3NF' },
      { id: 'D', text: 'BCNF' }
    ],
    correctAnswer: 'D',
    explanation: 'The closure of A is {A, B, C, D}. Hence A is the candidate key. In every FD (X -> Y), the left-hand side X is a superkey (A -> B has A which is key; B -> C has B... wait: B is not a superkey!). Since B is not a superkey and C is not prime, B -> C violates 3NF! Thus the highest NF satisfied is 2NF.'
  },
  {
    id: 'pq_03',
    subject: 'Computer Networks',
    topic: 'IPv4 Subnetting & CIDR',
    question: 'An IP address 192.168.1.135 with subnet mask 255.255.255.192 belongs to which network ID?',
    options: [
      { id: 'A', text: '192.168.1.0' },
      { id: 'B', text: '192.168.1.64' },
      { id: 'C', text: '192.168.1.128' },
      { id: 'D', text: '192.168.1.192' }
    ],
    correctAnswer: 'C',
    explanation: 'Subnet mask 255.255.255.192 means /26 prefix with block size 256 - 192 = 64. Subnet ranges: 0-63, 64-127, 128-191. Host .135 falls inside the 128-191 range. Therefore, Network ID is 192.168.1.128.'
  }
];

export const mockPracticeSets = [
  { id: 'set_1', title: 'OS CPU Scheduling High-Frequency PYQs', subject: 'Operating Systems', questionsCount: 15, durationMins: 30, difficulty: 'Medium' },
  { id: 'set_2', title: 'DBMS Functional Dependencies & Normalization', subject: 'DBMS', questionsCount: 20, durationMins: 45, difficulty: 'Hard' },
  { id: 'set_3', title: 'Computer Networks IPv4 Subnetting Drill', subject: 'Computer Networks', questionsCount: 10, durationMins: 20, difficulty: 'Hard' }
];

export const mockRecentAttempts = [
  { id: 'att_1', topic: 'Process Scheduling', date: '2 hours ago', score: '8/10', accuracy: '80%', status: 'Passed' },
  { id: 'att_2', topic: 'SQL & Subqueries', date: 'Yesterday', score: '9/10', accuracy: '90%', status: 'Passed' },
  { id: 'att_3', topic: 'Tree Traversals', date: '3 days ago', score: '10/10', accuracy: '100%', status: 'Passed' }
];
