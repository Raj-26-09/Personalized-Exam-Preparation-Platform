export const mockAssessmentQuestions = [
  {
    id: 'q1',
    subject: 'Operating Systems',
    topic: 'Process Scheduling Algorithms',
    question: 'How comfortable are you calculating Round Robin and Shortest Remaining Time First (SRTF) average turnaround times?',
    options: [
      { label: "I haven't studied this topic yet", score: 1 },
      { label: "I know the basic definitions but struggle with calculations", score: 2 },
      { label: "I can solve standard single-processor Gantt chart problems", score: 3 },
      { label: "I am comfortable with preemption and tie-breaking cases", score: 4 },
      { label: "I can solve complex multi-core or priority aging problems fast", score: 5 }
    ]
  },
  {
    id: 'q2',
    subject: 'Operating Systems',
    topic: 'Virtual Memory & Paging',
    question: 'How confident are you with Multi-level Paging, TLB hit ratios, and Effective Memory Access Time (EMAT)?',
    options: [
      { label: "I don't know page table translation mechanisms", score: 1 },
      { label: "I know basic single-level paging", score: 2 },
      { label: "I can calculate EMAT with single TLB lookup", score: 3 },
      { label: "I can compute 2-level and 3-level page table sizes accurately", score: 4 },
      { label: "I can handle inverted page tables and thrashing easily", score: 5 }
    ]
  },
  {
    id: 'q3',
    subject: 'Database Management Systems',
    topic: 'Normalization & Functional Dependencies',
    question: 'What is your current mastery level in finding Candidate Keys and determining 3NF vs BCNF violations?',
    options: [
      { label: "I struggle to find attribute closures", score: 1 },
      { label: "I can compute closures but make mistakes in key identification", score: 2 },
      { label: "I can identify candidate keys and 3NF conditions", score: 3 },
      { label: "I can test BCNF decomposition for lossless join & preservation", score: 4 },
      { label: "I master 4NF, BCNF, and dependency preservation proofs", score: 5 }
    ]
  },
  {
    id: 'q4',
    subject: 'Computer Networks',
    topic: 'IP Subnetting & Routing',
    question: 'How comfortable are you with CIDR notation (/27, /22) and variable length subnet masking (VLSM)?',
    options: [
      { label: "I don't know binary IP address splitting", score: 1 },
      { label: "I understand classful addressing (Class A/B/C)", score: 2 },
      { label: "I can calculate network ID and broadcast address for CIDR", score: 3 },
      { label: "I can subnet networks for host requirements efficiently", score: 4 },
      { label: "I can handle hierarchical route aggregation & longest prefix match", score: 5 }
    ]
  },
  {
    id: 'q5',
    subject: 'Algorithms',
    topic: 'Graph Algorithms & Shortest Path',
    question: 'How well do you know Dijkstra, Bellman-Ford, and Topological Sorting on Directed Acyclic Graphs?',
    options: [
      { label: "I don't know graph algorithms", score: 1 },
      { label: "I know BFS and DFS traversals", score: 2 },
      { label: "I can execute Dijkstra step-by-step on given weighted graphs", score: 3 },
      { label: "I understand negative edge weight limitations and Bellman-Ford", score: 4 },
      { label: "I can solve DAG dynamic programming and shortest path problems", score: 5 }
    ]
  }
];

export function calculateCategory(scoreSum, totalQuestions) {
  const average = scoreSum / totalQuestions;
  if (average < 2.2) return { category: 'BEGINNER', label: 'Beginner Prep Path', description: 'Requires fundamental concept building in core subjects before advanced problem solving.' };
  if (average < 3.8) return { category: 'INTERMEDIATE', label: 'Intermediate Prep Path', description: 'Strong foundational grasp; needs targeted practice on high-weightage weak subjects.' };
  return { category: 'ADVANCED', label: 'Advanced Revision Path', description: 'High proficiency; ready for full-length mock tests, GATE PYQs, and tricky numericals.' };
}
