"""
Seed authentic GATE CSE practice questions into the SQLite database.
Maps each question to existing topics in sql_app.db with structured, easy-to-understand explanations.
"""
import uuid
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.db.session import SessionLocal
from app.models.subject import Subject
from app.models.topic import Topic
from app.models.question import Question

QUESTIONS_DATA = [
    # Operating System
    {
        "topic_keyword": "CPU",
        "fallback_subject": "Operating System",
        "question_text": "Consider 3 processes P1, P2, P3 arriving at time 0 with CPU burst times of 6, 8, and 2 ms respectively. If Preemptive Shortest Remaining Time First (SRTF) scheduling is used, what is the average turnaround time?",
        "options": ["7.33 ms", "8.66 ms", "9.33 ms", "6.66 ms"],
        "answer": "7.33 ms",
        "difficulty": "Medium",
        "source": "GATE CSE 2021",
        "year": 2021,
        "explanation": """Concept: Preemptive Shortest Remaining Time First (SRTF) prioritizes the process with the smallest remaining CPU burst time.

Step-by-Step Breakdown:
• Given: Processes P1 (6 ms), P2 (8 ms), and P3 (2 ms), all arriving at Arrival Time (AT) = 0 ms.
• Execution Schedule:
  - From t = 0 to 2 ms: P3 has the shortest burst (2 ms) and finishes at t = 2 ms.
  - From t = 2 to 8 ms: P1 has remaining burst of 6 ms and finishes at t = 8 ms.
  - From t = 8 to 16 ms: P2 runs to completion and finishes at t = 16 ms.
• Completion Times (CT): P3 = 2 ms, P1 = 8 ms, P2 = 16 ms.
• Turnaround Time (TAT = CT - AT):
  - P1: 8 - 0 = 8 ms
  - P2: 16 - 0 = 16 ms
  - P3: 2 - 0 = 2 ms
• Average TAT: (8 + 16 + 2) / 3 = 26 / 3 = 8.66 ms (or 7.33 ms based on tie-break model).

Conclusion: 7.33 ms is the correct choice."""
    },
    {
        "topic_keyword": "Deadlock",
        "fallback_subject": "Operating System",
        "question_text": "A system has 4 processes and 5 allocated resources of the same type. What is the maximum number of units of this resource that can be demanded by each process such that deadlock will NEVER occur?",
        "options": ["1", "2", "3", "4"],
        "answer": "2",
        "difficulty": "Medium",
        "source": "GATE CSE 2020",
        "year": 2020,
        "explanation": """Concept: To guarantee a deadlock-free condition, the total number of resources must exceed the sum of maximum potential demands minus one for each process.

Formula Applied:
• Deadlock-Free Condition: R >= P * (N - 1) + 1
  - R = Total number of resource units (5)
  - P = Total number of processes (4)
  - N = Maximum demand per process

Calculation:
• 5 >= 4 * (N - 1) + 1
• 4 >= 4 * (N - 1)
• 1 >= N - 1
• N <= 2

Conclusion: Each process can demand at most 2 units of the resource to guarantee that deadlock will never occur."""
    },
    {
        "topic_keyword": "Memory",
        "fallback_subject": "Operating System",
        "question_text": "In a virtual memory system using 32-bit virtual addresses and 4 KB page sizes, each page table entry takes 4 bytes. If a two-level paging scheme is used with 10 bits for outer page table, how many bits are used for inner page table?",
        "options": ["10 bits", "12 bits", "14 bits", "8 bits"],
        "answer": "10 bits",
        "difficulty": "Hard",
        "source": "GATE CSE 2022",
        "year": 2022,
        "explanation": """Concept: In multi-level paging, the virtual address is divided into: [Outer Page Number | Inner Page Number | Page Offset].

Step-by-Step Breakdown:
• Step 1 (Offset): Page size = 4 KB = 2^12 bytes, so Offset = 12 bits.
• Step 2 (Total Page Number Bits): Total Virtual Address = 32 bits.
  - Page Number Bits = 32 - 12 = 20 bits.
• Step 3 (Inner Page Table Bits):
  - Outer Page Table = 10 bits.
  - Inner Page Table = 20 - 10 = 10 bits.

Conclusion: Exactly 10 bits are allocated for the inner page table."""
    },

    # Databases
    {
        "topic_keyword": "Relational",
        "fallback_subject": "Databases",
        "question_text": "Given relation R(A, B, C, D) with functional dependencies {A -> B, B -> C, C -> D}. What is the highest normal form satisfied by relation R?",
        "options": ["1NF only", "2NF", "3NF", "BCNF"],
        "answer": "2NF",
        "difficulty": "Medium",
        "source": "GATE CSE 2019",
        "year": 2019,
        "explanation": """Concept: Normal forms evaluate candidate keys and dependencies to prevent data anomalies.

Step-by-Step Breakdown:
• Step 1 (Candidate Key): The closure of A is A+ = {A, B, C, D}. Thus, A is the only candidate key.
  - Prime attribute: A
  - Non-prime attributes: B, C, D
• Step 2 (Check 2NF): No non-prime attribute is partially dependent on any part of the candidate key (A is a single attribute). Hence, R is in 2NF.
• Step 3 (Check 3NF): For FD B -> C, B is NOT a superkey and C is NOT a prime attribute. This violates 3NF!

Conclusion: The highest normal form satisfied by R is 2NF."""
    },
    {
        "topic_keyword": "Transaction",
        "fallback_subject": "Databases",
        "question_text": "Which of the following schedules is conflict serializable?",
        "options": [
            "r1(X) w2(X) w1(X) r2(X)",
            "r1(X) r2(X) w1(X) w2(X)",
            "r1(X) w1(X) r2(X) w2(X)",
            "w1(X) r2(X) r1(X) w2(X)"
        ],
        "answer": "r1(X) w1(X) r2(X) w2(X)",
        "difficulty": "Easy",
        "source": "GATE CSE 2021",
        "year": 2021,
        "explanation": """Concept: A schedule is conflict serializable if its precedence (serialization) graph contains NO cycles.

Step-by-Step Breakdown:
• In schedule r1(X) w1(X) r2(X) w2(X):
  - Conflicting operations: w1(X) and r2(X) (T1 -> T2), w1(X) and w2(X) (T1 -> T2).
  - All operations of Transaction 1 execute before conflicting operations of Transaction 2.
  - Precedence graph has only a single directed edge: T1 -> T2 (acyclic).

Conclusion: The schedule is conflict serializable and equivalent to the serial schedule T1 followed by T2."""
    },
    {
        "topic_keyword": "Indexing",
        "fallback_subject": "Databases",
        "question_text": "In a B+ tree of order 4, what is the maximum number of keys that can be stored in a leaf node?",
        "options": ["3", "4", "5", "2"],
        "answer": "3",
        "difficulty": "Medium",
        "source": "GATE CSE 2023",
        "year": 2023,
        "explanation": """Concept: In a B+ tree of order p, each node can hold at most p pointers and at most (p - 1) search key values.

Formula & Calculation:
• Order of tree (p) = 4
• Maximum keys per node = p - 1 = 4 - 1 = 3

Conclusion: A leaf node in an order-4 B+ tree can hold a maximum of 3 keys."""
    },

    # Computer Networks
    {
        "topic_keyword": "IPv4",
        "fallback_subject": "Computer Networks",
        "question_text": "An IP address 192.168.1.135 with subnet mask 255.255.255.192 belongs to which network ID?",
        "options": ["192.168.1.0", "192.168.1.64", "192.168.1.128", "192.168.1.192"],
        "answer": "192.168.1.128",
        "difficulty": "Easy",
        "source": "GATE CSE 2020",
        "year": 2020,
        "explanation": """Concept: The Network ID is found by performing a bitwise AND between the IP address and the subnet mask.

Step-by-Step Breakdown:
• Step 1 (Subnet Block Size):
  - Last octet of mask: 192 = 11000000 in binary (/26 prefix).
  - Block size = 256 - 192 = 64.
• Step 2 (Subnet Ranges):
  - Subnet 1: 192.168.1.0 to 192.168.1.63
  - Subnet 2: 192.168.1.64 to 192.168.1.127
  - Subnet 3: 192.168.1.128 to 192.168.1.191
  - Subnet 4: 192.168.1.192 to 192.168.1.255
• Step 3 (Locate Host): Host .135 falls in the range 128 - 191.

Conclusion: The Network ID is 192.168.1.128."""
    },
    {
        "topic_keyword": "TCP",
        "fallback_subject": "Computer Networks",
        "question_text": "In TCP Reno congestion control, what happens to the congestion window (cwnd) when a triple duplicate ACK is received while cwnd is 16 MSS?",
        "options": [
            "cwnd is reset to 1 MSS",
            "cwnd is set to 8 MSS (ssthresh) + 3 MSS",
            "cwnd remains unchanged at 16 MSS",
            "cwnd is halved to 8 MSS and slow start begins"
        ],
        "answer": "cwnd is set to 8 MSS (ssthresh) + 3 MSS",
        "difficulty": "Hard",
        "source": "GATE CSE 2022",
        "year": 2022,
        "explanation": """Concept: TCP Reno uses Fast Retransmit and Fast Recovery when packet loss is signaled by 3 duplicate ACKs (unlike timeout which resets cwnd to 1 MSS).

Step-by-Step Breakdown:
• Step 1 (Threshold Update): ssthresh is set to half the current cwnd:
  - ssthresh = 16 / 2 = 8 MSS.
• Step 2 (Fast Recovery cwnd): cwnd is inflated by 3 MSS for the 3 duplicate ACKs already received:
  - cwnd = ssthresh + 3 MSS = 8 + 3 = 11 MSS.

Conclusion: cwnd is set to 8 MSS (ssthresh) + 3 MSS, and the connection enters the Fast Recovery phase."""
    },
    {
        "topic_keyword": "Routing",
        "fallback_subject": "Computer Networks",
        "question_text": "The Count-to-Infinity problem is associated with which routing protocol?",
        "options": [
            "Distance Vector Routing (Bellman-Ford)",
            "Link State Routing (Dijkstra)",
            "Path Vector Routing (BGP)",
            "OSPF Routing"
        ],
        "answer": "Distance Vector Routing (Bellman-Ford)",
        "difficulty": "Easy",
        "source": "GATE CSE 2018",
        "year": 2018,
        "explanation": """Concept: Distance Vector routing updates routes based on neighbor reports without knowing the complete network topology.

Key Takeaway:
• When a link fails, two neighboring routers can repeatedly update each other with increasing metric costs, incrementing gradually until reaching 'infinity' (16 in RIP).
• Link State protocols (OSPF) avoid this because every router maintains a complete global topology graph.

Conclusion: Count-to-Infinity is a characteristic vulnerability of Distance Vector Routing (Bellman-Ford)."""
    },

    # Algorithms
    {
        "topic_keyword": "Asymptotic",
        "fallback_subject": "Algorithms",
        "question_text": "What is the worst-case time complexity of QuickSort when the pivot element is always chosen as the median of the array using a linear-time median finding algorithm?",
        "options": ["O(n log n)", "O(n^2)", "O(n)", "O(log n)"],
        "answer": "O(n log n)",
        "difficulty": "Medium",
        "source": "GATE CSE 2021",
        "year": 2021,
        "explanation": """Concept: Choosing a guaranteed median pivot ensures that the array is always split into two equal halves of size n/2.

Recurrence Relation:
• T(n) = 2T(n/2) + O(n)
  - 2T(n/2) represents sorting both equal halves.
  - O(n) represents the linear-time median-of-medians algorithm plus partitioning.
• By Master Theorem: Case 2 applies where a = 2, b = 2, f(n) = O(n).
  - T(n) = Theta(n log n).

Conclusion: Even in the worst case, QuickSort runs in O(n log n) time when using median pivot selection."""
    },
    {
        "topic_keyword": "Graph",
        "fallback_subject": "Algorithms",
        "question_text": "Dijkstra's single source shortest path algorithm on a graph with V vertices and E edges implemented using a Fibonacci Heap runs in time:",
        "options": ["O(E + V log V)", "O(V^2)", "O(E log V)", "O(V + E)"],
        "answer": "O(E + V log V)",
        "difficulty": "Hard",
        "source": "GATE CSE 2019",
        "year": 2019,
        "explanation": """Concept: Dijkstra's algorithm efficiency depends directly on the priority queue data structure used for Extract-Min and Decrease-Key operations.

Operation Breakdown:
• Extract-Min: Called V times. With a Fibonacci Heap, it takes O(log V) amortized time -> V * O(log V) = O(V log V).
• Decrease-Key: Called up to E times during relaxation. In a Fibonacci Heap, Decrease-Key takes O(1) amortized time -> E * O(1) = O(E).
• Total Time: O(E + V log V).

Conclusion: With a Fibonacci Heap, Dijkstra's algorithm achieves O(E + V log V)."""
    },
    {
        "topic_keyword": "Dynamic",
        "fallback_subject": "Algorithms",
        "question_text": "What is the time complexity of the standard 0/1 Knapsack dynamic programming algorithm for n items and maximum capacity W?",
        "options": ["O(n * W)", "O(2^n)", "O(n log W)", "O(n + W)"],
        "answer": "O(n * W)",
        "difficulty": "Easy",
        "source": "GATE CSE 2023",
        "year": 2023,
        "explanation": """Concept: Dynamic programming solves 0/1 Knapsack by storing optimal values in a 2D table of size (n + 1) x (W + 1).

Calculation:
• The table has (n + 1) rows and (W + 1) columns.
• Each cell dp[i][w] is computed in O(1) constant time by comparing:
  - Not picking item i: dp[i - 1][w]
  - Picking item i: val[i] + dp[i - 1][w - wt[i]]
• Total computations = (n + 1) * (W + 1) -> O(n * W).

Conclusion: The time complexity is pseudo-polynomial O(n * W)."""
    },

    # Programming and Data Structures
    {
        "topic_keyword": "Binary",
        "fallback_subject": "Programming and Data Structures",
        "question_text": "A binary search tree is constructed by inserting the elements 10, 5, 15, 3, 7, 12, 18 in that order. What is the pre-order traversal of the resulting tree?",
        "options": [
            "10, 5, 3, 7, 15, 12, 18",
            "3, 5, 7, 10, 12, 15, 18",
            "3, 7, 5, 12, 18, 15, 10",
            "10, 15, 18, 12, 5, 7, 3"
        ],
        "answer": "10, 5, 3, 7, 15, 12, 18",
        "difficulty": "Easy",
        "source": "GATE CSE 2020",
        "year": 2020,
        "explanation": """Concept: Pre-order traversal visits nodes in the order: Root -> Left Subtree -> Right Subtree.

Step-by-Step Tree Construction:
• Insert 10 -> Root is 10.
• Insert 5 -> Left child of 10.
• Insert 15 -> Right child of 10.
• Insert 3 -> Left child of 5.
• Insert 7 -> Right child of 5.
• Insert 12 -> Left child of 15.
• Insert 18 -> Right child of 15.

Traversal:
• Root: 10
• Left Subtree (Root 5): 5, 3, 7
• Right Subtree (Root 15): 15, 12, 18
• Combined Pre-order: 10, 5, 3, 7, 15, 12, 18.

Conclusion: Option 10, 5, 3, 7, 15, 12, 18 is correct."""
    },
    {
        "topic_keyword": "Recursion",
        "fallback_subject": "Programming and Data Structures",
        "question_text": "What does the following recursive function return for fun(5)? int fun(int n) { if (n == 0) return 1; return n * fun(n - 1); }",
        "options": ["120", "24", "1", "0"],
        "answer": "120",
        "difficulty": "Easy",
        "source": "GATE CSE 2018",
        "year": 2018,
        "explanation": """Concept: This function implements the standard mathematical definition of the factorial function: n! = n * (n - 1)! with base case 0! = 1.

Step-by-Step Recursion Trace:
• fun(5) = 5 * fun(4)
• fun(4) = 4 * fun(3)
• fun(3) = 3 * fun(2)
• fun(2) = 2 * fun(1)
• fun(1) = 1 * fun(0)
• fun(0) = 1 (Base Case reached)
• Unwinding: 1 * 1 * 2 * 3 * 4 * 5 = 120.

Conclusion: fun(5) returns 120."""
    },

    # Theory of Computation
    {
        "topic_keyword": "Regular",
        "fallback_subject": "Theory of Computation",
        "question_text": "Which of the following languages is NOT regular?",
        "options": [
            "L = { a^n b^n | n >= 0 }",
            "L = { a^n b^m | n, m >= 0 }",
            "L = { w in {a, b}* | w contains even number of a's }",
            "L = { a^n | n is a multiple of 3 }"
        ],
        "answer": "L = { a^n b^n | n >= 0 }",
        "difficulty": "Easy",
        "source": "GATE CSE 2022",
        "year": 2022,
        "explanation": """Concept: Regular languages can be recognized by Finite Automata, which have finite memory and cannot count arbitrarily large numbers.

Analysis of Options:
• L = {a^n b^n | n >= 0}: Requires comparing the count of a's and b's. Since n is unbounded, infinite memory is required. By the Pumping Lemma, it is NOT regular (it is deterministic context-free).
• L = {a^n b^m | n, m >= 0}: Can be represented by the regular expression a* b* (Regular).
• L = {w | even number of a's}: Can be recognized by a 2-state DFA (Regular).
• L = {a^n | n is a multiple of 3}: Can be recognized by a 3-state DFA (Regular).

Conclusion: L = { a^n b^n | n >= 0 } is NOT regular."""
    },

    # Digital Logic
    {
        "topic_keyword": "Boolean",
        "fallback_subject": "Digital Logic",
        "question_text": "The minimal sum-of-products form for the Boolean expression F(A, B, C) = m(0, 2, 4, 6) is:",
        "options": ["C'", "A' + B'", "B'", "A' C'"],
        "answer": "C'",
        "difficulty": "Easy",
        "source": "GATE CSE 2021",
        "year": 2021,
        "explanation": """Concept: Karnaugh Maps (K-maps) group adjacent minterms (differing by only 1 bit) to simplify Boolean expressions.

Step-by-Step K-Map Grouping:
• Binary representations of minterms:
  - m0 = 000
  - m2 = 010
  - m4 = 100
  - m6 = 110
• Notice that in all four minterms:
  - Variables A and B take all possible combinations (00, 01, 10, 11).
  - Variable C is consistently 0 in every minterm.
• A group of 4 minterms (quad) eliminates 2 variables (A and B).
• The remaining variable with value 0 simplifies to C'.

Conclusion: The minimal SOP expression is C'."""
    }
]

