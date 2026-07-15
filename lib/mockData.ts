import { LessonModule, ProjectModule, Mentor, JobListing, AppNotification, Message } from "./types";

export const COMPANIES = ["Google", "Meta", "Netflix", "Apple", "Microsoft", "Stripe"] as const;

export const COMPANY_THEMES = {
  Google: {
    primary: "text-red-600 bg-red-50 border-red-200",
    hover: "hover:bg-red-50 hover:border-red-400",
    brandText: "text-red-600",
    gradient: "from-red-500 to-amber-500",
  },
  Meta: {
    primary: "text-blue-600 bg-blue-50 border-blue-200",
    hover: "hover:bg-blue-50 hover:border-blue-400",
    brandText: "text-blue-600",
    gradient: "from-blue-600 to-indigo-600",
  },
  Netflix: {
    primary: "text-rose-600 bg-rose-50 border-rose-200",
    hover: "hover:bg-rose-50 hover:border-rose-400",
    brandText: "text-rose-600",
    gradient: "from-rose-600 to-red-700",
  },
  Apple: {
    primary: "text-slate-800 bg-slate-100 border-slate-200",
    hover: "hover:bg-slate-50 hover:border-slate-400",
    brandText: "text-slate-800",
    gradient: "from-slate-800 to-slate-950",
  },
  Microsoft: {
    primary: "text-sky-600 bg-sky-50 border-sky-200",
    hover: "hover:bg-sky-50 hover:border-sky-400",
    brandText: "text-sky-600",
    gradient: "from-sky-500 to-indigo-500",
  },
  Stripe: {
    primary: "text-violet-600 bg-violet-50 border-violet-200",
    hover: "hover:bg-violet-50 hover:border-violet-400",
    brandText: "text-violet-600",
    gradient: "from-violet-600 to-purple-600",
  },
};

