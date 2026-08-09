export const mockTopics = [
  // OS Topics
  {
    id: 'top_os_01',
    subjectId: 'sub_os',
    subjectName: 'Operating Systems',
    title: 'Process Management & Threads',
    difficulty: 'Medium',
    weightage: 'High',
    estimatedMinutes: 90,
    status: 'Completed',
    prerequisites: [],
    concepts: ['PCB structure', 'Process states', 'Kernel vs User Threads', 'Context Switching'],
    whyItMatters: 'Foundational concept required for understanding CPU Scheduling and Concurrency.'
  },
  {
    id: 'top_os_02',
    subjectId: 'sub_os',
    subjectName: 'Operating Systems',
    title: 'Process Scheduling Algorithms',
    difficulty: 'Medium',
    weightage: 'High',
    estimatedMinutes: 90,
    status: 'Recommended',
    prerequisites: ['Process Management & Threads'],
    concepts: ['FCFS', 'SJF / SRTF', 'Round Robin', 'Priority Scheduling', 'Gantt Chart calculations'],
    whyItMatters: 'Very high frequency in GATE CSE questions, testing average waiting & turnaround time.'
  },
  {
    id: 'top_os_03',
    subjectId: 'sub_os',
    subjectName: 'Operating Systems',
    title: 'Process Synchronization & Semaphores',
    difficulty: 'Hard',
    weightage: 'High',
    estimatedMinutes: 120,
    status: 'In Progress',
    prerequisites: ['Process Scheduling Algorithms'],
    concepts: ['Critical Section Problem', 'Peterson Solution', 'Mutex vs Counting Semaphores', 'Classic Problems'],
    whyItMatters: 'Crucial for multi-threaded systems engineering and tricky numerical problem solving.'
  },
  {
    id: 'top_os_04',
    subjectId: 'sub_os',
    subjectName: 'Operating Systems',
    title: 'Deadlock Handling & Banker Algorithm',
    difficulty: 'Hard',
    weightage: 'Medium',
    estimatedMinutes: 100,
    status: 'Upcoming',
    prerequisites: ['Process Synchronization & Semaphores'],
    concepts: ['Coffman Conditions', 'Resource Allocation Graph', 'Banker Algorithm for Safety', 'Detection & Recovery'],
    whyItMatters: 'Guaranteed 2-mark GATE questions on resource matrix allocation safety checks.'
  },
  {
    id: 'top_os_05',
    subjectId: 'sub_os',
    subjectName: 'Operating Systems',
    title: 'Virtual Memory & Page Replacement',
    difficulty: 'Hard',
    weightage: 'High',
    estimatedMinutes: 110,
    status: 'Upcoming',
    prerequisites: ['Process Management & Threads'],
    concepts: ['Paging & Segmentation', 'TLB Hit Ratio', 'FIFO, LRU, Optimal Page Replacement', 'Thrashing'],
    whyItMatters: 'Direct computational questions testing memory translation and page fault counts.'
  },

  // DBMS Topics
  {
    id: 'top_dbms_01',
    subjectId: 'sub_dbms',
    subjectName: 'Database Management Systems',
    title: 'Relational Algebra & Tuple Calculus',
    difficulty: 'Medium',
    weightage: 'High',
    estimatedMinutes: 80,
    status: 'Completed',
    prerequisites: [],
    concepts: ['Selection, Projection, Join Operations', 'Tuple Relational Calculus', 'Equivalence of Expressions'],
    whyItMatters: 'Underpins procedural query processing and core database theory.'
  },
  {
    id: 'top_dbms_02',
    subjectId: 'sub_dbms',
    subjectName: 'Database Management Systems',
    title: 'SQL & Subqueries',
    difficulty: 'Easy',
    weightage: 'High',
    estimatedMinutes: 70,
    status: 'Completed',
    prerequisites: ['Relational Algebra & Tuple Calculus'],
    concepts: ['GROUP BY & HAVING', 'Nested Subqueries', 'Outer Joins', 'Correlated Queries'],
    whyItMatters: 'Practical query construction tested frequently in GATE CSE.'
  },
  {
    id: 'top_dbms_03',
    subjectId: 'sub_dbms',
    subjectName: 'Database Management Systems',
    title: 'Functional Dependencies & Normalization',
    difficulty: 'Hard',
    weightage: 'High',
    estimatedMinutes: 120,
    status: 'Completed',
    prerequisites: ['Relational Algebra & Tuple Calculus'],
    concepts: ['Candidate Key Closure', '1NF, 2NF, 3NF, BCNF', 'Lossless Join & Dependency Preservation'],
    whyItMatters: 'One of the most heavily tested topics with 100% appearance probability in GATE.'
  },
  {
    id: 'top_dbms_04',
    subjectId: 'sub_dbms',
    subjectName: 'Database Management Systems',
    title: 'Transactions & Concurrency Control',
    difficulty: 'Hard',
    weightage: 'High',
    estimatedMinutes: 110,
    status: 'In Progress',
    prerequisites: ['Functional Dependencies & Normalization'],
    concepts: ['ACID Properties', 'Serializability', 'Two-Phase Locking (2PL)', 'Timestamp Ordering'],
    whyItMatters: 'Essential for distributed databases and transactional safety understanding.'
  },

  // Data Structures & Algo
  {
    id: 'top_pds_01',
    subjectId: 'sub_prog',
    subjectName: 'Programming & Data Structures',
    title: 'Binary Trees & Binary Search Trees',
    difficulty: 'Medium',
    weightage: 'High',
    estimatedMinutes: 90,
    status: 'Completed',
    prerequisites: [],
    concepts: ['Inorder, Preorder, Postorder Traversals', 'BST Insert/Delete', 'AVL Balance Factor'],
    whyItMatters: 'Primary tree data structure examined in GATE coding algorithms.'
  },
  {
    id: 'top_algo_01',
    subjectId: 'sub_algo',
    subjectName: 'Algorithms',
    title: 'Graph Traversals (BFS & DFS) and Shortest Paths',
    difficulty: 'Hard',
    weightage: 'High',
    estimatedMinutes: 120,
    status: 'In Progress',
    prerequisites: ['Binary Trees & Binary Search Trees'],
    concepts: ['Breadth First Search', 'Depth First Search', 'Dijkstra Algorithm', 'Bellman-Ford & Floyd-Warshall'],
    whyItMatters: 'High scoring algorithm domain for graph theory questions.'
  },

  // Networks Topics
  {
    id: 'top_cn_01',
    subjectId: 'sub_cn',
    subjectName: 'Computer Networks',
    title: 'IPv4 / IPv6 Subnetting & CIDR',
    difficulty: 'Hard',
    weightage: 'High',
    estimatedMinutes: 100,
    status: 'Recommended',
    prerequisites: [],
    concepts: ['CIDR Notation', 'Subnet Masking', 'Network & Broadcast Addresses', 'Supernetting'],
    whyItMatters: 'Requires precise numerical calculation and bitwise binary operations.'
  }
];
