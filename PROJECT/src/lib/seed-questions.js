// 60+ Comprehensive Computer Science Questions across 6 Core Domains
const SEED_QUESTIONS = [
  // ==========================================
  // 1. DATA STRUCTURES & ALGORITHMS (11 Questions)
  // ==========================================
  {
    id: "dsa-1",
    topic: "Data Structures & Algorithms",
    type: "mcq",
    title: "QuickSort vs MergeSort In-Place Efficiency",
    prompt: "Why is QuickSort typically preferred over MergeSort for sorting arrays in internal memory?",
    options: [
      "QuickSort has better cache locality and requires O(1) auxiliary space",
      "QuickSort has a guaranteed O(N log N) worst-case time complexity",
      "MergeSort is non-deterministic and requires recursion limits",
      "QuickSort does not require comparison operations"
    ],
    correct_answer: "QuickSort has better cache locality and requires O(1) auxiliary space",
    misconception_key: "Students often focus only on theoretical worst-case time complexity, forgetting that MergeSort allocates an auxiliary array of size O(N), leading to cache misses and memory overhead.",
    core_concept: "In-place partition in QuickSort operates with O(1) extra space and exhibits superior CPU cache line utilization compared to MergeSort's extra array buffer allocation."
  },
  {
    id: "dsa-2",
    topic: "Data Structures & Algorithms",
    type: "mcq",
    title: "Binary Search Tree Worst-Case",
    prompt: "What is the worst-case search time complexity in an un-balanced Binary Search Tree (BST)?",
    options: [
      "O(N)",
      "O(log N)",
      "O(N log N)",
      "O(1)"
    ],
    correct_answer: "O(N)",
    misconception_key: "Students often assume BST operations are always logarithmic O(log N), forgetting that inserting sorted keys creates a degenerate skewed tree resembling a linked list.",
    core_concept: "An unbalanced BST with N monotonically increasing elements degrades to a single line of height N, yielding O(N) search time."
  },
  {
    id: "dsa-3",
    topic: "Data Structures & Algorithms",
    type: "short_answer",
    title: "Hash Table Collisions",
    prompt: "Explain how Open Addressing with Linear Probing handles hash collisions, and name its primary drawback.",
    correct_answer: "When a collision occurs at index h, the algorithm sequentially probes h+1, h+2, etc., until an empty bucket is found. Its primary drawback is primary clustering.",
    misconception_key: "Students frequently confuse Open Addressing with Chaining (which uses linked lists at each bucket), or miss that consecutive filled slots form clusters.",
    core_concept: "Open Addressing places all keys directly inside the table array. Linear probing resolves collisions via (hash + i) % capacity, which suffers from primary clustering where long runs of occupied slots slow down lookups."
  },
  {
    id: "dsa-4",
    topic: "Data Structures & Algorithms",
    type: "code",
    title: "Valid Parentheses Check",
    prompt: "Write a function `isValid(s)` that returns true if bracket sequence `()[]{}` is balanced, false otherwise.",
    code_snippet: "function isValid(s) {\n  const stack = [];\n  const map = { ')': '(', '}': '{', ']': '[' };\n  for (let ch of s) {\n    if (map[ch]) {\n      if (stack.pop() !== map[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}",
    correct_answer: "stack.length === 0",
    misconception_key: "Students commonly forget to verify that the stack is completely empty at the end, mistakenly accepting unmatched opening brackets like '(' as valid.",
    core_concept: "A Last-In-First-Out (LIFO) stack ensures every closing bracket matches the most recently opened unmatched counterpart, and the stack must be empty upon scanning."
  },
  {
    id: "dsa-5",
    topic: "Data Structures & Algorithms",
    type: "mcq",
    title: "Graph Cycle Detection",
    prompt: "Which traversal technique efficiently detects a cycle in a Directed Graph?",
    options: [
      "DFS using 3 colors: white, gray, black (recursion stack tracking)",
      "Simple BFS queue without tracking visited nodes",
      "Kruskal's Algorithm without Union-Find",
      "Dijkstra's shortest path"
    ],
    correct_answer: "DFS using 3 colors: white, gray, black (recursion stack tracking)",
    misconception_key: "Students often believe finding ANY visited node in a directed graph indicates a cycle, confusing cross/forward edges with actual back-edges.",
    core_concept: "In directed graphs, a cycle exists if and only if DFS encounters a 'gray' node that is currently present in the active recursion call stack (back-edge)."
  },
  {
    id: "dsa-6",
    topic: "Data Structures & Algorithms",
    type: "mcq",
    title: "Dynamic Programming Memoization",
    prompt: "What is the defining characteristic that distinguishes Dynamic Programming from standard Divide and Conquer?",
    options: [
      "Overlapping subproblems and optimal substructure",
      "Sorting elements before dividing",
      "Randomized pivot selection",
      "Operating strictly in linear time"
    ],
    correct_answer: "Overlapping subproblems and optimal substructure",
    misconception_key: "Students think divide and conquer cannot use recursion. In reality, both divide problems into subproblems, but DP caches solutions because the same subproblems reoccur repeatedly.",
    core_concept: "Divide and conquer (like MergeSort) solves disjoint subproblems; Dynamic Programming solves problems where subproblems overlap, allowing table or memo cache reuse."
  },
  {
    id: "dsa-7",
    topic: "Data Structures & Algorithms",
    type: "short_answer",
    title: "Dijkstra Negative Weights",
    prompt: "Why does Dijkstra's algorithm fail when an input graph contains edges with negative weights?",
    correct_answer: "Dijkstra is greedy and assumes once a node is visited/settled, its shortest path is final. Negative weights violate this monotonic distance increase assumption.",
    misconception_key: "Students think Dijkstra only fails on negative weight cycles. Even without cycles, a single negative edge can reveal a shorter path to a node already finalized.",
    core_concept: "Dijkstra greedily marks nodes as permanently visited. Bellman-Ford or SPFA must be used when negative edges are present because they relax all edges repeatedly."
  },
  {
    id: "dsa-8",
    topic: "Data Structures & Algorithms",
    type: "mcq",
    title: "Heap Insertion Complexity",
    prompt: "What is the time complexity to insert an element into a Binary Min-Heap containing N elements?",
    options: ["O(log N)", "O(1)", "O(N)", "O(N log N)"],
    correct_answer: "O(log N)",
    misconception_key: "Students mistake finding the minimum (O(1)) with inserting, which requires bubbling up to the tree height log N.",
    core_concept: "Insertion appends to the array end and sifts up along the tree height, which is bounded by O(log N)."
  },
  {
    id: "dsa-9",
    topic: "Data Structures & Algorithms",
    type: "mcq",
    title: "Trie (Prefix Tree) Lookup",
    prompt: "What is the time complexity to search for a word of length K in a Trie with N stored words?",
    options: ["O(K)", "O(N)", "O(N * K)", "O(log N)"],
    correct_answer: "O(K)",
    misconception_key: "Students assume lookup depends on the number of stored words N, forgetting that Trie search traverses strictly character by character along word length K.",
    core_concept: "Tries index by character transitions. A word lookup takes O(K) where K is string length, completely independent of total stored dictionary size N."
  },
  {
    id: "dsa-10",
    topic: "Data Structures & Algorithms",
    type: "short_answer",
    title: "Amortized Analysis of Dynamic Array",
    prompt: "Explain why pushing N elements into a dynamic array (like std::vector or ArrayList) has O(1) amortized time per insertion.",
    correct_answer: "Because the array doubles its capacity whenever full, resizing costs are paid infrequently; N insertions cause O(N) total copying work across all doublings, averaging O(1) per push.",
    misconception_key: "Students see the O(N) copy on resize and conclude worst-case means everyday push is O(N).",
    core_concept: "Geometric doubling distributes resize costs across all preceding insertions, ensuring total work for N elements is bounded by 2N, yielding O(1) amortized."
  },

  // ==========================================
  // 2. OPERATING SYSTEMS (10 Questions)
  // ==========================================
  {
    id: "os-1",
    topic: "Operating Systems",
    type: "mcq",
    title: "Deadlock Prevention: Circular Wait",
    prompt: "Which resource allocation policy strictly prevents deadlock by eliminating the Circular Wait condition?",
    options: [
      "Impose a strict global linear ordering on all resource types",
      "Allow preemption of currently held resources",
      "Require processes to request all resources at once",
      "Disable multi-threading on the CPU"
    ],
    correct_answer: "Impose a strict global linear ordering on all resource types",
    misconception_key: "Students frequently confuse the 4 Coffman conditions: preemption attacks 'No Preemption', while linear ordering uniquely prevents 'Circular Wait'.",
    core_concept: "If resources are numbered 1..M and processes can only request resources with an index strictly higher than what they hold, a directed cycle can never form in the resource allocation graph."
  },
  {
    id: "os-2",
    topic: "Operating Systems",
    type: "mcq",
    title: "Process vs Thread Memory Layout",
    prompt: "What memory segment is uniquely allocated per thread within the same process?",
    options: [
      "Thread Stack and Register Set",
      "Heap and Global Variables",
      "Code / Text segment",
      "Virtual Memory Page Table"
    ],
    correct_answer: "Thread Stack and Register Set",
    misconception_key: "Students often believe threads have separate heaps or memory spaces. All threads in a process share the same virtual address space, heap, and open file handles.",
    core_concept: "Each thread has its own call stack and program counter/registers to track independent function execution, but shares heap and data segments."
  },
  {
    id: "os-3",
    topic: "Operating Systems",
    type: "short_answer",
    title: "Context Switching Overhead",
    prompt: "Why is a process context switch significantly more expensive than a thread context switch?",
    correct_answer: "A process context switch requires flushing the TLB (Translation Lookaside Buffer) and switching virtual memory page tables, whereas threads share the same page table.",
    misconception_key: "Students usually focus only on saving CPU registers, overlooking the cost of invalidating the TLB cache and changing address space mappings.",
    core_concept: "Switching address spaces forces the CPU MMU to reload CR3/page directory and flushes cached virtual-to-physical address translations in the TLB, incurring heavy memory latency."
  },
  {
    id: "os-4",
    topic: "Operating Systems",
    type: "mcq",
    title: "Belady's Anomaly",
    prompt: "Which page replacement algorithm can suffer from Belady's Anomaly (where increasing the page frames increases page faults)?",
    options: [
      "FIFO (First-In, First-Out)",
      "LRU (Least Recently Used)",
      "Optimal Page Replacement",
      "LFU with aging"
    ],
    correct_answer: "FIFO (First-In, First-Out)",
    misconception_key: "Students think LRU has Belady's anomaly. In fact, LRU and Optimal are stack algorithms and are mathematically immune to it.",
    core_concept: "Stack algorithms guarantee that the set of pages in an n-frame system is always a subset of pages in an (n+1)-frame system. FIFO does not satisfy this property."
  },
  {
    id: "os-5",
    topic: "Operating Systems",
    type: "mcq",
    title: "Semaphore vs Mutex",
    prompt: "What is a key functional difference between a binary Semaphore and a Mutex?",
    options: [
      "A Mutex has ownership semantics; only the locking thread may unlock it",
      "A Semaphore cannot be used for signaling across threads",
      "A Mutex can have a count greater than 1",
      "A Semaphore runs only in hardware kernel mode"
    ],
    correct_answer: "A Mutex has ownership semantics; only the locking thread may unlock it",
    misconception_key: "Students assume a Mutex is merely a semaphore initialized to 1. A Mutex enforces thread ownership and enables priority inheritance to combat priority inversion.",
    core_concept: "Ownership means the thread that acquired the mutex must be the one to release it. Semaphores are signaling variables where Thread A can signal (V) a semaphore waited (P) by Thread B."
  },
  {
    id: "os-6",
    topic: "Operating Systems",
    type: "short_answer",
    title: "Thrashing in Virtual Memory",
    prompt: "Define Thrashing in an operating system and state how the working set model resolves it.",
    correct_answer: "Thrashing occurs when the OS spends more time paging data between RAM and disk than executing user instructions. The working set model monitors pages actively used and suspends processes when total memory demands exceed available frames.",
    misconception_key: "Students think thrashing is CPU bottlenecking due to an infinite loop, rather than memory starvation causing continuous page faults.",
    core_concept: "When the sum of working set sizes of all active processes exceeds physical RAM frames, the system pages out needed pages immediately, causing cascading page faults."
  },
  {
    id: "os-7",
    topic: "Operating Systems",
    type: "mcq",
    title: "Fork() and Copy-on-Write (COW)",
    prompt: "How does the OS optimize memory usage during a Unix `fork()` system call?",
    options: [
      "Child shares parent pages marked read-only; copies page only upon write",
      "Child immediately duplicates all physical RAM pages",
      "Child process executes inside the parent stack",
      "Child uses disk swap directly without RAM"
    ],
    correct_answer: "Child shares parent pages marked read-only; copies page only upon write",
    misconception_key: "Students assume fork() duplicates all memory immediately, which would make execve() calls extremely inefficient.",
    core_concept: "Copy-on-Write marks shared pages as read-only. A page fault occurs only when either parent or child attempts a modification, triggering an isolated copy."
  },
  {
    id: "os-8",
    topic: "Operating Systems",
    type: "mcq",
    title: "Zombie vs Orphan Process",
    prompt: "What is a Zombie process in Unix?",
    options: [
      "A process that has finished execution but still has an entry in the process table",
      "A process whose parent terminated while it is still running",
      "A process stuck in an infinite sleep state",
      "A process killed by SIGKILL"
    ],
    correct_answer: "A process that has finished execution but still has an entry in the process table",
    misconception_key: "Students confuse Zombie (dead child waiting for parent `wait()`) with Orphan (alive child whose parent died, adopted by init/systemd).",
    core_concept: "A Zombie process retains its PID and exit status code in the process table until its parent reads it via wait()."
  },
  {
    id: "os-9",
    topic: "Operating Systems",
    type: "mcq",
    title: "CPU Scheduling Preemption",
    prompt: "Which of the following scheduling algorithms is strictly non-preemptive?",
    options: [
      "FCFS (First-Come, First-Served)",
      "Round Robin",
      "Shortest Remaining Time First (SRTF)",
      "Preemptive Priority Scheduling"
    ],
    correct_answer: "FCFS (First-Come, First-Served)",
    misconception_key: "Students confuse SJF (can be non-preemptive or preemptive SRTF) with FCFS, which always runs processes to completion or I/O yield.",
    core_concept: "In FCFS, once the CPU is allocated to a process, it cannot be taken away until it terminates or requests I/O."
  },
  {
    id: "os-10",
    topic: "Operating Systems",
    type: "short_answer",
    title: "Kernel Mode vs User Mode",
    prompt: "Why does the CPU switch from User Mode to Kernel Mode during a system call, and what hardware mechanism facilitates this?",
    correct_answer: "To prevent user applications from directly accessing privileged hardware/memory; the CPU uses a software interrupt or trap instruction (like sysenter/syscall).",
    misconception_key: "Students think mode switching is a software function call, missing the hardware trap instruction that changes the processor privilege ring.",
    core_concept: "Ring 0 (kernel) has unrestricted hardware access. A trap switches CPU privilege level and jumps to a pre-configured interrupt descriptor table (IDT) handler."
  },

  // ==========================================
  // 3. DATABASE MANAGEMENT SYSTEMS (DBMS) (10 Questions)
  // ==========================================
  {
    id: "dbms-1",
    topic: "Database Management Systems (DBMS)",
    type: "mcq",
    title: "ACID Properties: Isolation",
    prompt: "Which ACID property guarantees that concurrent execution of transactions leaves the database in the same state as if they were executed sequentially?",
    options: ["Isolation", "Atomicity", "Consistency", "Durability"],
    correct_answer: "Isolation",
    misconception_key: "Students confuse Consistency (maintaining schema rules and constraints) with Isolation (handling concurrency anomalies like dirty reads and phantom rows).",
    core_concept: "Isolation prevents concurrent transactions from interfering with one another through concurrency control techniques like 2-Phase Locking (2PL) or Multi-Version Concurrency Control (MVCC)."
  },
  {
    id: "dbms-2",
    topic: "Database Management Systems (DBMS)",
    type: "mcq",
    title: "B+ Tree Indexing Advantage",
    prompt: "Why are B+ Trees preferred over standard B-Trees for database storage engines?",
    options: [
      "Data records are only in leaf nodes, linked sequentially for rapid range queries",
      "B+ Trees have a smaller depth than any binary search tree",
      "B+ Trees consume less RAM because keys are never duplicated",
      "B+ Trees eliminate disk I/O operations entirely"
    ],
    correct_answer: "Data records are only in leaf nodes, linked sequentially for rapid range queries",
    misconception_key: "Students think B+ Trees only save memory. The key advantage is that internal nodes store only routing keys (allowing huge fanout) and leaves form a linked list for range scans.",
    core_concept: "Keeping data pointers exclusively in leaves allows non-leaf nodes to fit many more routing keys per disk block (high fanout), reducing tree height to 3-4 levels."
  },
  {
    id: "dbms-3",
    topic: "Database Management Systems (DBMS)",
    type: "short_answer",
    title: "Second Normal Form (2NF)",
    prompt: "State the requirement for a relation to be in 2NF, and explain what anomaly it prevents.",
    correct_answer: "The table must be in 1NF and have no partial dependencies (no non-prime attribute should depend on a proper subset of a composite candidate key). It prevents update/delete anomalies.",
    misconception_key: "Students often test for transitive dependencies (which is 3NF) instead of partial key dependencies.",
    core_concept: "2NF applies strictly to tables with composite primary keys. If attribute B depends on only part of the primary key {A, C}, it must be factored into a separate relation."
  },
  {
    id: "dbms-4",
    topic: "Database Management Systems (DBMS)",
    type: "mcq",
    title: "SQL Index Scan vs Index Seek",
    prompt: "What is the difference between an Index Seek and an Index Scan?",
    options: [
      "Seek navigates the tree to pinpoint specific keys; Scan reads through the leaf pages",
      "Scan is always faster than Seek because it reads in memory",
      "Seek is only used when no WHERE clause is provided",
      "Index Scan cannot use clustered indexes"
    ],
    correct_answer: "Seek navigates the tree to pinpoint specific keys; Scan reads through the leaf pages",
    misconception_key: "Students think using an index automatically means O(log N) lookup, forgetting an Index Scan reads all index rows when predicates aren't sargable.",
    core_concept: "Seek traverses the B-Tree root-to-leaf using search arguments (SARG). Scan walks the index pages sequentially like a full table scan."
  },
  {
    id: "dbms-5",
    topic: "Database Management Systems (DBMS)",
    type: "mcq",
    title: "Write-Ahead Logging (WAL)",
    prompt: "What is the primary guarantee provided by Write-Ahead Logging (WAL) in database crash recovery?",
    options: [
      "Log records must be flushed to non-volatile disk before dirty data pages are written",
      "Data pages are written directly to memory without disk buffers",
      "Backups are generated every hour automatically",
      "Indexes are rebuilt before each transaction commit"
    ],
    correct_answer: "Log records must be flushed to non-volatile disk before dirty data pages are written",
    misconception_key: "Students assume database engines write modified table rows straight to disk upon commit. WAL flushes lightweight sequential log entries first to preserve Durability and Atomicity.",
    core_concept: "WAL ensures that during a power failure, uncommitted changes can be undone (Rollback) and committed changes written to cache can be redone (Redo) from the log."
  },
  {
    id: "dbms-6",
    topic: "Database Management Systems (DBMS)",
    type: "short_answer",
    title: "Phantom Read vs Non-Repeatable Read",
    prompt: "Explain the difference between a Non-Repeatable Read and a Phantom Read in SQL transaction isolation levels.",
    correct_answer: "Non-repeatable read occurs when a re-read row has modified values. Phantom read occurs when a range query discovers new rows inserted by another committed transaction.",
    misconception_key: "Students confuse modifying existing rows (addressed by Repeatable Read via row locks) with inserting brand new rows matching a WHERE range (requiring Serializable range locks).",
    core_concept: "Repeatable Read locks existing rows in the query set. Serializable uses predicate or gap locks to prevent new rows from being inserted into the queried range."
  },
  {
    id: "dbms-7",
    topic: "Database Management Systems (DBMS)",
    type: "mcq",
    title: "Clustered vs Non-Clustered Index",
    prompt: "How many Clustered Indexes can exist on a single database table?",
    options: ["Only 1", "Up to 16", "Unlimited", "Equal to the number of columns"],
    correct_answer: "Only 1",
    misconception_key: "Students assume any indexed column can have its own clustered index. A table's physical data rows can only be sorted on disk in one physical order.",
    core_concept: "The clustered index defines the physical storage order of the actual table rows. Non-clustered indexes store separate B-Trees whose leaf nodes point to the clustered index key."
  },
  {
    id: "dbms-8",
    topic: "Database Management Systems (DBMS)",
    type: "mcq",
    title: "SQL NULL Comparison",
    prompt: "What is the result of evaluating the SQL predicate `NULL = NULL`?",
    options: ["UNKNOWN (neither TRUE nor FALSE)", "TRUE", "FALSE", "Syntax Error"],
    correct_answer: "UNKNOWN (neither TRUE nor FALSE)",
    misconception_key: "Students expect NULL equals NULL to be TRUE. In 3-valued SQL logic, NULL represents an unknown value, so comparing two unknowns yields UNKNOWN.",
    core_concept: "SQL uses Three-Valued Logic (TRUE, FALSE, UNKNOWN). Testing for nullability must use `IS NULL` or `IS NOT NULL`."
  },
  {
    id: "dbms-9",
    topic: "Database Management Systems (DBMS)",
    type: "mcq",
    title: "Boyce-Codd Normal Form (BCNF)",
    prompt: "What condition must hold for every non-trivial functional dependency X -> Y in BCNF?",
    options: [
      "X must be a Superkey",
      "Y must be a Prime attribute",
      "X and Y must be foreign keys",
      "The table must not have composite keys"
    ],
    correct_answer: "X must be a Superkey",
    misconception_key: "Students mix up 3NF and BCNF. 3NF allows Y to be a prime attribute even if X is not a superkey; BCNF strictly eliminates this exception.",
    core_concept: "BCNF is a stricter version of 3NF. For every dependency X -> Y, X MUST be a superkey of the relation."
  },
  {
    id: "dbms-10",
    topic: "Database Management Systems (DBMS)",
    type: "short_answer",
    title: "Optimistic vs Pessimistic Concurrency",
    prompt: "When is Optimistic Concurrency Control (OCC) preferred over Pessimistic Locking?",
    correct_answer: "OCC is preferred in low-contention environments with mostly read operations, avoiding locking overhead by validating transactions at commit time.",
    misconception_key: "Students think locking is always safer and better, missing that locks cause thread contention, deadlocks, and latency when conflicts are rare.",
    core_concept: "OCC executes changes without locks and checks if another transaction touched the record (via version timestamps) before committing. If conflicts are rare, throughput is much higher."
  },

  // ==========================================
  // 4. COMPUTER NETWORKS (10 Questions)
  // ==========================================
  {
    id: "net-1",
    topic: "Computer Networks",
    type: "mcq",
    title: "TCP 3-Way Handshake Purpose",
    prompt: "Why does TCP require a 3-way handshake (SYN, SYN-ACK, ACK) instead of just a 2-way handshake?",
    options: [
      "To prevent old, delayed duplicate connection requests from establishing false sessions",
      "To negotiate public encryption keys between client and server",
      "To determine the physical MAC address of the gateway router",
      "To measure bandwidth speed before transmitting packets"
    ],
    correct_answer: "To prevent old, delayed duplicate connection requests from establishing false sessions",
    misconception_key: "Students think the 3rd ACK is redundant confirmation, unaware that without it, an old delayed SYN packet wandering the internet could trick a server into allocating resources.",
    core_concept: "Both sides must verify each other's Initial Sequence Number (ISN) and confirm bidirectional communication capability before allocating server buffers."
  },
  {
    id: "net-2",
    topic: "Computer Networks",
    type: "mcq",
    title: "DNS Resolution Protocol",
    prompt: "Which transport protocol does standard DNS query resolution primarily use, and why?",
    options: [
      "UDP port 53, because it minimizes latency with single-packet round trips",
      "TCP port 80, because web browsers require HTTP encapsulation",
      "ICMP, because DNS is a network layer diagnostic service",
      "SCTP, because of multi-homing requirements"
    ],
    correct_answer: "UDP port 53, because it minimizes latency with single-packet round trips",
    misconception_key: "Students assume reliable lookups require TCP connection handshakes. Standard DNS uses UDP for fast speed and switches to TCP only for zone transfers or responses > 512 bytes.",
    core_concept: "DNS lookups fit into a single request/response packet. The overhead of a 3-way TCP handshake would double web lookup latency."
  },
  {
    id: "net-3",
    topic: "Computer Networks",
    type: "short_answer",
    title: "HTTP/1.1 vs HTTP/2 Multiplexing",
    prompt: "What major performance problem in HTTP/1.1 does HTTP/2 binary framing multiplexing solve?",
    correct_answer: "Head-of-Line (HoL) blocking at the application/HTTP layer, allowing multiple concurrent requests and responses over a single TCP connection.",
    misconception_key: "Students confuse TCP-level packet loss HoL blocking (which HTTP/3 over QUIC solves) with HTTP-level request pipelining blocking.",
    core_concept: "In HTTP/1.1, responses on a single connection must arrive in the exact order requested. HTTP/2 interleaves binary frames for multiple streams over one TCP stream."
  },
  {
    id: "net-4",
    topic: "Computer Networks",
    type: "mcq",
    title: "Subnetting CIDR Calculation",
    prompt: "How many usable host IP addresses are available in a `/26` IPv4 subnet?",
    options: ["62", "64", "126", "30"],
    correct_answer: "62",
    misconception_key: "Students calculate 2^(32-26) = 64 and forget to subtract 2 for the Network ID and Broadcast address.",
    core_concept: "32 - 26 = 6 host bits. 2^6 = 64 total addresses. Subtract 2 (the lowest address for the network wire and the highest for broadcast), leaving 62 usable hosts."
  },
  {
    id: "net-5",
    topic: "Computer Networks",
    type: "mcq",
    title: "NAT (Network Address Translation) Mechanics",
    prompt: "How does Port Address Translation (PAT / NAT Overload) allow hundreds of internal devices to share a single public IP address?",
    options: [
      "It maps each private IP and source port tuple to a unique source port on the public IP",
      "It assigns each internal machine a different MAC address on the ISP router",
      "It rotates the single public IP using round-robin DNS",
      "It compresses IP packets into a single encrypted tunnel"
    ],
    correct_answer: "It maps each private IP and source port tuple to a unique source port on the public IP",
    misconception_key: "Students think NAT modifies the payload data. PAT tracks connection states in a translation table by substituting source IP and ephemeral port numbers.",
    core_concept: "The router rewrites outbound packet headers with its public IP and an assigned port, reversing the mapping when return packets arrive from the internet."
  },
  {
    id: "net-6",
    topic: "Computer Networks",
    type: "short_answer",
    title: "TCP Congestion Control: AIMD",
    prompt: "Explain how Additive Increase / Multiplicative Decrease (AIMD) stabilizes network bandwidth utilization in TCP Reno.",
    correct_answer: "The congestion window increases linearly (additive) each RTT while no packets are lost, and cuts in half (multiplicative) upon packet loss to alleviate network congestion.",
    misconception_key: "Students think TCP increases window exponentially forever, confusing Slow Start with the steady-state Congestion Avoidance phase.",
    core_concept: "AIMD mathematically converges multiple competing TCP flows toward fairness and efficiency along the optimal bandwidth capacity line."
  },
  {
    id: "net-7",
    topic: "Computer Networks",
    type: "mcq",
    title: "ARP (Address Resolution Protocol)",
    prompt: "What is the primary function of ARP in an IPv4 local area network?",
    options: [
      "Resolve a known IP address to a physical MAC address",
      "Assign dynamic IP addresses to new network hosts",
      "Translate domain names to IP addresses",
      "Encrypt packets passing through an ethernet switch"
    ],
    correct_answer: "Resolve a known IP address to a physical MAC address",
    misconception_key: "Students confuse ARP with DHCP (which leases IP addresses) or DNS (which resolves human domain names).",
    core_concept: "Data link layer switches deliver frames based on 48-bit MAC addresses. ARP broadcasts a request on the local LAN asking which host owns the target IP."
  },
  {
    id: "net-8",
    topic: "Computer Networks",
    type: "mcq",
    title: "SYN Flood Attack Mitigation",
    prompt: "What defense mechanism allows a server to resist TCP SYN flood attacks without allocating memory for half-open connections?",
    options: [
      "SYN Cookies",
      "BGP Anycast routing",
      "Disabling TCP ACK packets",
      "Using larger listen backlogs only"
    ],
    correct_answer: "SYN Cookies",
    misconception_key: "Students think the only way is increasing queue size. SYN cookies encode the connection state cryptographically inside the sequence number, allocating zero server memory until ACK.",
    core_concept: "The server computes an Initial Sequence Number containing a timestamp and cryptographic hash. Only when the client sends back ACK(ISN+1) does the server verify and allocate a socket."
  },
  {
    id: "net-9",
    topic: "Computer Networks",
    type: "mcq",
    title: "HTTPS TLS Handshake",
    prompt: "In a modern TLS 1.3 handshake, what role does Asymmetric Cryptography play compared to Symmetric Cryptography?",
    options: [
      "Asymmetric keys authenticate identity and establish a shared secret; Symmetric keys encrypt bulk payload data",
      "Asymmetric keys encrypt every HTTP payload packet because they are faster",
      "Symmetric keys are used solely for digital signatures and certificates",
      "TLS 1.3 eliminates symmetric cryptography entirely"
    ],
    correct_answer: "Asymmetric keys authenticate identity and establish a shared secret; Symmetric keys encrypt bulk payload data",
    misconception_key: "Students think RSA or ECC encrypts the entire webpage content. Public key cryptography is computationally heavy, so it is only used to negotiate a symmetric session key (AES-GCM).",
    core_concept: "Diffie-Hellman / ECDHE establishes a shared symmetric key with forward secrecy, and fast hardware-accelerated AES encrypts all application stream bytes."
  },
  {
    id: "net-10",
    topic: "Computer Networks",
    type: "short_answer",
    title: "OSI vs TCP/IP Model Layers",
    prompt: "Which three OSI layers are combined into the single Application layer of the 4-layer TCP/IP model?",
    correct_answer: "Application, Presentation, and Session layers.",
    misconception_key: "Students often include the Transport layer, but Transport (Layer 4) remains separate in both models.",
    core_concept: "The 7-layer OSI model separates Session (connection state) and Presentation (data encoding/encryption). The pragmatic TCP/IP model handles all of these within user application code."
  },

  // ==========================================
  // 5. OOP & SYSTEM DESIGN (10 Questions)
  // ==========================================
  {
    id: "oop-1",
    topic: "OOP & System Design",
    type: "mcq",
    title: "Liskov Substitution Principle (LSP)",
    prompt: "According to the Liskov Substitution Principle (L in SOLID), which design violation occurs when a Square class inherits from a Rectangle class?",
    options: [
      "Modifying square width alters its height, violating rectangle behavioral invariants",
      "Square requires more memory than Rectangle",
      "Square cannot inherit private fields from Rectangle",
      "Rectangle cannot be made abstract"
    ],
    correct_answer: "Modifying square width alters its height, violating rectangle behavioral invariants",
    misconception_key: "Students reason that 'a square is mathematically a rectangle', so inheritance must be valid. In software, behavior matters: callers expecting a Rectangle expect width and height to vary independently.",
    core_concept: "Subtypes must be substitutable for their base types without altering program correctness. Overriding setWidth to also change height violates caller expectations."
  },
  {
    id: "oop-2",
    topic: "OOP & System Design",
    type: "mcq",
    title: "Dependency Inversion Principle (DIP)",
    prompt: "What does the Dependency Inversion Principle state?",
    options: [
      "High-level modules should depend on abstractions, not on low-level concrete implementations",
      "Classes should be closed for extension but open for modification",
      "Every class must implement an interface for every method",
      "Dependencies should be instantiated inside constructor bodies"
    ],
    correct_answer: "High-level modules should depend on abstractions, not on low-level concrete implementations",
    misconception_key: "Students confuse Dependency Injection (the technique of passing dependencies into arguments) with Dependency Inversion (the architectural design principle of decoupling via abstractions).",
    core_concept: "High-level business logic must not depend on database or networking libraries. Both must depend on abstractions (interfaces) owned by the business layer."
  },
  {
    id: "oop-3",
    topic: "OOP & System Design",
    type: "short_answer",
    title: "CAP Theorem Tradeoffs",
    prompt: "In distributed system design under the CAP theorem, why can a distributed database never guarantee both Consistency and Availability during a Network Partition?",
    correct_answer: "When network communication between nodes breaks (Partition), a node must either reject writes to avoid inconsistent state (sacrificing Availability) or accept writes (sacrificing Consistency).",
    misconception_key: "Students think they can choose 'C and A' in a real distributed network. Network partitions are unavoidable in reality, so the only real choice is CP or AP when partitions occur.",
    core_concept: "If partitioned nodes cannot communicate, they cannot reach consensus on state updates. You either fail the request (CP) or serve stale/divergent data (AP)."
  },
  {
    id: "oop-4",
    topic: "OOP & System Design",
    type: "mcq",
    title: "Consistent Hashing in Caching",
    prompt: "What problem does Consistent Hashing solve when distributed cache servers are added or removed?",
    options: [
      "It ensures only K/N keys need to be remapped rather than remapping all keys",
      "It encrypts cached data keys across servers",
      "It guarantees zero cache misses under any load",
      "It eliminates hash collisions completely"
    ],
    correct_answer: "It ensures only K/N keys need to be remapped rather than remapping all keys",
    misconception_key: "Students assume standard hash(key) % N works for distributed caches. If N changes, nearly 100% of keys remap to different servers, causing a catastrophic cache stampede.",
    core_concept: "Consistent Hashing maps both keys and servers to a circular ring. Adding a server takes keys only from its immediate neighbor, leaving all other server assignments untouched."
  },
  {
    id: "oop-5",
    topic: "OOP & System Design",
    type: "mcq",
    title: "Singleton Pattern Thread Safety",
    prompt: "Why is the Double-Checked Locking pattern used when implementing a Singleton in Java or C++?",
    options: [
      "To avoid expensive synchronized lock overhead on every getInstance call after initialization",
      "To allow multiple instances when memory is abundant",
      "To prevent memory leaks from static variables",
      "To serialize object instances to disk"
    ],
    correct_answer: "To avoid expensive synchronized lock overhead on every getInstance call after initialization",
    misconception_key: "Students think synchronization is only checked once. Checking volatile instance without locking first, and only acquiring lock if null, optimizes high-throughput read calls.",
    core_concept: "Locking on every call creates a major performance bottleneck. Double-checked locking acquires the lock only on the very first instantiation."
  },
  {
    id: "oop-6",
    topic: "OOP & System Design",
    type: "short_answer",
    title: "Database Read Replicas vs Sharding",
    prompt: "What is the key difference between Database Replication (Read Replicas) and Database Sharding (Horizontal Partitioning)?",
    correct_answer: "Replication copies the complete dataset across multiple nodes to scale read throughput; Sharding splits the dataset by key across nodes to scale write throughput and storage.",
    misconception_key: "Students often think adding read replicas solves high write volume, overlooking that all writes still funnel through the single primary database node.",
    core_concept: "Replicas duplicate data for high availability and read scalability. Sharding divides massive datasets so each database shard owns a distinct slice of data and handles writes independently."
  },
  {
    id: "oop-7",
    topic: "OOP & System Design",
    type: "mcq",
    title: "Factory vs Abstract Factory Pattern",
    prompt: "What is the fundamental difference between the Factory Method pattern and the Abstract Factory pattern?",
    options: [
      "Factory Method creates a single product; Abstract Factory creates families of related products",
      "Factory Method uses reflection; Abstract Factory uses composition",
      "Factory Method cannot use interfaces",
      "Abstract Factory requires static methods only"
    ],
    correct_answer: "Factory Method creates a single product; Abstract Factory creates families of related products",
    misconception_key: "Students think Abstract Factory is just an abstract class with factory methods. It is an interface creating entire coordinated product families (e.g., MacButton + MacWindow vs WinButton + WinWindow).",
    core_concept: "Factory Method relies on inheritance to let subclasses decide which class to instantiate. Abstract Factory uses composition to produce interdependent object suites."
  },
  {
    id: "oop-8",
    topic: "OOP & System Design",
    type: "mcq",
    title: "Message Queues: Backpressure & Decoupling",
    prompt: "In a microservices architecture, what is the primary role of a message broker like Kafka or RabbitMQ?",
    options: [
      "Asynchronous decoupling and buffering load spikes (backpressure) between producers and consumers",
      "Serving static frontend website assets",
      "Replacing relational database storage for user queries",
      "Executing real-time client side JavaScript"
    ],
    correct_answer: "Asynchronous decoupling and buffering load spikes (backpressure) between producers and consumers",
    misconception_key: "Students think microservices should communicate directly via synchronous REST APIs, which causes cascading failures when downstream services lag.",
    core_concept: "Message queues decouple service availability. Producers publish events and proceed immediately, while consumers process messages at their own rate without crashing under traffic spikes."
  },
  {
    id: "oop-9",
    topic: "OOP & System Design",
    type: "mcq",
    title: "Rate Limiting: Token Bucket Algorithm",
    prompt: "Why is the Token Bucket algorithm widely preferred over a Fixed Window Counter for API rate limiting?",
    options: [
      "It prevents traffic bursts at the edges of time window boundaries",
      "It requires zero memory storage on the server",
      "It only allows constant-speed requests with zero bursts allowed",
      "It operates exclusively on the client device"
    ],
    correct_answer: "It prevents traffic bursts at the edges of time window boundaries",
    misconception_key: "Students think Fixed Window is fine, forgetting that if a limit is 100/min, a user could send 100 at 0:59 and 100 at 1:01, yielding 200 requests within 2 seconds.",
    core_concept: "Token Bucket replenishes tokens at a continuous smooth rate. It allows controlled bursts up to bucket capacity while enforcing strict long-term rate limits."
  },
  {
    id: "oop-10",
    topic: "OOP & System Design",
    type: "short_answer",
    title: "Idempotency in API Design",
    prompt: "What does it mean for an API endpoint to be idempotent, and which HTTP methods are inherently idempotent?",
    correct_answer: "Making multiple identical requests has the same side effect as a single request. GET, PUT, DELETE, and HEAD are idempotent; POST is not.",
    misconception_key: "Students confuse idempotent with 'returns the exact same response'. Idempotency is about server state side effects, not response status codes.",
    core_concept: "Calling DELETE /items/1 twice will return 200 first and 404 second, but the server state remains unchanged after the first call, satisfying idempotency."
  },

  // ==========================================
  // 6. WEB & FULL STACK SYSTEMS (10 Questions)
  // ==========================================
  {
    id: "web-1",
    topic: "Web & Full Stack Systems",
    type: "mcq",
    title: "CORS (Cross-Origin Resource Sharing) Security",
    prompt: "Which entity enforces the Same-Origin Policy and CORS restrictions during web application requests?",
    options: [
      "The Client Web Browser",
      "The Target Backend Server",
      "The DNS Gateway Router",
      "The SSL Certificate Authority"
    ],
    correct_answer: "The Client Web Browser",
    misconception_key: "Students often believe the server blocks incoming cross-origin requests. The browser sends the request (or OPTIONS preflight) and blocks the JavaScript client from reading the response if CORS headers are missing.",
    core_concept: "CORS is a browser security mechanism designed to protect users from malicious scripts on one origin stealing data from authenticated sessions on another origin."
  },
  {
    id: "web-2",
    topic: "Web & Full Stack Systems",
    type: "mcq",
    title: "JWT Authentication: Invalidation Challenge",
    prompt: "What is a major security challenge with stateless JSON Web Tokens (JWTs) stored on clients?",
    options: [
      "They cannot be instantly revoked before expiration without maintaining a server-side blacklist",
      "They cannot contain custom user payload data",
      "They encrypt user passwords in plain text",
      "They require an active database connection for every signature verification"
    ],
    correct_answer: "They cannot be instantly revoked before expiration without maintaining a server-side blacklist",
    misconception_key: "Students assume logging out simply deletes the token from localStorage. If an attacker stole the token, it remains valid until its exp timestamp passes.",
    core_concept: "Because JWTs are self-contained and validated cryptographically via public key or secret signature, servers do not check state unless a shared redis blacklist or token version is tracked."
  },
  {
    id: "web-3",
    topic: "Web & Full Stack Systems",
    type: "short_answer",
    title: "SQL Injection Prepared Statements",
    prompt: "How do Parameterized Queries (Prepared Statements) fundamentally prevent SQL Injection attacks?",
    correct_answer: "By pre-compiling the SQL query structure and treating user input strictly as literal data parameters, never as executable SQL commands.",
    misconception_key: "Students think prepared statements just escape quote characters, when in fact the database parser separates query compilation from parameter substitution.",
    core_concept: "The SQL syntax tree is compiled first. User inputs are bound as values into pre-defined parameter slots, preventing input strings from altering query logic."
  },
  {
    id: "web-4",
    topic: "Web & Full Stack Systems",
    type: "mcq",
    title: "HTTP Status Code 401 vs 403",
    prompt: "What is the technical distinction between HTTP 401 Unauthorized and HTTP 403 Forbidden?",
    options: [
      "401 means authentication is required or invalid; 403 means authenticated user lacks permission",
      "401 means server error; 403 means client timeout",
      "401 is only for API keys; 403 is only for session cookies",
      "401 and 403 are synonymous in RFC 7231"
    ],
    correct_answer: "401 means authentication is required or invalid; 403 means authenticated user lacks permission",
    misconception_key: "Students often use 401 for permission issues. 401 is 'Unauthenticated' (who are you?), while 403 is 'Forbidden' (I know who you are, but you cannot access this).",
    core_concept: "401 prompts the client to authenticate (with WWW-Authenticate header). 403 acknowledges credentials but denies authorization."
  },
  {
    id: "web-5",
    topic: "Web & Full Stack Systems",
    type: "mcq",
    title: "XSS vs CSRF Vulnerability",
    prompt: "What is the key mechanism of a Cross-Site Request Forgery (CSRF) attack?",
    options: [
      "Tricking an authenticated victim's browser into executing an unwanted action on a trusted site",
      "Injecting malicious JavaScript into the DOM to steal local storage tokens",
      "Overloading the web server with high-volume TCP packets",
      "Intercepting unencrypted Wi-Fi traffic"
    ],
    correct_answer: "Tricking an authenticated victim's browser into executing an unwanted action on a trusted site",
    misconception_key: "Students confuse XSS (executing attacker JS in target site context) with CSRF (exploiting browser's automatic inclusion of session cookies on cross-origin requests).",
    core_concept: "CSRF exploits the browser automatically sending cookies with cross-site requests. SameSite cookie attributes and CSRF anti-forgery tokens defeat this."
  },
  {
    id: "web-6",
    topic: "Web & Full Stack Systems",
    type: "short_answer",
    title: "Virtual DOM Reconciliation in React",
    prompt: "How does the Virtual DOM diffing algorithm optimize UI updates in modern frontend libraries?",
    correct_answer: "It computes changes in an in-memory representation of the DOM tree and batches only the minimal set of real DOM mutations necessary.",
    misconception_key: "Students think the Virtual DOM is faster than direct native DOM operations. It is an abstraction that avoids unnecessary layout recalcs by batching updates.",
    core_concept: "Reading and mutating the real browser DOM triggers browser reflow and repaint. Diffing two lightweight JavaScript tree objects in memory and applying batched patch changes minimizes expensive layout passes."
  },
  {
    id: "web-7",
    topic: "Web & Full Stack Systems",
    type: "mcq",
    title: "Server-Side Rendering (SSR) vs CSR",
    prompt: "What is the primary benefit of Server-Side Rendering (SSR) compared to Client-Side Rendering (CSR)?",
    options: [
      "Faster First Contentful Paint (FCP) and superior Search Engine Optimization (SEO)",
      "Zero server CPU utilization",
      "Eliminating the need for backend APIs",
      "Instant client hydration without downloading JavaScript bundles"
    ],
    correct_answer: "Faster First Contentful Paint (FCP) and superior Search Engine Optimization (SEO)",
    misconception_key: "Students assume SSR means the server does everything and client JavaScript is not downloaded. SSR renders the initial HTML for fast display, followed by hydration.",
    core_concept: "SSR generates full HTML on the server so search crawlers and users see content immediately, before client bundle execution completes."
  },
  {
    id: "web-8",
    topic: "Web & Full Stack Systems",
    type: "mcq",
    title: "WebSockets vs Server-Sent Events (SSE)",
    prompt: "When is Server-Sent Events (SSE) preferred over WebSockets?",
    options: [
      "When the application only requires unidirectional server-to-client streaming over HTTP/2",
      "When low-latency binary multiplayer gaming inputs are required",
      "When browsers do not support HTTP",
      "When client-to-server file uploads must be streamed in real-time"
    ],
    correct_answer: "When the application only requires unidirectional server-to-client streaming over HTTP/2",
    misconception_key: "Students assume WebSockets is always the superior modern choice for everything real-time. SSE runs over standard HTTP, has automatic reconnection, and works through proxies cleanly for feeds.",
    core_concept: "WebSockets provides full-duplex TCP communication. SSE is simpler, built on standard HTTP streams, and ideal for one-way feeds like live dashboards or AI token streaming."
  },
  {
    id: "web-9",
    topic: "Web & Full Stack Systems",
    type: "mcq",
    title: "Browser Storage: Cookies vs LocalStorage",
    prompt: "Why should sensitive authentication session identifiers be stored in `HttpOnly` cookies rather than `localStorage`?",
    options: [
      "`HttpOnly` cookies cannot be accessed by client-side JavaScript, mitigating XSS token theft",
      "`localStorage` has a strict 4KB storage limit",
      "`localStorage` is automatically transmitted with every HTTP request",
      "`HttpOnly` cookies encrypt data on client disk"
    ],
    correct_answer: "`HttpOnly` cookies cannot be accessed by client-side JavaScript, mitigating XSS token theft",
    misconception_key: "Students often store auth tokens in localStorage for convenience, leaving them completely vulnerable to `document.cookie` or XSS scripts stealing them.",
    core_concept: "The `HttpOnly` flag prevents `document.cookie` access from JavaScript, ensuring that even if an attacker achieves XSS execution, they cannot read the session cookie."
  },
  {
    id: "web-10",
    topic: "Web & Full Stack Systems",
    type: "short_answer",
    title: "Database N+1 Query Problem in ORMs",
    prompt: "Describe the N+1 query problem commonly encountered in ORMs and how eager loading solves it.",
    correct_answer: "Fetching 1 parent record and then issuing N individual database queries to fetch child relations. Eager loading (JOIN or WHERE IN) fetches all children in 1 or 2 batched queries.",
    misconception_key: "Students assume ORMs automatically generate optimal queries. Iterating through parent objects in a loop triggers separate lazy-load queries for every single iteration.",
    core_concept: "N+1 causes severe database round-trip latency. Using eager loading instructs the ORM to execute a single JOIN or secondary `WHERE parent_id IN (...)` batch query."
  },

  // ==========================================
  // 7. SOFTWARE ENGINEERING (10 Questions)
  // ==========================================
  {
    id: "se-1",
    topic: "Software Engineering",
    type: "mcq",
    title: "Cohesion vs Coupling Design Goal",
    prompt: "In modular software architecture, what is the ideal relationship between module cohesion and coupling?",
    options: [
      "High cohesion within modules and low coupling between modules",
      "Low cohesion within modules and high coupling between modules",
      "High cohesion and high coupling simultaneously",
      "Zero cohesion and maximum global shared state"
    ],
    correct_answer: "High cohesion within modules and low coupling between modules",
    misconception_key: "Students often mix up cohesion and coupling, thinking high coupling means modules work well together. High coupling actually means tight, fragile dependencies that break across modules when one changes.",
    core_concept: "Cohesion measures how focused a single module's responsibilities are (high is good); coupling measures inter-module dependency strength (low is good for maintainability)."
  },
  {
    id: "se-2",
    topic: "Software Engineering",
    type: "mcq",
    title: "Black-Box vs White-Box Testing",
    prompt: "Which testing technique evaluates software behavior purely from functional specifications without inspecting internal source code?",
    options: [
      "Black-Box Testing (e.g., Equivalence Partitioning & Boundary Value Analysis)",
      "White-Box Testing (e.g., Branch and Path Coverage)",
      "Mutation Testing on AST nodes",
      "Static Control-Flow Graph Profiling"
    ],
    correct_answer: "Black-Box Testing (e.g., Equivalence Partitioning & Boundary Value Analysis)",
    misconception_key: "Students sometimes think Black-Box testing means testing without a test plan or only UI clicking. It is rigorous specification-based testing using equivalence classes and boundary values.",
    core_concept: "Black-Box testing treats the system as an opaque box verifying inputs vs expected outputs; White-Box testing inspects internal control paths, loops, and branches."
  },
  {
    id: "se-3",
    topic: "Software Engineering",
    type: "mcq",
    title: "Spiral Model Primary Focus",
    prompt: "What distinguishes Boehm's Spiral Model from the classic Waterfall SDLC model?",
    options: [
      "Explicit iterative risk analysis and prototyping in every cycle",
      "Eliminating all documentation and planning phases",
      "Deploying directly to production without verification",
      "Locking all requirements permanently before any design begins"
    ],
    correct_answer: "Explicit iterative risk analysis and prototyping in every cycle",
    misconception_key: "Students confuse the Spiral Model with simple Agile sprints. While both are iterative, the Spiral Model's defining quadrant in every loop is formal Risk Assessment and mitigation.",
    core_concept: "Each loop of the Spiral Model traverses four quadrants: Objectives, Risk Analysis & Prototyping, Engineering, and Planning next phase."
  },
  {
    id: "se-4",
    topic: "Software Engineering",
    type: "short_answer",
    title: "Regression Testing Purpose",
    prompt: "Explain what Regression Testing is and why teams automate it in CI/CD pipelines.",
    correct_answer: "Re-running existing tests after code changes or bug fixes to ensure previously working features have not broken unintentionally.",
    misconception_key: "Students often confuse regression testing with re-testing a single fixed bug. Regression testing verifies the rest of the unchanged system remains intact.",
    core_concept: "Any modification can introduce side effects in dependent modules. Automated regression suites catch unintended breakage immediately on every commit."
  },
  {
    id: "se-5",
    topic: "Software Engineering",
    type: "mcq",
    title: "Cyclomatic Complexity",
    prompt: "What does McCabe's Cyclomatic Complexity metric V(G) measure in a program function?",
    options: [
      "The number of linearly independent execution paths through the control flow graph",
      "The total number of lines of comments",
      "Big-O runtime memory consumption",
      "The number of external database tables queried"
    ],
    correct_answer: "The number of linearly independent execution paths through the control flow graph",
    misconception_key: "Students confuse Cyclomatic Complexity with Big-O time complexity. Cyclomatic Complexity measures structural branching complexity (if/else/loops) to estimate testability and bug risk.",
    core_concept: "Calculated as E - N + 2P (or decision points + 1), Cyclomatic Complexity indicates the minimum number of test cases required for full branch/path coverage."
  },
  {
    id: "se-6",
    topic: "Software Engineering",
    type: "mcq",
    title: "SRS Document Characteristics",
    prompt: "Which property is mandatory in a high-quality Software Requirements Specification (SRS)?",
    options: [
      "Unambiguous, verifiable, consistent, and traceable requirements",
      "Exact database SQL schema and UI hex color codes only",
      "Written exclusively after final deployment",
      "Vague marketing slogans to keep scope flexible"
    ],
    correct_answer: "Unambiguous, verifiable, consistent, and traceable requirements",
    misconception_key: "Students often confuse an SRS (what the system must do) with a Low-Level Design document (how classes and tables are coded).",
    core_concept: "An SRS (IEEE 830) captures functional and non-functional requirements clearly so both clients and QA engineers can objectively verify every requirement."
  },
  {
    id: "se-7",
    topic: "Software Engineering",
    type: "mcq",
    title: "Verification vs Validation",
    prompt: "Which statement accurately differentiates Verification from Validation in Software QA?",
    options: [
      "Verification checks 'Are we building the product right?'; Validation checks 'Are we building the right product?'",
      "Verification requires running the compiled app; Validation is code review only",
      "Validation happens before requirements exist",
      "They are identical terms for unit testing"
    ],
    correct_answer: "Verification checks 'Are we building the product right?'; Validation checks 'Are we building the right product?'",
    misconception_key: "Students frequently swap the two phrases or treat them as synonyms. Verification matches artifacts against specs (static/reviews), whereas Validation confirms real user needs are met (dynamic/UAT).",
    core_concept: "Verification ensures compliance with design specifications; Validation confirms the final software solves the user's actual business problem."
  },
  {
    id: "se-8",
    topic: "Software Engineering",
    type: "mcq",
    title: "Agile Scrum Artifacts",
    prompt: "In Scrum, who holds sole accountability for ordering and maximizing the value of the Product Backlog?",
    options: [
      "The Product Owner",
      "The Scrum Master",
      "The QA Automation Lead",
      "The Database Administrator"
    ],
    correct_answer: "The Product Owner",
    misconception_key: "Students frequently think the Scrum Master assigns tasks or prioritizes the backlog. The Scrum Master is a servant-leader coach who removes impediments; the Product Owner owns backlog priority.",
    core_concept: "Scrum separates responsibilities: Product Owner owns value/backlog priority, Developers own Sprint delivery, and Scrum Master facilitates the Scrum process."
  },
  {
    id: "se-9",
    topic: "Software Engineering",
    type: "short_answer",
    title: "Alpha vs Beta Testing",
    prompt: "Contrast Alpha Testing and Beta Testing in terms of environment and testers.",
    correct_answer: "Alpha testing is performed internally by staff/QA at the developer site in a controlled environment; Beta testing is conducted by real external end-users in their own real-world environments before general release.",
    misconception_key: "Students often think Alpha means automated unit testing and Beta means bug fixing. Both are acceptance-stage tests distinguished by who tests and where.",
    core_concept: "Alpha catches early usability and functional defects in-house; Beta validates real-world compatibility, scale, and user workflows across diverse external devices."
  },
  {
    id: "se-10",
    topic: "Software Engineering",
    type: "mcq",
    title: "COCOMO Cost Estimation",
    prompt: "What does the Constructive Cost Model (COCOMO) primarily estimate during software project planning?",
    options: [
      "Development effort (person-months), schedule duration, and staffing based on KLOC",
      "Network packet latency across routers",
      "SQL query execution time",
      "CPU clock cycle frequency"
    ],
    correct_answer: "Development effort (person-months), schedule duration, and staffing based on KLOC",
    misconception_key: "Students assume COCOMO counts agile story points. Classic COCOMO uses estimated Thousands of Lines of Code (KLOC) across Organic, Semi-detached, and Embedded modes.",
    core_concept: "COCOMO applies empirical exponential formulas Effort = a * (KLOC)^b to forecast software cost and timeline."
  },

  // ==========================================
  // 8. WEB PROGRAMMING (10 Questions)
  // ==========================================
  {
    id: "wp-1",
    topic: "Web Programming",
    type: "mcq",
    title: "CSS Specificity Hierarchy",
    prompt: "Which CSS selector has the highest specificity weight (excluding `!important`)?",
    options: [
      "Inline style attribute (`style=\"...\"`)",
      "ID selector (`#header`)",
      "Class selector (`.nav-link`)",
      "Element tag selector (`div`)"
    ],
    correct_answer: "Inline style attribute (`style=\"...\"`)",
    misconception_key: "Students often think an ID selector overrides inline styles, or that whichever rule appears later in the CSS file always wins regardless of selector weight.",
    core_concept: "CSS specificity follows a 4-tier weight hierarchy: Inline styles (1,0,0,0) > IDs (0,1,0,0) > Classes/Attributes/Pseudo-classes (0,0,1,0) > Elements (0,0,0,1)."
  },
  {
    id: "wp-2",
    topic: "Web Programming",
    type: "mcq",
    title: "DOM Event Delegation",
    prompt: "Why is Event Delegation attached to a parent container instead of binding click listeners to 500 individual `<li>` items?",
    options: [
      "Events bubble up to the parent, reducing memory usage and supporting dynamically added child elements",
      "Child elements cannot receive click events in HTML5",
      "It prevents CSS styles from re-rendering",
      "Event bubbling only works on `<button>` tags"
    ],
    correct_answer: "Events bubble up to the parent, reducing memory usage and supporting dynamically added child elements",
    misconception_key: "Students assume clicking a child only fires handlers directly attached to that child, forgetting the DOM Capture -> Target -> Bubble propagation phases.",
    core_concept: "Because DOM click events bubble upward through ancestors, a single listener on `<ul>` can inspect `event.target` to handle all current and future `<li>` children."
  },
  {
    id: "wp-3",
    topic: "Web Programming",
    type: "mcq",
    title: "HTML5 Semantic Elements",
    prompt: "What is the main advantage of using semantic HTML5 tags like `<article>`, `<nav>`, and `<main>` over generic `<div>` tags?",
    options: [
      "Better accessibility for screen readers, clearer document outline, and stronger SEO indexing",
      "Semantic tags automatically load CSS Flexbox styles",
      "`<div>` tags are deprecated in modern browsers",
      "Semantic tags execute JavaScript twice as fast"
    ],
    correct_answer: "Better accessibility for screen readers, clearer document outline, and stronger SEO indexing",
    misconception_key: "Students sometimes think `<section>` or `<nav>` has special visual styling or grid layout built in. Visually they behave like `<div>`, while conveying structural meaning to assistive tech and crawlers.",
    core_concept: "Semantic HTML communicates page landmark roles directly to browser accessibility trees and search engine bots without extra ARIA boilerplate."
  },
  {
    id: "wp-4",
    topic: "Web Programming",
    type: "code",
    title: "JavaScript Array Filter & Map",
    prompt: "Complete a JavaScript snippet using `.filter()` and `.map()` to square only the even numbers in `[1, 2, 3, 4]`.",
    code_snippet: "const nums = [1, 2, 3, 4];\nconst result = nums.filter(n => n % 2 === 0).map(n => n * n);\nconsole.log(result);",
    correct_answer: "nums.filter(n => n % 2 === 0).map(n => n * n)",
    misconception_key: "Students often map first and accidentally keep odd numbers as undefined or forget that filter expects a boolean predicate while map transforms each surviving element.",
    core_concept: "Chaining `.filter()` before `.map()` isolates matching elements first and applies an immutable 1-to-1 transformation without mutating the original array."
  },
  {
    id: "wp-5",
    topic: "Web Programming",
    type: "mcq",
    title: "CSS Flexbox vs Grid",
    prompt: "When is CSS Grid generally a better fit than CSS Flexbox?",
    options: [
      "When designing a two-dimensional layout controlling both rows and columns simultaneously",
      "When aligning three icon buttons in a single horizontal navbar row",
      "When styling text underline thickness",
      "Flexbox cannot wrap items onto new lines"
    ],
    correct_answer: "When designing a two-dimensional layout controlling both rows and columns simultaneously",
    misconception_key: "Students think CSS Grid replaces Flexbox completely. Flexbox excels at 1D content-driven alignment along a single axis, while Grid excels at 2D page and card matrices.",
    core_concept: "Flexbox is one-dimensional (row OR column); CSS Grid is two-dimensional (rows AND columns together)."
  },
  {
    id: "wp-6",
    topic: "Web Programming",
    type: "short_answer",
    title: "JavaScript `==` vs `===`",
    prompt: "Explain why `0 == ''` evaluates to `true` in JavaScript while `0 === ''` evaluates to `false`.",
    correct_answer: "The loose equality operator `==` performs implicit type coercion converting operands to numbers before comparing, whereas strict equality `===` checks both value and data type without coercion.",
    misconception_key: "Students think `==` only ignores whitespace or case. In reality, `==` applies complex abstract equality coercion rules that cause subtle bugs like `false == '0'` being true.",
    core_concept: "Always prefer strict equality (`===` and `!==`) in JavaScript so values of different types never coerce unexpectedly."
  },
  {
    id: "wp-7",
    topic: "Web Programming",
    type: "mcq",
    title: "HTTP GET vs POST Form Submission",
    prompt: "Why should login credentials never be submitted via an HTML form with `method=\"GET\"`?",
    options: [
      "GET appends form fields directly into the URL query string, exposing passwords in browser history and server logs",
      "GET requests cannot transmit ASCII characters",
      "POST automatically encrypts payloads without HTTPS",
      "Browsers reject `<input type='password'>` inside GET forms"
    ],
    correct_answer: "GET appends form fields directly into the URL query string, exposing passwords in browser history and server logs",
    misconception_key: "Students sometimes think POST alone encrypts data. POST moves sensitive fields into the request body out of URLs/history, while HTTPS/TLS provides actual transport encryption.",
    core_concept: "GET parameters live in the URL (cached, bookmarked, logged); sensitive or state-changing submissions must use POST over HTTPS."
  },
  {
    id: "wp-8",
    topic: "Web Programming",
    type: "mcq",
    title: "Async/Await & Event Loop",
    prompt: "In JavaScript, what does the `await` keyword do inside an `async` function?",
    options: [
      "Pauses execution of that async function until the Promise settles without blocking the browser main thread",
      "Freezes the entire browser UI thread synchronously until network I/O finishes",
      "Spawns a separate OS kernel thread per line of code",
      "Converts synchronous loops into WebSockets"
    ],
    correct_answer: "Pauses execution of that async function until the Promise settles without blocking the browser main thread",
    misconception_key: "Students assume `await` blocks the whole single-threaded JS runtime like `sleep()`. Instead, it yields control back to the Event Loop so clicks, animations, and other tasks keep running.",
    core_concept: "`async/await` is syntactic sugar over Promises and microtasks, allowing asynchronous code to read sequentially while remaining non-blocking."
  },
  {
    id: "wp-9",
    topic: "Web Programming",
    type: "mcq",
    title: "Session Management in Server-Side Web Apps",
    prompt: "How do server-side web languages (like PHP or Node/Express) remember a logged-in user across stateless HTTP requests?",
    options: [
      "The server stores session data on the backend and sends a unique Session ID token inside a browser cookie",
      "HTTP keeps a permanent physical wire open for weeks per user",
      "The browser stores the entire database inside HTML comments",
      "IP addresses never change across mobile networks"
    ],
    correct_answer: "The server stores session data on the backend and sends a unique Session ID token inside a browser cookie",
    misconception_key: "Students think HTTP remembers users automatically, or rely on client IP alone (which breaks on shared Wi-Fi/NAT and mobile roaming).",
    core_concept: "HTTP is stateless; session cookies carry an opaque session identifier that maps back to server-side user state on every request."
  },
  {
    id: "wp-10",
    topic: "Web Programming",
    type: "short_answer",
    title: "AJAX / Fetch API Benefit",
    prompt: "How did `fetch()` / AJAX transform web applications compared to traditional multi-page form reloads?",
    correct_answer: "It allows JavaScript to send asynchronous background HTTP requests and update only specific parts of the DOM without reloading the entire HTML page.",
    misconception_key: "Students sometimes think AJAX is a separate programming language or database protocol. It simply uses standard HTTP asynchronously from browser JavaScript.",
    core_concept: "Asynchronous client-server JSON exchange enables responsive Single-Page Applications (SPAs) with smooth partial UI updates."
  },

  // ==========================================
  // 9. DATA ANALYTICS (10 Questions)
  // ==========================================
  {
    id: "da-1",
    topic: "Data Analytics",
    type: "mcq",
    title: "Types of Data Analytics",
    prompt: "Which category of analytics answers the question 'What action should we take next to achieve the best outcome?'",
    options: [
      "Prescriptive Analytics",
      "Descriptive Analytics",
      "Diagnostic Analytics",
      "Exploratory Summary Statistics"
    ],
    correct_answer: "Prescriptive Analytics",
    misconception_key: "Students frequently confuse Predictive analytics (forecasting what WILL happen) with Prescriptive analytics (recommending optimal actions/decisions using optimization or simulation).",
    core_concept: "The 4 analytics stages progress from Descriptive (what happened) -> Diagnostic (why it happened) -> Predictive (what will happen) -> Prescriptive (what should we do)."
  },
  {
    id: "da-2",
    topic: "Data Analytics",
    type: "mcq",
    title: "Mean vs Median with Outliers",
    prompt: "When analyzing household income data containing a few billionaires (extreme right-skewed outliers), which measure of central tendency best represents a typical household?",
    options: [
      "Median, because it is resistant to extreme outliers",
      "Arithmetic Mean, because it weights extreme values heavily",
      "Range, because it subtracts min from max",
      "Standard Deviation"
    ],
    correct_answer: "Median, because it is resistant to extreme outliers",
    misconception_key: "Students default to the Mean for every dataset. Extreme outliers pull the Mean sharply toward the tail, misrepresenting the typical middle observation.",
    core_concept: "The Median (50th percentile) depends only on rank order, making it robust against skewed distributions and extreme outliers."
  },
  {
    id: "da-3",
    topic: "Data Analytics",
    type: "mcq",
    title: "ETL vs ELT Pipeline Order",
    prompt: "What is the key architectural difference between ETL and modern cloud ELT pipelines?",
    options: [
      "ELT loads raw data into the cloud data warehouse first and transforms it inside the warehouse; ETL transforms on a staging server before loading",
      "ETL does not extract data from source systems",
      "ELT cannot store structured tables",
      "ETL only runs on Excel spreadsheets"
    ],
    correct_answer: "ELT loads raw data into the cloud data warehouse first and transforms it inside the warehouse; ETL transforms on a staging server before loading",
    misconception_key: "Students often think ETL and ELT are interchangeable acronyms. Modern warehouses (BigQuery, Snowflake) have massive SQL compute, making Load-then-Transform (ELT) faster and more flexible.",
    core_concept: "ETL (Extract-Transform-Load) cleans/reshapes prior to target insertion; ELT (Extract-Load-Transform) leverages scalable warehouse compute after ingestion."
  },
  {
    id: "da-4",
    topic: "Data Analytics",
    type: "short_answer",
    title: "Correlation vs Causation",
    prompt: "Ice cream sales and drowning incidents rise together in summer. Explain why concluding 'ice cream causes drowning' is an analytical fallacy.",
    correct_answer: "Correlation does not imply causation. Both variables are driven by a hidden confounding variable: hot summer weather.",
    misconception_key: "Students see a high Pearson correlation coefficient (r near +1) and immediately claim one metric drives the other, ignoring confounding variables.",
    core_concept: "Observational correlation measures co-movement only; proving causation requires controlled experiments (like A/B testing) or causal inference controlling for confounders."
  },
  {
    id: "da-5",
    topic: "Data Analytics",
    type: "mcq",
    title: "Precision vs Recall in Imbalanced Data",
    prompt: "In medical cancer screening where missing a sick patient (False Negative) is far worse than a follow-up re-test, which metric should be prioritized?",
    options: [
      "High Recall (Sensitivity)",
      "Raw Classification Accuracy alone",
      "True Negative count only",
      "Lowest possible model runtime"
    ],
    correct_answer: "High Recall (Sensitivity)",
    misconception_key: "Students rely on overall Accuracy. On 99% healthy datasets, a model predicting 'healthy' for everyone gets 99% accuracy while achieving 0% Recall on actual patients.",
    core_concept: "Recall = TP / (TP + FN) measures how many actual positive cases were successfully caught, minimizing dangerous False Negatives."
  },
  {
    id: "da-6",
    topic: "Data Analytics",
    type: "mcq",
    title: "Feature Scaling: Normalization vs Standardization",
    prompt: "Why do distance-based algorithms like K-Means Clustering and KNN require feature scaling before training?",
    options: [
      "Features with larger numerical ranges (e.g., Salary in thousands vs Age in years) otherwise dominate Euclidean distance calculations",
      "K-Means cannot read floating-point numbers",
      "Scaling automatically removes all missing NULL values",
      "Scaling converts categorical strings into SQL joins"
    ],
    correct_answer: "Features with larger numerical ranges (e.g., Salary in thousands vs Age in years) otherwise dominate Euclidean distance calculations",
    misconception_key: "Students assume algorithms inspect units automatically. Distance formulas treat a 10,000 change in salary as 10,000x more important than a 1-year change in age unless scaled.",
    core_concept: "Min-Max Normalization ([0,1]) and Z-score Standardization (mean 0, std 1) place all numeric features on comparable scales."
  },
  {
    id: "da-7",
    topic: "Data Analytics",
    type: "mcq",
    title: "Supervised vs Unsupervised Learning",
    prompt: "Segmenting e-commerce shoppers into behavioral clusters when no pre-labeled customer categories exist is an example of:",
    options: [
      "Unsupervised Learning (Clustering)",
      "Supervised Binary Classification",
      "Linear Regression Forecasting",
      "SQL Referential Integrity"
    ],
    correct_answer: "Unsupervised Learning (Clustering)",
    misconception_key: "Students confuse Classification (predicting known target labels) with Clustering (discovering natural groupings in unlabeled data).",
    core_concept: "Supervised learning trains on labeled (X, y) pairs; Unsupervised learning uncovers hidden patterns or clusters from input features X alone."
  },
  {
    id: "da-8",
    topic: "Data Analytics",
    type: "mcq",
    title: "Choosing the Right Data Visualization",
    prompt: "Which chart type is most effective for visualizing the trend of daily active users over 12 consecutive months?",
    options: [
      "Line Chart",
      "Pie Chart with 365 slices",
      "3D Exploded Donut Chart",
      "Scatter Plot without axis order"
    ],
    correct_answer: "Line Chart",
    misconception_key: "Students often overuse Pie Charts for time-series or high-cardinality comparisons, making chronological trends and small differences impossible to read.",
    core_concept: "Line charts encode continuous time progression clearly along the X-axis, highlighting slope, seasonality, and inflection points."
  },
  {
    id: "da-9",
    topic: "Data Analytics",
    type: "short_answer",
    title: "SQL `WHERE` vs `HAVING` in Analytics",
    prompt: "When writing an analytical SQL aggregation query, explain the difference between `WHERE` and `HAVING`.",
    correct_answer: "`WHERE` filters individual raw rows before grouping (`GROUP BY`), whereas `HAVING` filters aggregated group results (such as `SUM(sales) > 1000`) after grouping.",
    misconception_key: "Students often try to put aggregate functions like `WHERE COUNT(*) > 5` inside a WHERE clause, causing SQL syntax errors because aggregates do not exist yet before grouping.",
    core_concept: "SQL execution order runs `FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY`."
  },
  {
    id: "da-10",
    topic: "Data Analytics",
    type: "mcq",
    title: "Handling Missing Values & Data Quality",
    prompt: "If 2% of rows in a numeric sensor column are missing (`NaN`) and values are skewed, what is a clean, non-destructive strategy?",
    options: [
      "Impute missing entries with the column median and optionally add a missing-indicator flag",
      "Replace every NaN with zero silently without checking domain impact",
      "Drop the entire column immediately",
      "Copy the target label into the missing feature"
    ],
    correct_answer: "Impute missing entries with the column median and optionally add a missing-indicator flag",
    misconception_key: "Students often fill missing values with `0`, which severely distorts averages and tricks models when `0` has real physical meaning (like 0°C or 0 income).",
    core_concept: "Median imputation preserves dataset size while resisting skew, and a missingness indicator preserves signal if missingness itself is informative."
  },

  // ==========================================
  // 10. CRYPTOGRAPHY & NETWORK SECURITY (10 Questions)
  // ==========================================
  {
    id: "crypto-1",
    topic: "Cryptography & Network Security",
    type: "mcq",
    title: "Symmetric vs Asymmetric Encryption",
    prompt: "How do modern HTTPS/TLS connections combine symmetric (AES) and asymmetric (RSA/ECC) cryptography?",
    options: [
      "Asymmetric cryptography securely exchanges/establishes a shared session key, then fast symmetric AES encrypts the bulk data stream",
      "Asymmetric RSA encrypts every video frame directly because it is faster than AES",
      "Symmetric encryption uses a public key to encrypt and a private key to decrypt",
      "TLS disables encryption after the initial TCP SYN packet"
    ],
    correct_answer: "Asymmetric cryptography securely exchanges/establishes a shared session key, then fast symmetric AES encrypts the bulk data stream",
    misconception_key: "Students often assume HTTPS uses RSA for the entire webpage payload. Asymmetric math is orders of magnitude slower than AES, so it is only used during the handshake for authentication and key exchange.",
    core_concept: "Hybrid cryptosystems pair asymmetric public-key agreement (solving key distribution) with symmetric ciphers like AES-GCM (delivering high-speed confidentiality and integrity)."
  },
  {
    id: "crypto-2",
    topic: "Cryptography & Network Security",
    type: "mcq",
    title: "Hashing vs Encryption",
    prompt: "Why are user passwords stored using cryptographic hash functions (e.g., Argon2, bcrypt) rather than AES encryption?",
    options: [
      "Cryptographic hashing is a one-way function; even if the database leaks, original passwords cannot be decrypted back",
      "Hashes are shorter than 4 characters",
      "AES cannot encrypt alphabetical strings",
      "Hashing automatically verifies user emails"
    ],
    correct_answer: "Cryptographic hashing is a one-way function; even if the database leaks, original passwords cannot be decrypted back",
    misconception_key: "Students frequently use 'encrypting passwords' and 'hashing passwords' interchangeably. Encryption is two-way (reversible with a key); hashing is one-way.",
    core_concept: "Authentication only needs to verify whether `hash(input) == storedHash`, eliminating any need for the server to recover plaintext passwords."
  },
  {
    id: "crypto-3",
    topic: "Cryptography & Network Security",
    type: "short_answer",
    title: "Salting Passwords Against Rainbow Tables",
    prompt: "What is a cryptographic 'salt' and how does it defeat Rainbow Table attacks?",
    correct_answer: "A unique random value appended to each user's password before hashing, ensuring identical passwords produce completely different hashes so precomputed Rainbow Tables cannot match them.",
    misconception_key: "Students think a single hardcoded application-wide secret string is enough. Per-user random salts prevent attackers from cracking multiple identical passwords at once or using precomputed hash tables.",
    core_concept: "Unique per-user salts force an attacker to brute-force every individual account separately rather than querying precomputed digest lookups."
  },
  {
    id: "crypto-4",
    topic: "Cryptography & Network Security",
    type: "mcq",
    title: "Digital Signature Key Usage",
    prompt: "When Alice creates a Digital Signature for a software update package, which key signs the hash and which key verifies it?",
    options: [
      "Alice signs with her Private Key; recipients verify with Alice's Public Key",
      "Alice signs with her Public Key; recipients verify with Alice's Private Key",
      "Both sides share Alice's Private Key",
      "Digital signatures do not use hashing"
    ],
    correct_answer: "Alice signs with her Private Key; recipients verify with Alice's Public Key",
    misconception_key: "Students apply confidentiality rules to signatures and invert the keys. Confidentiality encrypts with the recipient's Public Key; Authenticity/Non-repudiation signs with the sender's Private Key.",
    core_concept: "Only Alice holds her Private Key, proving authorship and integrity (via hash verification) to anyone holding her Public Key."
  },
  {
    id: "crypto-5",
    topic: "Cryptography & Network Security",
    type: "mcq",
    title: "Diffie-Hellman Key Exchange",
    prompt: "What remarkable problem does the Diffie-Hellman protocol solve over an insecure public network?",
    options: [
      "Two parties derive an identical shared secret key even while an eavesdropper observes all exchanged messages",
      "It compresses large files by 90%",
      "It prevents DDoS traffic floods on firewalls",
      "It guarantees user passwords are never forgotten"
    ],
    correct_answer: "Two parties derive an identical shared secret key even while an eavesdropper observes all exchanged messages",
    misconception_key: "Students sometimes think Diffie-Hellman encrypts messages or provides identity verification by itself. Pure Diffie-Hellman establishes a shared secret but needs signatures/certificates to stop Man-in-the-Middle attacks.",
    core_concept: "Based on the hardness of the Discrete Logarithm Problem, Alice and Bob mix public generators with private exponents to arrive at the same shared secret `g^(ab) mod p`."
  },
  {
    id: "crypto-6",
    topic: "Cryptography & Network Security",
    type: "mcq",
    title: "CIA Triad in Information Security",
    prompt: "In the CIA Triad of cybersecurity, what does 'Integrity' specifically guarantee?",
    options: [
      "Data has not been altered or tampered with in transit or at rest by unauthorized parties",
      "Only authorized users can read the encrypted plaintext",
      "Servers stay online with 99.99% uptime",
      "All source code is open-source"
    ],
    correct_answer: "Data has not been altered or tampered with in transit or at rest by unauthorized parties",
    misconception_key: "Students mix up Confidentiality (preventing unauthorized reading) with Integrity (detecting unauthorized modification, ensured via MACs/HMACs/hashes).",
    core_concept: "Confidentiality = secrecy (encryption); Integrity = accuracy/tamper-detection (HMAC/hashes); Availability = reliable access."
  },
  {
    id: "crypto-7",
    topic: "Cryptography & Network Security",
    type: "mcq",
    title: "Caesar Cipher Weakness",
    prompt: "Why is a classic Caesar Shift Cipher insecure even against manual cryptanalysis?",
    options: [
      "Its keyspace has only 25 non-trivial shifts and preserves plaintext letter frequencies",
      "It requires quantum computers to compute",
      "It produces infinite-length ciphertexts",
      "It cannot encrypt vowels"
    ],
    correct_answer: "Its keyspace has only 25 non-trivial shifts and preserves plaintext letter frequencies",
    misconception_key: "Students sometimes underestimate how small 26 alphabet shifts are—an attacker can try every shift in seconds or inspect letter frequency distributions like 'E' and 'T'.",
    core_concept: "Modern ciphers require huge keyspaces (e.g., 128-bit or 256-bit) plus confusion and diffusion to erase statistical patterns."
  },
  {
    id: "crypto-8",
    topic: "Cryptography & Network Security",
    type: "mcq",
    title: "Man-in-the-Middle (MITM) Prevention via PKI",
    prompt: "How do Certificate Authorities (CAs) inside Public Key Infrastructure (PKI) protect browsers from Man-in-the-Middle impersonation?",
    options: [
      "Trusted CAs cryptographically sign digital certificates binding a website's domain name to its authentic Public Key",
      "CAs store every user's credit card PIN",
      "CAs disable DNS lookups completely",
      "Browsers guess server keys using random seeds"
    ],
    correct_answer: "Trusted CAs cryptographically sign digital certificates binding a website's domain name to its authentic Public Key",
    misconception_key: "Students think HTTPS padlock icons simply mean a site is encrypted. Without CA signature verification, an attacker could intercept the connection with their own public key.",
    core_concept: "Root CAs pre-installed in OS/browsers verify a server's certificate chain, guaranteeing you are talking to the legitimate domain owner."
  },
  {
    id: "crypto-9",
    topic: "Cryptography & Network Security",
    type: "short_answer",
    title: "Avalanche Effect in SHA-256",
    prompt: "Define the 'Avalanche Effect' in cryptographic hash functions like SHA-256.",
    correct_answer: "Flipping a single bit in the input message causes roughly 50% of the output hash bits to change unpredictably, hiding any correlation between similar inputs.",
    misconception_key: "Students sometimes imagine changing one character in a file only alters the last few bytes of its SHA-256 checksum. Good hash functions diffuse every input bit across the entire digest.",
    core_concept: "The Avalanche Effect ensures attackers cannot infer input similarity or proximity by comparing output digests."
  },
  {
    id: "crypto-10",
    topic: "Cryptography & Network Security",
    type: "mcq",
    title: "RSA Mathematical Hardness",
    prompt: "Upon which mathematical hard problem does the security of RSA public-key encryption fundamentally rely?",
    options: [
      "The difficulty of factoring the product of two very large prime numbers",
      "Sorting an array of N integers in O(N log N)",
      "Finding the shortest path in an unweighted graph",
      "Computing the parity bit of an 8-bit byte"
    ],
    correct_answer: "The difficulty of factoring the product of two very large prime numbers",
    misconception_key: "Students confuse RSA (Integer Factorization) with Diffie-Hellman/ECC (Discrete Logarithm Problem).",
    core_concept: "Multiplying two large primes `p * q = n` is trivial, whereas factoring `n` back into `p` and `q` is computationally infeasible for classical computers at 2048+ bits."
  },

  // ==========================================
  // 11. COMPUTER ORGANIZATION & ARCHITECTURE (10 Questions - BCA Core)
  // ==========================================
  {
    id: "coa-1",
    topic: "Computer Organization & Architecture",
    type: "mcq",
    title: "Von Neumann vs Harvard Architecture",
    prompt: "What is the primary architectural difference between Von Neumann and Harvard computer architectures?",
    options: [
      "Von Neumann shares a single memory and bus for both instructions and data; Harvard uses separate memories and buses",
      "Von Neumann CPUs have no ALU",
      "Harvard architecture cannot execute conditional branches",
      "Von Neumann machines only process analog signals"
    ],
    correct_answer: "Von Neumann shares a single memory and bus for both instructions and data; Harvard uses separate memories and buses",
    misconception_key: "Students often forget why the 'Von Neumann Bottleneck' occurs: because instructions and data compete for the exact same memory bus simultaneously.",
    core_concept: "Harvard architecture allows simultaneous instruction fetch and data access over independent buses (widely used in microcontrollers and split L1 CPU caches)."
  },
  {
    id: "coa-2",
    topic: "Computer Organization & Architecture",
    type: "mcq",
    title: "CPU Instruction Cycle",
    prompt: "Which sequence correctly describes the fundamental CPU instruction execution cycle?",
    options: [
      "Fetch -> Decode -> Execute",
      "Compile -> Link -> Boot",
      "Interrupt -> Swap -> Format",
      "Cache -> Hash -> Store"
    ],
    correct_answer: "Fetch -> Decode -> Execute",
    misconception_key: "Students mix up compiler phases (Lexing/Parsing/Codegen) with hardware CPU cycle stages driven by the Program Counter (PC) and Instruction Register (IR).",
    core_concept: "The Control Unit fetches the instruction pointed to by PC into IR, decodes the opcode, and triggers the ALU/registers to execute it."
  },
  {
    id: "coa-3",
    topic: "Computer Organization & Architecture",
    type: "mcq",
    title: "Two's Complement Representation",
    prompt: "Why do modern CPUs represent signed integers using Two's Complement instead of Sign-Magnitude?",
    options: [
      "Two's Complement has a single unique representation for zero and allows addition/subtraction with the same adder hardware",
      "Sign-Magnitude cannot represent negative numbers",
      "Two's Complement doubles the bit width of a byte to 16 bits",
      "Two's Complement eliminates binary arithmetic entirely"
    ],
    correct_answer: "Two's Complement has a single unique representation for zero and allows addition/subtraction with the same adder hardware",
    misconception_key: "Students forget that Sign-Magnitude and One's Complement both suffer from two zeros (+0 and -0), complicating equality checks and adder circuits.",
    core_concept: "In N-bit Two's Complement, range is `[-2^(N-1), 2^(N-1) - 1]`, zero is unique, and `A - B` simply adds `A + (~B + 1)`."
  },
  {
    id: "coa-4",
    topic: "Computer Organization & Architecture",
    type: "short_answer",
    title: "CPU Cache Locality of Reference",
    prompt: "Explain Temporal Locality and Spatial Locality in CPU cache design.",
    correct_answer: "Temporal locality means recently accessed memory addresses are likely to be accessed again soon; Spatial locality means memory addresses physically near a recently accessed address are likely to be accessed soon.",
    misconception_key: "Students often think CPU caches work simply because SRAM is bigger than RAM. Caches are tiny, so their high hit rate relies entirely on temporal and spatial locality.",
    core_concept: "Caches retain recently used lines (temporal) and prefetch contiguous 64-byte cache lines (spatial) to bridge the CPU-DRAM speed gap."
  },
  {
    id: "coa-5",
    topic: "Computer Organization & Architecture",
    type: "mcq",
    title: "RISC vs CISC Design Philosophy",
    prompt: "Which characteristic defines Reduced Instruction Set Computer (RISC) architectures like ARM?",
    options: [
      "Fixed-length simple instructions, load/store memory model, and large uniform register sets enabling efficient pipelining",
      "Variable-length instructions performing multi-step memory-to-memory operations in one instruction",
      "Eliminating hardware registers completely",
      "Running only interpreted Python bytecode"
    ],
    correct_answer: "Fixed-length simple instructions, load/store memory model, and large uniform register sets enabling efficient pipelining",
    misconception_key: "Students assume RISC means the CPU can solve fewer problems. RISC achieves higher throughput and lower power by executing uniform, single-cycle pipelineable instructions.",
    core_concept: "RISC simplifies decoding and restricts memory access to explicit Load/Store instructions, making deep pipelining straightforward."
  },
  {
    id: "coa-6",
    topic: "Computer Organization & Architecture",
    type: "mcq",
    title: "Direct Memory Access (DMA)",
    prompt: "What performance problem does a DMA (Direct Memory Access) controller solve?",
    options: [
      "It transfers bulk data directly between I/O devices and RAM without tying up the CPU for every byte",
      "It doubles CPU L1 cache capacity",
      "It replaces the operating system scheduler",
      "It converts HTTP packets into Assembly"
    ],
    correct_answer: "It transfers bulk data directly between I/O devices and RAM without tying up the CPU for every byte",
    misconception_key: "Students assume the CPU must manually copy every disk block byte-by-byte. With DMA, the CPU initializes the transfer and gets interrupted only once completion finishes.",
    core_concept: "DMA offloads high-volume I/O bus transfers from the processor, freeing CPU cycles for computation."
  },
  {
    id: "coa-7",
    topic: "Computer Organization & Architecture",
    type: "mcq",
    title: "Instruction Pipelining Hazards",
    prompt: "When instruction I2 needs the register result produced by instruction I1 which has not finished writing back yet, what hazard occurs?",
    options: [
      "Data Hazard (Read-After-Write / RAW)",
      "Page Table Thrashing",
      "DNS Resolution Timeout",
      "SQL Deadlock"
    ],
    correct_answer: "Data Hazard (Read-After-Write / RAW)",
    misconception_key: "Students confuse Data Hazards (register value dependencies) with Control Hazards (conditional branch mispredictions) and Structural Hazards (hardware unit contention).",
    core_concept: "CPU pipelines mitigate RAW Data Hazards using operand forwarding (bypassing) or inserting pipeline stall bubbles."
  },
  {
    id: "coa-8",
    topic: "Computer Organization & Architecture",
    type: "mcq",
    title: "Combinational Logic: Half Adder",
    prompt: "Which two basic logic gates construct a 1-bit Half Adder producing Sum and Carry outputs?",
    options: [
      "XOR gate for Sum and AND gate for Carry",
      "OR gate for Sum and NAND gate for Carry",
      "NOT gate for Sum and NOR gate for Carry",
      "AND gate for Sum and XOR gate for Carry"
    ],
    correct_answer: "XOR gate for Sum and AND gate for Carry",
    misconception_key: "Students often think an OR gate gives the Sum bit (`1 + 1`), forgetting that in binary `1 + 1 = 10`, so Sum is `0` (XOR) and Carry is `1` (AND).",
    core_concept: "Half Adder: `Sum = A XOR B`, `Carry = A AND B`. Full Adder chains two Half Adders plus an OR gate to include Carry-In."
  },
  {
    id: "coa-9",
    topic: "Computer Organization & Architecture",
    type: "short_answer",
    title: "Register vs RAM Speed Hierarchy",
    prompt: "Order these memory tiers from fastest (smallest) to slowest (largest): L2 Cache, CPU Registers, SSD/NVMe, Main RAM.",
    correct_answer: "CPU Registers -> L2 Cache -> Main RAM -> SSD/NVMe",
    misconception_key: "Students sometimes place Cache ahead of CPU Registers, forgetting that registers live directly inside the execution core and operate within the same clock cycle.",
    core_concept: "The memory hierarchy trades off speed and cost per byte against storage capacity from sub-nanosecond registers down to persistent SSDs."
  },
  {
    id: "coa-10",
    topic: "Computer Organization & Architecture",
    type: "mcq",
    title: "CPU Interrupt Mechanism",
    prompt: "Before jumping to an Interrupt Service Routine (ISR), what must the CPU save onto the stack or registers?",
    options: [
      "The current Program Counter (return address) and processor status flags",
      "The entire hard drive partition table",
      "All uninstalled application binaries",
      "The monitor's pixel buffer"
    ],
    correct_answer: "The current Program Counter (return address) and processor status flags",
    misconception_key: "Students overlook saving CPU context/PC, without which the processor could never resume the interrupted program from the exact instruction where it paused.",
    core_concept: "Interrupt handling saves execution state (PC/PSW), runs the kernel ISR, and restores state via `IRET`."
  },

  // ==========================================
  // 12. PROGRAMMING IN C & PYTHON (10 Questions - BCA Core)
  // ==========================================
  {
    id: "cp-1",
    topic: "Programming in C & Python",
    type: "mcq",
    title: "C Pointers & Call by Reference",
    prompt: "Why does a `swap(int a, int b)` function in C fail to swap the caller's original variables unless pointers (`int *a, int *b`) are passed?",
    options: [
      "C passes arguments by value, so the function only modifies local copies on its stack frame",
      "C functions cannot accept two integer arguments",
      "Integers in C are always immutable constants",
      "The `swap` keyword is reserved by the C preprocessor"
    ],
    correct_answer: "C passes arguments by value, so the function only modifies local copies on its stack frame",
    misconception_key: "Students see parameter names matching variable names (`a`, `b`) and assume they reference the same memory. Passing addresses (`&x, &y`) and dereferencing (`*a`) mutates the caller's memory.",
    core_concept: "Pass-by-value copies values into new stack variables; passing pointers supplies memory addresses so dereferencing updates the original storage."
  },
  {
    id: "cp-2",
    topic: "Programming in C & Python",
    type: "mcq",
    title: "C Dynamic Memory: `malloc` vs `calloc`",
    prompt: "What is the key behavioral difference between `malloc()` and `calloc()` in C?",
    options: [
      "`calloc()` takes count and element size and zero-initializes the allocated memory, whereas `malloc()` leaves garbage values",
      "`malloc()` allocates on the stack while `calloc()` allocates on the heap",
      "`calloc()` automatically frees memory without calling `free()`",
      "`malloc()` only works for `char` strings"
    ],
    correct_answer: "`calloc()` takes count and element size and zero-initializes the allocated memory, whereas `malloc()` leaves garbage values",
    misconception_key: "Students assume `malloc()` returns zeroed memory like Java/Python objects. Reading uninitialized `malloc` buffers causes undefined behavior.",
    core_concept: "Both allocate heap blocks requiring `free()`, but `calloc(n, size)` zeroes all bytes whereas `malloc(n * size)` leaves prior memory contents intact."
  },
  {
    id: "cp-3",
    topic: "Programming in C & Python",
    type: "mcq",
    title: "C `struct` vs `union` Memory Allocation",
    prompt: "Suppose a `struct` and a `union` both declare an `int` (4 bytes), a `double` (8 bytes), and a `char` (1 byte). How does their memory layout differ?",
    options: [
      "The `struct` allocates separate space for every member (~16+ bytes with padding); the `union` shares one block sized to its largest member (8 bytes)",
      "Both allocate 8 bytes total",
      "A `union` stores all fields simultaneously without overwriting",
      "A `struct` cannot contain a `double`"
    ],
    correct_answer: "The `struct` allocates separate space for every member (~16+ bytes with padding); the `union` shares one block sized to its largest member (8 bytes)",
    misconception_key: "Students think `union` holds multiple members at once. Because union members overlap at offset 0, writing one field overwrites the others.",
    core_concept: "A `struct` stores independent members side-by-side; a `union` overlays all members on the same memory address, holding one active value at a time."
  },
  {
    id: "cp-4",
    topic: "Programming in C & Python",
    type: "mcq",
    title: "Python Mutable Default Argument Trap",
    prompt: "In Python, why is writing `def add_item(item, box=[]):` considered a classic bug?",
    options: [
      "The default list `[]` is created once at function definition time and shared across every subsequent call",
      "Python raises a SyntaxError on empty lists",
      "Lists in Python are immutable and cannot append items",
      "Default arguments are deleted after the first call"
    ],
    correct_answer: "The default list `[]` is created once at function definition time and shared across every subsequent call",
    misconception_key: "Students assume Python evaluates `box=[]` fresh on every function call. It binds the same list object once when `def` executes; use `box=None` and initialize inside the function.",
    core_concept: "Python evaluates default parameter expressions once at function definition time, so mutable defaults retain mutations across calls."
  },
  {
    id: "cp-5",
    topic: "Programming in C & Python",
    type: "short_answer",
    title: "Python `list` vs `tuple`",
    prompt: "State the key difference between a Python `list` and a `tuple`, and explain when a `tuple` is required as a dictionary key.",
    correct_answer: "Lists are mutable (can be modified in-place) and unhashable; tuples are immutable and hashable (when containing hashable elements), so tuples can serve as dictionary keys or set elements whereas lists cannot.",
    misconception_key: "Students often think lists and tuples differ only in brackets `[]` vs `()`. Mutability determines whether an object has a stable hash value for dicts/sets.",
    core_concept: "Immutability makes tuples hashable and safe for fixed composite keys like `(row, col)` coordinates."
  },
  {
    id: "cp-6",
    topic: "Programming in C & Python",
    type: "mcq",
    title: "C Null-Terminated Strings",
    prompt: "How many bytes minimum must a C `char` array have to safely store the string `\"BCA\"`?",
    options: [
      "4 bytes (3 characters + 1 null terminator `'\\0'`)",
      "3 bytes (`'B'`, `'C'`, `'A'` only)",
      "2 bytes",
      "8 bytes minimum"
    ],
    correct_answer: "4 bytes (3 characters + 1 null terminator `'\\0'`)",
    misconception_key: "Students allocate `char s[3] = \"BCA\";`, omitting room for `'\\0'`, which causes `strlen` and `printf` to read past the buffer into adjacent memory.",
    core_concept: "C strings are terminated by the sentinel null byte `'\\0'` (ASCII 0), requiring `length + 1` bytes of storage."
  },
  {
    id: "cp-7",
    topic: "Programming in C & Python",
    type: "code",
    title: "Recursive Factorial Base Case",
    prompt: "Write/run a recursive `factorial(n)` function in the sandbox and log `factorial(5)`.",
    code_snippet: "function factorial(n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}\nconsole.log(factorial(5));",
    correct_answer: "if (n <= 1) return 1",
    misconception_key: "Students frequently omit or miswrite the base case (`n <= 1`), causing infinite recursion until the call stack overflows.",
    core_concept: "Every recursive function requires a terminating base case and a smaller subproblem call that strictly converges toward that base case."
  },
  {
    id: "cp-8",
    topic: "Programming in C & Python",
    type: "mcq",
    title: "Python Dictionary Lookup Time",
    prompt: "What is the average time complexity of checking `key in my_dict` in Python compared to `item in my_list`?",
    options: [
      "O(1) average for `dict` (hash table) vs O(N) linear scan for `list`",
      "O(N) for both `dict` and `list`",
      "O(log N) for `dict` vs O(1) for `list`",
      "O(N^2) for `dict`"
    ],
    correct_answer: "O(1) average for `dict` (hash table) vs O(N) linear scan for `list`",
    misconception_key: "Students frequently use `if x in large_list` inside loops, causing accidental O(N^2) bottlenecks when a Python `set` or `dict` gives O(1) membership checks.",
    core_concept: "Python `dict` and `set` are backed by open-addressed hash tables providing O(1) amortized lookup."
  },
  {
    id: "cp-9",
    topic: "Programming in C & Python",
    type: "mcq",
    title: "C `switch` Fall-Through",
    prompt: "What happens in a C `switch` statement if you omit the `break;` keyword at the end of a matching `case` block?",
    options: [
      "Execution falls through into subsequent `case` blocks until a `break` or end of `switch` is reached",
      "The C compiler refuses to compile with a syntax error",
      "Execution immediately exits the entire program",
      "C automatically inserts an implicit `break`"
    ],
    correct_answer: "Execution falls through into subsequent `case` blocks until a `break` or end of `switch` is reached",
    misconception_key: "Unlike Python `match/case` or modern Kotlin `when`, C `switch` cases are jump labels—without `break;`, execution flows straight down into the next case.",
    core_concept: "Explicit `break;` statements terminate each `switch` branch unless intentional fall-through is desired."
  },
  {
    id: "cp-10",
    topic: "Programming in C & Python",
    type: "short_answer",
    title: "Memory Leak & Dangling Pointer in C",
    prompt: "Contrast a Memory Leak and a Dangling Pointer in C.",
    correct_answer: "A memory leak happens when heap memory allocated with malloc is never freed and its pointer is lost; a dangling pointer points to memory that has already been freed.",
    misconception_key: "Students treat all pointer bugs as the same error. Leaks exhaust available RAM over time, while dereferencing dangling pointers causes crashes or security corruption.",
    core_concept: "Pair every `malloc/calloc` with a single `free(ptr)` and set `ptr = NULL` afterward to avoid dangling references."
  }
];

module.exports = {
  SEED_QUESTIONS
};