export const LESSONS: LessonModule[] = [
  // Google
  {
    id: "g1",
    title: "Google File System & MapReduce Foundations",
    company: "Google",
    duration: "45 mins",
    completed: false,
    summary: "Learn the foundational principles behind Google's GFS and how MapReduce parallelizes massive data analysis.",
    content: "At Google, handling multi-petabyte datasets required moving away from vertical scaling. The Google File System (GFS) introduced a master/chunkserver architecture with 64MB chunks. MapReduce built upon GFS to provide two primary primitives: Map (filtering and sorting data) and Reduce (aggregating intermediate results). This lesson covers chunk synchronization, fault-tolerant masters, and split-brain network resolution in massive clusters.",
    interactiveQuiz: [
      {
        question: "What chunk size does GFS use by default to reduce master interaction overhead?",
        options: ["4MB", "16MB", "64MB", "256MB"],
        correctIndex: 2,
        explanation: "GFS uses 64MB chunks. This large chunk size minimizes master-client communication, allows multiple operations on the same chunk without reconnecting, and simplifies chunk management."
      },
      {
        question: "Which component handles failure recovery and metadata storage in GFS?",
        options: ["ChunkServer", "Master Node", "Shadow Server", "Load Balancer"],
        correctIndex: 1,
        explanation: "The GFS Master Node is responsible for storing metadata (namespace, file-to-chunk mappings) and organizing garbage collection and chunk replication."
      }
    ]
  },
  {
    id: "g2",
    title: "Large-Scale Graph Traversal: PageRank Algorithm",
    company: "Google",
    duration: "30 mins",
    completed: false,
    summary: "Master the mathematical modeling behind rank vectors and probability of user transitions on the web.",
    content: "Google's search engine success came from the PageRank algorithm. It models the web as a directed graph where pages are nodes and links are directed edges. The score of a page depends on the scores of the pages linking to it. We represent transitions via a transition probability matrix. To handle pages with no outgoing links (dangling nodes) and users typing random URLs, we introduce a damping factor 'd' (typically 0.85).",
    interactiveQuiz: [
      {
        question: "What is the primary purpose of the 'damping factor' in the PageRank equation?",
        options: [
          "To speed up the network speed of crawlers",
          "To simulate a web surfer clicking a random link rather than following links",
          "To reduce the system memory footprint",
          "To encrypt web indexes for safety"
        ],
        correctIndex: 1,
        explanation: "The damping factor (typically 0.85) models the probability that a random surfer gets bored and types a completely random URL, preventing infinite loops or dead ends in the ranking convergence."
      }
    ]
  },
  // Meta
  {
    id: "m1",
    title: "The Social Graph: Scaling TAO",
    company: "Meta",
    duration: "40 mins",
    completed: false,
    summary: "Explore how Meta models billions of nodes (objects) and edges (associations) using its write-through cache.",
    content: "Meta utilizes TAO, a distributed graph store, to manage social graphs. TAO represents everything as an Object (Users, Pages, Comments) or an Association (likes, friends, author of). TAO leverages a single write-through master database with a hierarchy of read caches to solve multi-region replication lag and provide high-availability graph queries.",
    interactiveQuiz: [
      {
        question: "In TAO, how are relationships (e.g. User A likes Post B) modeled?",
        options: ["As nodes with dynamic attributes", "As key-value JSON hashes", "As directed and bidirectionally synchronized edges", "As nested relational rows"],
        correctIndex: 2,
        explanation: "Relationships in TAO are modeled as directed edges, which represent associations. For bi-directional relationships, TAO maintains synchronized reverse edges."
      }
    ]
  },
  // Netflix
  {
    id: "n1",
    title: "Chaos Engineering & Resilient Microservices",
    company: "Netflix",
    duration: "35 mins",
    completed: false,
    summary: "Discover how to design self-healing architectures using Chaos Monkey and Circuit Breakers.",
    content: "Netflix revolutionized high-availability by intentionally breaking services in production. Chaos Engineering tests whether a system can gracefully degrade when sub-systems fail. By utilizing circuit breakers (e.g., failing fast and falling back to cached static mock lists when recommendations are down), Netflix maintains streaming uptime even during AWS infrastructure crashes.",
    interactiveQuiz: [
      {
        question: "What does a Circuit Breaker do when it enters the 'Open' state?",
        options: ["It retries the query infinitely", "It routes all traffic to alternative databases", "It fails fast immediately without hitting the broken service", "It restarts the server automatically"],
        correctIndex: 2,
        explanation: "When in the Open state, the circuit breaker immediately routes requests to a fallback handler to avoid overloading the degraded service and reduce response latency."
      }
    ]
  },
  // Apple
  {
    id: "a1",
    title: "Zero-Trust Syncing & Cryptographic Device Ledgers",
    company: "Apple",
    duration: "45 mins",
    completed: false,
    summary: "Design cross-device sync protocols using cryptographic hash trees without compromising user privacy.",
    content: "Apple enforces strict secure enclave constraints. When synching user data (like keychain or health indicators) across devices, iCloud cannot read the raw contents. Apple utilizes end-to-end encrypted device synchronizations where transactions are verified using Merkle Trees. Devices compare root hashes to quickly identify missing record blocks and update only necessary fragments.",
    interactiveQuiz: [
      {
        question: "Why are Merkle Trees preferred for zero-trust cross-device sync?",
        options: ["They compress videos automatically", "They allow checking if data blocks match by comparing root hashes in O(1) complexity", "They prevent the device from heating up", "They allow anyone to decrypt data"],
        correctIndex: 1,
        explanation: "Merkle Trees allow devices to quickly verify block integrity. By comparing root hashes, devices can detect out-of-sync blocks in logarithmic time and update only changed nodes."
      }
    ]
  },
  // Stripe
  {
    id: "s1",
    title: "Immutable Transaction Ledger & Idempotency",
    company: "Stripe",
    duration: "40 mins",
    completed: false,
    summary: "Learn how Stripe prevents double-charging and ensures exact mathematical ledger consistency using idempotency keys.",
    content: "At Stripe, processing payments safely requires two primary patterns: Immutable double-entry bookkeeping and exact request Idempotency. Idempotency keys ensure that if a payment request is retried (due to a bad cellular connection), the system retrieves the previous transaction state rather than charging the credit card a second time. We also record debits and credits symmetrically to enforce ledger invariants.",
    interactiveQuiz: [
      {
        question: "What is the primary role of an 'Idempotency Key' in payment gateways?",
        options: [
          "To encrypt credit card numbers",
          "To guarantee that an API request with the same key yields exactly the same result, preventing duplicate transactions",
          "To speed up database index searches",
          "To check if the user has enough money"
        ],
        correctIndex: 1,
        explanation: "Idempotency keys prevent double charges by storing the API response of a request. If a client retries the same operation with the same key, they receive the cached response directly."
      }
    ]
  }
];

