const roadmaps = [
  {
    id: "faang-interviews",
    slug: "faang-interviews",
    title: "Crack FAANG Interviews",
    description: "The exact concepts you need to master to pass technical interviews at top tech companies. Focused on high-frequency DSA patterns.",
    estimated_weeks: 8,
    difficulty: "advanced",
    category: "Career",
    color: "blue",
    phases: [
      {
        id: "faang-p1",
        title: "Arrays, Strings & Sorting",
        duration: "Week 1-2",
        description: "Core techniques for manipulating linear data structures and searching.",
        concepts: ["two-pointers", "sliding-window", "prefix-sum", "binary-search", "quicksort", "kadanes-algorithm"]
      },
      {
        id: "faang-p2",
        title: "Linked Lists & Trees",
        duration: "Week 3-4",
        description: "Moving from linear to hierarchical data structures.",
        concepts: ["reverse-linked-list", "merge-linked-lists", "bfs-tree", "dfs-preorder", "lowest-common-ancestor", "bst-operations"]
      },
      {
        id: "faang-p3",
        title: "Graphs & DP Mastery",
        duration: "Week 5-6",
        description: "Conquering the most challenging interview topics.",
        concepts: ["dijkstra", "topological-sort-kahns", "trie", "memoization-vs-tabulation", "coin-change", "dynamic-programming-knapsack", "longest-common-subsequence"]
      },
      {
        id: "faang-p4",
        title: "System Design Basics",
        duration: "Week 7-8",
        description: "High-level architectural patterns for scale.",
        concepts: ["consistent-hashing", "load-balancing", "database-sharding", "system-design-rate-limiter", "cap-theorem", "api-gateway"]
      }
    ]
  },
  {
    id: "frontend-engineer-30days",
    slug: "frontend-engineer-30days",
    title: "Frontend Engineer in 30 Days",
    description: "Master the modern frontend stack from JS internals to advanced React patterns and performance.",
    estimated_weeks: 4,
    difficulty: "intermediate",
    category: "Frontend",
    color: "violet",
    phases: [
      {
        id: "fe-p1",
        title: "JS Core & Browser",
        duration: "Week 1",
        description: "How JavaScript and the browser execution environment work.",
        concepts: ["closures-js", "event-loop-browser", "promises-internals", "this-binding", "dom-internals", "critical-rendering-path"]
      },
      {
        id: "fe-p2",
        title: "CSS & Visual Performance",
        duration: "Week 2",
        description: "Layout engines, grid systems, and rendering optimization.",
        concepts: ["flexbox-algorithm", "css-grid", "reflow-vs-repaint", "css-custom-properties", "browser-caching"]
      },
      {
        id: "fe-p3",
        title: "React & State Mastery",
        duration: "Week 3",
        description: "Deep dive into React's reconciliation and hooks.",
        concepts: ["virtual-dom-reconciliation", "usestate-internals", "useeffect-internals", "react-fiber", "context-api", "react-query"]
      },
      {
        id: "fe-p4",
        title: "A11y, Testing & Perf",
        duration: "Week 4",
        description: "Making apps accessible, stable, and blazingly fast.",
        concepts: ["color-contrast-wcag", "aria-roles", "keyboard-navigation", "testing-pyramid-frontend", "code-splitting-strategies", "core-web-vitals"]
      }
    ]
  },
  {
    id: "backend-engineer-30days",
    slug: "backend-engineer-30days",
    title: "Backend Engineer in 30 Days",
    description: "Deep dive into APIs, Databases, Scalability, and Security fundamentals.",
    estimated_weeks: 4,
    difficulty: "intermediate",
    category: "Backend",
    color: "emerald",
    phases: [
      {
        id: "be-p1",
        title: "HTTP & API Design",
        duration: "Week 1",
        description: "Protocols, design principles, and modern communication.",
        concepts: ["http-versions", "rest-principles", "api-design-principles", "api-pagination", "grpc", "websockets"]
      },
      {
        id: "be-p2",
        title: "Databases & Storage",
        duration: "Week 2",
        description: "Optimizing queries and managing state at scale.",
        concepts: ["database-indexing", "database-transactions", "acid-properties", "database-sharding", "redis-data-structures", "sql-joins"]
      },
      {
        id: "be-p3",
        title: "Architecture & Queues",
        duration: "Week 3",
        description: "Decoupling services and handling async workloads.",
        concepts: ["message-queue-concepts", "kafka-architecture", "load-balancing", "cdn-basics", "consistent-hashing", "caching-strategies-frontend"]
      },
      {
        id: "be-p4",
        title: "Security & Ops",
        duration: "Week 4",
        description: "Authentication, safety, and deployment pipelines.",
        concepts: ["jwt-authentication", "owasp-top-10", "cors", "docker-internals", "cicd-pipelines", "secrets-management"]
      }
    ]
  },
  {
    id: "ml-fundamentals",
    slug: "ml-fundamentals",
    title: "ML Fundamentals",
    description: "From Linear Regression to Neural Networks. Everything you need for a solid ML foundation.",
    estimated_weeks: 6,
    difficulty: "intermediate",
    category: "ML",
    color: "yellow",
    phases: [
      {
        id: "ml-p1",
        title: "Math & Linear Models",
        duration: "Week 1-2",
        description: "The statistical bread and butter of ML.",
        concepts: ["linear-regression", "logistic-regression", "gradient-descent", "bias-variance-tradeoff", "feature-scaling"]
      },
      {
        id: "ml-p2",
        title: "Classical ML & Evaluation",
        duration: "Week 3-4",
        description: "Mastering practical algorithms and how to test them.",
        concepts: ["decision-tree", "random-forest", "xgboost", "svm-linear", "cross-validation", "overfitting-underfitting"]
      },
      {
        id: "ml-p3",
        title: "Neural Networks Core",
        duration: "Week 5-6",
        description: "The jump from classical ML to Deep Learning.",
        concepts: ["perceptron", "mlp", "backpropagation", "activation-functions", "loss-functions", "dropout"]
      }
    ]
  },
  {
    id: "system-design-mastery",
    slug: "system-design-mastery",
    title: "System Design Mastery",
    description: "Learn to design large-scale distributed systems like a Pro.",
    estimated_weeks: 4,
    difficulty: "advanced",
    category: "System Design",
    color: "rose",
    phases: [
      {
        id: "sd-p1",
        title: "Distributed Basics",
        duration: "Week 1",
        description: "Scalability, Consistency, and Availability.",
        concepts: ["load-balancing", "consistent-hashing-system", "cap-theorem", "eventual-consistency", "dns-resolution"]
      },
      {
        id: "sd-p2",
        title: "Data & Caching",
        duration: "Week 2",
        description: "Managing state across distributed clusters.",
        concepts: ["redis-caching-patterns", "database-replication", "database-sharding", "api-gateway", "reverse-proxy"]
      },
      {
        id: "sd-p3",
        title: "Case Studies",
        duration: "Week 3-4",
        description: "Designing real-world high-traffic systems.",
        concepts: ["system-design-news-feed", "system-design-chat", "system-design-url-shortener", "system-design-rate-limiter", "system-design-video-streaming"]
      }
    ]
  },
  {
    id: "fullstack-developer",
    slug: "fullstack-developer",
    title: "Become a Full-Stack Developer",
    description: "The complete journey from DOM manipulation to distributed system operations.",
    estimated_weeks: 8,
    difficulty: "intermediate",
    category: "Career",
    color: "indigo",
    phases: [
      {
        id: "fs-p1",
        title: "Web Foundation",
        duration: "Week 1-2",
        description: "JavaScript, HTML mechanics, and CSS layout.",
        concepts: ["closures-js", "dom-internals", "flexbox-algorithm", "css-grid", "event-loop-browser"]
      },
      {
        id: "fs-p2",
        title: "React Frontend",
        duration: "Week 3-4",
        description: "Building reactive UIs with modern patterns.",
        concepts: ["usestate-internals", "useeffect-internals", "context-api", "tailwind-internals", "core-web-vitals"]
      },
      {
        id: "fs-p3",
        title: "Node & SQL/NoSQL",
        duration: "Week 5-6",
        description: "Server-side logic, storage, and security.",
        concepts: ["rest-principles", "jwt-authentication", "database-transactions", "mongodb-aggregation", "owasp-top-10"]
      },
      {
        id: "fs-p4",
        title: "Deployment & Scale",
        duration: "Week 7-8",
        description: "Containerization and large-scale architectural patterns.",
        concepts: ["docker-internals", "cicd-pipelines", "consistent-hashing", "redis-data-structures"]
      }
    ]
  },
  {
    id: "data-structures-mastery",
    slug: "data-structures-mastery",
    title: "Data Structures Deep Dive",
    description: "Every essential data structure from beginner to ninja level.",
    estimated_weeks: 5,
    difficulty: "advanced",
    category: "Career",
    color: "cyan",
    phases: [
      {
        id: "ds-p1",
        title: "Basic Structures",
        duration: "Week 1",
        description: "Building blocks of memory storage.",
        concepts: ["doubly-linked-list", "hash-table-internals", "priority-queue", "deque", "bubble-sort", "insertion-sort"]
      },
      {
        id: "ds-p2",
        title: "Trees & Search",
        duration: "Week 2",
        description: "Hierarchical data and efficient lookup.",
        concepts: ["bst-operations", "avl-tree", "red-black-tree", "binary-search", "quicksort"]
      },
      {
        id: "ds-p3",
        title: "Graphs & Sets",
        duration: "Week 3",
        description: "Modeling connections and disjoint sets.",
        concepts: ["union-find", "trie", "lru-cache", "sparse-table", "topological-sort-kahns"]
      },
      {
        id: "ds-p4",
        title: "Advanced Data",
        duration: "Week 4-5",
        description: "Specialized structures for competitive programming and heavy scale.",
        concepts: ["segment-tree", "fenwick-tree", "splay-tree", "treap", "persistent-segment-tree", "bloom-filter"]
      }
    ]
  },
  {
    id: "ai-engineer",
    slug: "ai-engineer",
    title: "AI Engineer Path",
    description: "Go beyond basic ML. Master Transformers, LLMs, and RAG architectures.",
    estimated_weeks: 6,
    difficulty: "advanced",
    category: "ML",
    color: "violet",
    phases: [
      {
        id: "ai-p1",
        title: "Transformers & Seq2Seq",
        duration: "Week 1-2",
        description: "The architectural shift that powered modern AI.",
        concepts: ["attention-mechanism", "transformer-attention", "transformer-encoder", "transformer-decoder", "seq2seq"]
      },
      {
        id: "ai-p2",
        title: "The LLM Revolution",
        duration: "Week 3-4",
        description: "Training, finetuning, and scaling Large Language Models.",
        concepts: ["gpt", "bert", "rlhf", "mixture-of-experts", "quantization", "finetuning-vs-prompting"]
      },
      {
        id: "ai-p3",
        title: "Production RAG & Agents",
        duration: "Week 5-6",
        description: "Building reliable, data-augmented AI systems.",
        concepts: ["rag-retrieval-augmented-generation", "vector-databases", "vector-embeddings-faiss", "knowledge-distillation", "diffusion-models"]
      }
    ]
  }
];

export default roadmaps;
