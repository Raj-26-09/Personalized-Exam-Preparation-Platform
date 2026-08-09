export const mockRoadmapPhases = [
  {
    phaseId: 'phase_1',
    title: 'Phase 1: Mathematical & Logical Foundations',
    status: 'Completed',
    badge: '100% Complete',
    topics: [
      { id: 'rm_math_1', title: 'Discrete Math & Logic', subject: 'Mathematics', difficulty: 'Medium', status: 'Completed', estHours: 12 },
      { id: 'rm_math_2', title: 'Linear Algebra & Matrices', subject: 'Mathematics', difficulty: 'Easy', status: 'Completed', estHours: 10 },
      { id: 'rm_dl_1', title: 'Combinational & Sequential Circuits', subject: 'Digital Logic', difficulty: 'Easy', status: 'Completed', estHours: 14 }
    ]
  },
  {
    phaseId: 'phase_2',
    title: 'Phase 2: Programming & Data Structures',
    status: 'Completed',
    badge: '100% Complete',
    topics: [
      { id: 'rm_pds_1', title: 'C Syntax & Pointers', subject: 'Programming', difficulty: 'Medium', status: 'Completed', estHours: 8 },
      { id: 'rm_pds_2', title: 'Arrays, Stacks & Queues', subject: 'Data Structures', difficulty: 'Easy', status: 'Completed', estHours: 10 },
      { id: 'rm_pds_3', title: 'Trees & Binary Search Trees', subject: 'Data Structures', difficulty: 'Medium', status: 'Completed', estHours: 15 }
    ]
  },
  {
    phaseId: 'phase_3',
    title: 'Phase 3: Core Systems Engineering (Current Phase)',
    status: 'In Progress',
    badge: '60% Complete',
    topics: [
      { id: 'top_os_01', title: 'Process Management & Threads', subject: 'Operating Systems', difficulty: 'Medium', status: 'Completed', estHours: 6 },
      { id: 'top_os_02', title: 'Process Scheduling Algorithms', subject: 'Operating Systems', difficulty: 'Medium', status: 'Recommended', estHours: 8 },
      { id: 'top_os_03', title: 'Process Synchronization & Semaphores', subject: 'Operating Systems', difficulty: 'Hard', status: 'In Progress', estHours: 10 },
      { id: 'top_dbms_03', title: 'Normalization & Functional Dependencies', subject: 'DBMS', difficulty: 'Hard', status: 'Completed', estHours: 12 },
      { id: 'top_dbms_04', title: 'Transactions & Concurrency', subject: 'DBMS', difficulty: 'Hard', status: 'In Progress', estHours: 10 }
    ]
  },
  {
    phaseId: 'phase_4',
    title: 'Phase 4: Theoretical CS & Compilers',
    status: 'Upcoming',
    badge: '20% Complete',
    topics: [
      { id: 'rm_toc_1', title: 'Finite Automata & Regular Expressions', subject: 'Theory of Computation', difficulty: 'Hard', status: 'Upcoming', estHours: 14 },
      { id: 'rm_cd_1', title: 'Parsing & Syntax Trees', subject: 'Compiler Design', difficulty: 'Medium', status: 'Upcoming', estHours: 10 }
    ]
  },
  {
    phaseId: 'phase_5',
    title: 'Phase 5: Computer Networks & Architecture',
    status: 'Upcoming',
    badge: '10% Complete',
    topics: [
      { id: 'top_cn_01', title: 'IPv4 Subnetting & CIDR Notation', subject: 'Computer Networks', difficulty: 'Hard', status: 'Recommended', estHours: 12 },
      { id: 'rm_cn_2', title: 'TCP Flow Control & Congestion', subject: 'Computer Networks', difficulty: 'Hard', status: 'Locked', estHours: 14 },
      { id: 'rm_coa_1', title: 'Cache Memory & Pipelining Hazards', subject: 'COA', difficulty: 'Hard', status: 'Locked', estHours: 16 }
    ]
  }
];