export const PROJECTS: ProjectModule[] = [
  {
    id: "p_google",
    title: "Consistent Hashing Ring & Index Distributor",
    company: "Google",
    difficulty: "Hard",
    duration: "4-6 hours",
    tags: ["Distributed Systems", "Hashing", "High-Availability"],
    overview: "Build an active Consistent Hashing Ring similar to Google's load balancing engines. You will map server nodes and document keys to a 360-degree virtual ring to route key-value lookups deterministically while handling live node additions and crashes gracefully.",
    architecture: "A standard hash ring is constructed using a sorted array of 32-bit integer hashes. Virtual nodes are introduced (e.g. 3 copies per physical server) to distribute keys evenly. Lookups traverse the array using binary search to find the nearest server whose hash is greater than or equal to the key hash.",
    instructions: "Complete the `lookupNode` and `addNode` methods. `addNode` should generate virtual nodes and insert them on the ring. `lookupNode` should hash the lookup key, binary search the ring, and return the corresponding server node. If the key hash is greater than all nodes, wrap around to the first node.",
    codeTemplate: `// Implement a Consistent Hash Ring for Load Balancing
class HashRing {
  private ring: { hash: number; node: string }[] = [];
  private virtualNodes: number;

  constructor(virtualNodes: number = 3) {
    this.virtualNodes = virtualNodes;
  }

  // Simple string hash function producing integer 0-1000
  private getHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) % 1000;
    }
    return hash;
  }

  // 1. Add physical node and place virtual copies
  public addNode(node: string): void {
    for (let i = 0; i < this.virtualNodes; i++) {
      const vNodeKey = \`\${node}-v\${i}\`;
      const hash = this.getHash(vNodeKey);
      this.ring.push({ hash, node });
    }
    // Maintain ring sorted by hash ascending
    this.ring.sort((a, b) => a.hash - b.hash);
  }

  // 2. Remove physical node and clean virtual copies
  public removeNode(node: string): void {
    this.ring = this.ring.filter(item => item.node !== node);
  }

  // 3. Complete lookupNode method.
  // Must return the physical 'node' string.
  public lookupNode(key: string): string {
    if (this.ring.length === 0) return "No Servers Available";
    
    const keyHash = this.getHash(key);
    
    // TODO: Implement binary search to find the first node with hash >= keyHash
    // If none found or at end of ring, wrap around and return the first node.
    // Replace the return below with your implementation:
    return "";
  }
}

// TEST INVOCATION
const myRing = new HashRing(3);
myRing.addNode("Server-A");
myRing.addNode("Server-B");
myRing.addNode("Server-C");

console.log("Key 'user_102' routed to:", myRing.lookupNode("user_102"));
console.log("Key 'analytics' routed to:", myRing.lookupNode("analytics"));
`,
    solutionCode: `// Implement a Consistent Hash Ring for Load Balancing
class HashRing {
  private ring: { hash: number; node: string }[] = [];
  private virtualNodes: number;

  constructor(virtualNodes: number = 3) {
    this.virtualNodes = virtualNodes;
  }

  // Simple string hash function producing integer 0-1000
  private getHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) % 1000;
    }
    return hash;
  }

  // 1. Add physical node and place virtual copies
  public addNode(node: string): void {
    for (let i = 0; i < this.virtualNodes; i++) {
      const vNodeKey = \`\${node}-v\${i}\`;
      const hash = this.getHash(vNodeKey);
      this.ring.push({ hash, node });
    }
    // Maintain ring sorted by hash ascending
    this.ring.sort((a, b) => a.hash - b.hash);
  }

  // 2. Remove physical node and clean virtual copies
  public removeNode(node: string): void {
    this.ring = this.ring.filter(item => item.node !== node);
  }

  // 3. Complete lookupNode method.
  // Must return the physical 'node' string.
  public lookupNode(key: string): string {
    if (this.ring.length === 0) return "No Servers Available";
    
    const keyHash = this.getHash(key);
    
    // Find first node with hash >= keyHash
    for (let i = 0; i < this.ring.length; i++) {
      if (this.ring[i].hash >= keyHash) {
        return this.ring[i].node;
      }
    }
    
    // If we reached the end, wrap around
    return this.ring[0].node;
  }
}

// TEST INVOCATION
const myRing = new HashRing(3);
myRing.addNode("Server-A");
myRing.addNode("Server-B");
myRing.addNode("Server-C");

console.log("Key 'user_102' routed to:", myRing.lookupNode("user_102"));
console.log("Key 'analytics' routed to:", myRing.lookupNode("analytics"));
`,
    testCases: [
      { input: "user_102", output: "Server-A" },
      { input: "analytics", output: "Server-C" }
    ]
  },
  {
    id: "p_meta",
    title: "Social Graph Feed Ranking Engine",
    company: "Meta",
    difficulty: "Medium",
    duration: "3-4 hours",
    tags: ["Data Structures", "Priority Queue", "EdgeWeight"],
    overview: "Build an active Feed Ranking Engine matching Meta's edge ranking principles. Scale feed priorities using user affinity score, post age decay, and interaction edge weights (e.g., Share = 5 points, Like = 2 points).",
    architecture: "Posts are scored dynamically according to the formula: Score = (Affinity * Weight) / (AgeInHours + 1)^1.8. You will write code to prioritize posts on a priority queue for a given user feed.",
    instructions: "Complete the `rankFeed` method inside the FeedRanker class. Iterate through feed items, calculate individual scores using the decay and weight metrics, and sort them descending.",
    codeTemplate: `// Implement Meta-like Feed Edge Ranker
interface Post {
  id: string;
  creatorId: string;
  ageInHours: number;
  likesCount: number;
  sharesCount: number;
}

class FeedRanker {
  // Affinity maps current user to creator user (affinity score 1 to 10)
  private userAffinity: Record<string, number> = {
    "alice": 10, // Close friend
    "bob": 4,   // Acquaintance
    "charlie": 1 // Stranger
  };

  public rankFeed(posts: Post[]): Post[] {
    // TODO: Rank the posts based on EdgeRank formula:
    // Score = ((Likes * 2 + Shares * 5) * Affinity) / (AgeInHours + 1)^1.5
    // Use userAffinity key for the creatorId, default to 1 if creator not listed.
    // Return posts sorted descending by Score.
    
    return [];
  }
}

const ranker = new FeedRanker();
const feeds = [
  { id: "post_1", creatorId: "alice", ageInHours: 2, likesCount: 10, sharesCount: 2 },
  { id: "post_2", creatorId: "bob", ageInHours: 1, likesCount: 30, sharesCount: 0 },
  { id: "post_3", creatorId: "charlie", ageInHours: 0, likesCount: 5, sharesCount: 10 }
];
console.log("Ranked feed IDs:", ranker.rankFeed(feeds).map(p => p.id));
`,
    solutionCode: `// Implement Meta-like Feed Edge Ranker
interface Post {
  id: string;
  creatorId: string;
  ageInHours: number;
  likesCount: number;
  sharesCount: number;
}

class FeedRanker {
  private userAffinity: Record<string, number> = {
    "alice": 10,
    "bob": 4,
    "charlie": 1
  };

  public rankFeed(posts: Post[]): Post[] {
    const scored = posts.map(post => {
      const affinity = this.userAffinity[post.creatorId] || 1;
      const interactions = (post.likesCount * 2) + (post.sharesCount * 5);
      const score = (interactions * affinity) / Math.pow(post.ageInHours + 1, 1.5);
      return { post, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.map(item => item.post);
  }
}

const ranker = new FeedRanker();
const feeds = [
  { id: "post_1", creatorId: "alice", ageInHours: 2, likesCount: 10, sharesCount: 2 },
  { id: "post_2", creatorId: "bob", ageInHours: 1, likesCount: 30, sharesCount: 0 },
  { id: "post_3", creatorId: "charlie", ageInHours: 0, likesCount: 5, sharesCount: 10 }
];
console.log("Ranked feed IDs:", ranker.rankFeed(feeds).map(p => p.id));
`,
    testCases: [
      { input: "post_1", output: "first" }
    ]
  },
  {
    id: "p_stripe",
    title: "Double-Entry Transaction Balance Bookkeeper",
    company: "Stripe",
    difficulty: "Medium",
    duration: "2-3 hours",
    tags: ["Transactions", "Ledger", "API Design"],
    overview: "Build an active multi-currency transaction validator ledger following exact Stripe financial constraints. Implement transaction logs that balance debits and credits.",
    architecture: "A financial transaction must always sum to 0 across the debits (positive values) and credits (negative values) of accounts to satisfy the accounting equation: Asset = Liability + Equity.",
    instructions: "Complete the `validateLedger` function. It must process a list of journal entries, ensure that the credit sum exactly equals the debit sum, and track individual account ending balances.",
    codeTemplate: `// Implement Stripe Double-Entry Balance Ledger
interface Entry {
  accountId: string;
  amount: number; // Positive for Debit, Negative for Credit
}

class LedgerBookkeeper {
  public validateAndCalculateBalances(entries: Entry[]): { isValid: boolean; balances: Record<string, number> } {
    let sum = 0;
    const balances: Record<string, number> = {};

    // TODO: Verify that sum of all entries' amounts equals exactly 0.
    // Update the balances hash map to aggregate positive/negative amounts for each accountId.
    // Return isValid: true if balanced, false otherwise.

    return { isValid: false, balances: {} };
  }
}

const b = new LedgerBookkeeper();
const res = b.validateAndCalculateBalances([
  { accountId: "acc_1", amount: 100 },
  { accountId: "acc_2", amount: -70 },
  { accountId: "acc_3", amount: -30 }
]);
console.log("Balances:", res);
`,
    solutionCode: `// Implement Stripe Double-Entry Balance Ledger
interface Entry {
  accountId: string;
  amount: number; // Positive for Debit, Negative for Credit
}

class LedgerBookkeeper {
  public validateAndCalculateBalances(entries: Entry[]): { isValid: boolean; balances: Record<string, number> } {
    let sum = 0;
    const balances: Record<string, number> = {};

    for (const entry of entries) {
      sum += entry.amount;
      balances[entry.accountId] = (balances[entry.accountId] || 0) + entry.amount;
    }

    // Floating point check near zero
    const isValid = Math.abs(sum) < 0.0001 && entries.length > 0;

    return { isValid, balances };
  }
}

const b = new LedgerBookkeeper();
const res = b.validateAndCalculateBalances([
  { accountId: "acc_1", amount: 100 },
  { accountId: "acc_2", amount: -70 },
  { accountId: "acc_3", amount: -30 }
]);
console.log("Balances:", res);
`,
    testCases: [
      { input: "balanced", output: "true" }
    ]
  }
];