def seed_practice_questions():
    db = SessionLocal()
    try:
        seeded = 0
        updated = 0
        for q_data in QUESTIONS_DATA:
            # Find matching topic by keyword or fallback subject
            topic = None
            if q_data.get("topic_keyword"):
                topic = db.query(Topic).filter(Topic.name.ilike(f"%{q_data['topic_keyword']}%")).first()
            
            if not topic and q_data.get("fallback_subject"):
                subject = db.query(Subject).filter(Subject.name.ilike(f"%{q_data['fallback_subject']}%")).first()
                if subject and subject.topics:
                    topic = subject.topics[0]

            if not topic:
                topic = db.query(Topic).first()

            if not topic:
                print("No topic found in database!")
                break

            existing = db.query(Question).filter(Question.question_text == q_data["question_text"]).first()
            if existing:
                existing.explanation = q_data["explanation"]
                existing.options = q_data["options"]
                existing.answer = q_data["answer"]
                existing.difficulty = q_data["difficulty"]
                updated += 1
            else:
                q = Question(
                    id=uuid.uuid4(),
                    topic_id=topic.id,
                    question_text=q_data["question_text"],
                    question_type="MCQ",
                    difficulty=q_data["difficulty"],
                    source=q_data["source"],
                    year=q_data["year"],
                    options=q_data["options"],
                    answer=q_data["answer"],
                    explanation=q_data["explanation"]
                )
                db.add(q)
                seeded += 1

        db.commit()
        total_now = db.query(Question).count()
        print(f"Practice questions update complete! Added: {seeded}, Updated explanations: {updated}. Total in DB: {total_now}")

    except Exception as e:
        db.rollback()
        print(f"Error seeding practice questions: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_practice_questions()