export const MENTORS: Mentor[] = [
  {
    id: "m_1",
    name: "Dr. Adrian Thorne",
    role: "Principal Distributed Engineer",
    company: "Google",
    bio: "Ex-Google Infrastructure team lead. Specialized in consistent hashing, bigtable indexing, and low-latency systems.",
    avatar: "https://picsum.photos/seed/adrian/200",
    skills: ["Consistent Hashing", "Google File System", "Go", "C++", "System Design"],
    availability: ["Monday 3:00 PM UTC", "Wednesday 10:00 AM UTC", "Thursday 6:00 PM UTC"],
    isMatched: false
  },
  {
    id: "m_2",
    name: "Sophia Lin",
    role: "Senior Staff Product Engineer",
    company: "Meta",
    bio: "Meta Social Graph Architecture veteran. Built low-latency feed aggregation pipelines and graph database storage (TAO).",
    avatar: "https://picsum.photos/seed/sophia/200",
    skills: ["Graph Databases", "Redis Caching", "React", "System Architecture"],
    availability: ["Tuesday 2:00 PM UTC", "Friday 4:00 PM UTC"],
    isMatched: false
  },
  {
    id: "m_3",
    name: "Marcus Vance",
    role: "Chaos Engineering Lead",
    company: "Netflix",
    bio: "Pioneered resilience patterns and video stream orchestration. Designed sliding window token rate limiters.",
    avatar: "https://picsum.photos/seed/marcus/200",
    skills: ["Chaos Monkey", "Circuit Breakers", "AWS", "Rate Limiting", "Node.js"],
    availability: ["Wednesday 5:00 PM UTC", "Friday 9:00 AM UTC"],
    isMatched: false
  },
  {
    id: "m_4",
    name: "Elena Rostova",
    role: "Lead Hardware Security Architect",
    company: "Apple",
    bio: "Secure Enclave design specialist. Cryptographer passionate about O(log N) verification architectures using Merkle trees.",
    avatar: "https://picsum.photos/seed/elena/200",
    skills: ["Merkle Trees", "Secure Enclaves", "C", "Rust", "iCloud Security"],
    availability: ["Thursday 11:00 AM UTC", "Friday 3:00 PM UTC"],
    isMatched: false
  },
  {
    id: "m_5",
    name: "Derek Wu",
    role: "Ledger Infrastructure Engineer",
    company: "Stripe",
    bio: "Immutable balance ledgers designer. Enforces financial consistency equations and idempotent retry controllers at massive throughput.",
    avatar: "https://picsum.photos/seed/derek/200",
    skills: ["Transaction Ledger", "Idempotence Keys", "Ruby", "TypeScript", "PostgreSQL"],
    availability: ["Monday 10:00 AM UTC", "Tuesday 6:00 PM UTC"],
    isMatched: false
  }
];

export const INITIAL_MESSAGES: Message[] = [
  {
    id: "msg_1",
    sender: "ai-mentor",
    senderName: "AI Code Companion",
    avatar: "https://picsum.photos/seed/aimg/100",
    text: "Welcome! I'm your AI Mentor, powered by Gemini. You can ask me any question about your current curriculum, coding challenges, or preparation guidelines for your dream companies!",
    timestamp: "10 mins ago"
  },
  {
    id: "msg_2",
    sender: "peer",
    senderName: "Alex Rivera (Stanford Grad)",
    avatar: "https://picsum.photos/seed/alex/100",
    text: "Hey! Are you aiming for Google's Distributed Ring challenge? I am stuck on sorting virtual node allocations in Javascript.",
    timestamp: "5 mins ago"
  },
  {
    id: "msg_3",
    sender: "career-coach",
    senderName: "Marcus Vance (Career Placement Team)",
    avatar: "https://picsum.photos/seed/coach/100",
    text: "Excellent resume progress! I ran our AI Resume grader and you scored 85%. I recommend adding consistent hashing keywords to match the ATS filters.",
    timestamp: "2 mins ago"
  }
];

export const MOCK_JOBS: JobListing[] = [
  {
    id: "job_1",
    title: "Software Engineer III (Infrastructure)",
    company: "Google",
    location: "Sunnyvale, CA (Hybrid)",
    salary: "$145,000 - $210,000 + RSU",
    matchScore: 94,
    link: "https://careers.google.com"
  },
  {
    id: "job_2",
    title: "Software Engineer, Product Graph",
    company: "Meta",
    location: "Menlo Park, CA (Onsite)",
    salary: "$160,000 - $225,000 + Equity",
    matchScore: 88,
    link: "https://meta.com/careers"
  },
  {
    id: "job_3",
    title: "Core Platform Engineer (Ledgers)",
    company: "Stripe",
    location: "Seattle, WA (Remote)",
    salary: "$155,000 - $195,000",
    matchScore: 92,
    link: "https://stripe.com/jobs"
  },
  {
    id: "job_4",
    title: "Cloud Infrastructure Engineer",
    company: "Netflix",
    location: "Los Gatos, CA",
    salary: "$200,000 - $350,000 Base",
    matchScore: 85,
    link: "https://netflix.com/careers"
  }
];

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: "not_1",
    title: "Daily Streak Maintained!",
    description: "You've practiced coding for 3 consecutive days. Complete your project to boost it to 4 days!",
    type: "achievement",
    timestamp: "Just now",
    read: false
  },
  {
    id: "not_2",
    title: "Project Milestone Reached",
    description: "Consistent Hashing Ring structure completed! Next: Implement virtual node lookup indexing.",
    type: "milestone",
    timestamp: "10 mins ago",
    read: false
  },
  {
    id: "not_3",
    title: "Task Deadline Approaching",
    description: "Your daily System Design quiz on Google File System expires in 4 hours.",
    type: "deadline",
    timestamp: "1 hour ago",
    read: false
  },
  {
    id: "not_4",
    title: "New Peer Message",
    description: "Alex Rivera invited you to a live review lobby 'Distributed Systems Study Group'.",
    type: "social",
    timestamp: "2 hours ago",
    read: true
  }
];
