// Single source of truth for all portfolio content.
// Everything here is taken from the previous portfolio, the GitHub repositories,
// or the owner's brief. Do not add claims that cannot be traced to one of those.

export const site = {
  name: "Madhav Mohan",
  url: "https://maddy333.github.io",
  title: "Senior Machine Learning Engineer",
  roles: ["Agentic AI", "Generative AI", "Multi-Agent Systems"],
  company: "Quantiphi",
  location: "Bengaluru, India",
  headline: ["Engineering Intelligence.", "Building Autonomous Systems."],
  description:
    "I build production-grade AI systems, intelligent agents, and scalable ML platforms that solve real-world problems.",
  email: "madhavm60@gmail.com",
  github: "https://github.com/maddy333",
  githubUser: "maddy333",
  linkedin: "https://www.linkedin.com/in/mohan60",
  // Set to a file in /public (e.g. "/Madhav_Mohan_CV.pdf") to show the resume button.
  resume: null as string | null,
};

export const metrics = [
  { value: "<15ms", label: "P99 inference latency", sub: "12M+ users" },
  { value: "$3K/mo", label: "Vendor cost eliminated", sub: "self-hosted inference" },
  { value: "65→98%", label: "JSON schema compliance", sub: "QLoRA fine-tuning" },
  { value: "5h→2min", label: "Environment provisioning", sub: "infrastructure as code" },
];

export const focusAreas = [
  { icon: "bot", title: "Agentic AI", text: "Multi-step agents with durable state, tool use over MCP, and human approval where it matters." },
  { icon: "sparkles", title: "Generative AI", text: "LLM applications grounded in enterprise data, from prompt to evaluated output." },
  { icon: "network", title: "Multi-Agent Systems", text: "LangGraph teams that split investigation, reasoning and execution across specialised agents." },
  { icon: "brain-circuit", title: "Machine Learning", text: "Models taken from experiment to production, with MLflow tracking and evaluation gates." },
  { icon: "message-square-code", title: "LLM Engineering", text: "Fine-tuning with QLoRA, structured output, retrieval pipelines and model benchmarking." },
  { icon: "cpu", title: "AI Infrastructure", text: "Self-hosted inference with vLLM, autoscaling workers, observability and cost control." },
  { icon: "cloud", title: "Cloud Engineering", text: "Google Cloud and AWS platforms built with Terraform, Kubernetes and CI/CD." },
];

export const principles = [
  "Model quality",
  "Latency",
  "Reliability",
  "Cost",
  "Security",
  "Operational simplicity",
];

// `si` = simple-icons slug (brand logo). `lucide` = generic icon when no brand logo exists.
export type Skill = { name: string; si?: string; lucide?: string };
export const skillGroups: { title: string; icon: string; blurb: string; skills: Skill[] }[] = [
  {
    title: "AI & Agentic Systems",
    icon: "bot",
    blurb: "Agents, retrieval and LLM applications",
    skills: [
      { name: "LangChain", si: "langchain" },
      { name: "LangGraph", si: "langgraph" },
      { name: "Multi-Agent Systems", lucide: "network" },
      { name: "RAG", lucide: "library" },
      { name: "LLMs", lucide: "message-square-code" },
      { name: "Agentic Workflows", lucide: "workflow" },
      { name: "Information Retrieval", lucide: "search" },
      { name: "Gemini / Vertex AI", si: "googlegemini" },
      { name: "Hugging Face", si: "huggingface" },
      { name: "PyTorch", si: "pytorch" },
    ],
  },
  {
    title: "ML & MLOps",
    icon: "brain-circuit",
    blurb: "From experiment to served model",
    skills: [
      { name: "Python", si: "python" },
      { name: "Machine Learning", lucide: "brain-circuit" },
      { name: "MLflow", si: "mlflow" },
      { name: "Model Deployment", lucide: "rocket" },
      { name: "vLLM", lucide: "gauge" },
      { name: "QLoRA / PEFT", lucide: "sliders-horizontal" },
      { name: "Ollama", si: "ollama" },
      { name: "FastAPI", si: "fastapi" },
    ],
  },
  {
    title: "Cloud & Infrastructure",
    icon: "cloud",
    blurb: "Platforms that run it at scale",
    skills: [
      { name: "Google Cloud", si: "googlecloud" },
      { name: "AWS", lucide: "cloud" },
      { name: "Kubernetes", si: "kubernetes" },
      { name: "Docker", si: "docker" },
      { name: "Terraform", si: "terraform" },
      { name: "CI/CD", si: "githubactions" },
      { name: "Prometheus", si: "prometheus" },
      { name: "Grafana", si: "grafana" },
    ],
  },
  {
    title: "Data Engineering",
    icon: "database",
    blurb: "Pipelines that feed the models",
    skills: [
      { name: "Apache Spark", si: "apachespark" },
      { name: "Kafka", si: "apachekafka" },
      { name: "SQL", lucide: "database" },
      { name: "PostgreSQL", si: "postgresql" },
      { name: "Data Pipelines", lucide: "git-merge" },
      { name: "Databricks", si: "databricks" },
      { name: "Qdrant", si: "qdrant" },
      { name: "Redis", si: "redis" },
    ],
  },
];

export type Project = {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  highlights: string[];
  stack: string[];
  repo: string;
  demo?: string;
  thumb?: string; // image in /public/img
  art: "aegis" | "copilot" | "rag" | "gateway" | "control" | "finetune" | "vector" | "terraform";
  note?: string;
};

export const featured: Project[] = [
  {
    slug: "aegisops",
    title: "Enterprise Agentic AI Operations Platform",
    kicker: "Multi-agent · Incident response · Human-in-the-loop",
    summary:
      "An employee reports an outage. A LangGraph team of agents gathers telemetry over MCP, grounds itself in runbooks with agentic RAG, proposes a fix and waits for a human to approve it, then executes through a policy-guarded tool server and writes a tamper-evident audit trail.",
    highlights: [
      "The LLM never acts: a static policy, evidence checks, a human approval and an HMAC execution grant stand between model output and any change",
      "Durable human-in-the-loop: interrupt() checkpoints to PostgreSQL, survives restarts and resumes exactly once",
      "Small-to-big RAG over runbooks in Qdrant, with citations and cosine scores shown to the operator",
      "Prompt injection from a malicious log line is blocked by the policy engine, not by the model",
      "SHA-256 chained, append-only audit log, re-verified from genesis",
      "Golden-case evals on local models: qwen2.5:3b passes 6/8, up from 3/8 by fixing the system, not the prompts",
    ],
    stack: ["LangGraph", "MCP", "FastAPI", "PostgreSQL", "Qdrant", "Pub/Sub", "React", "Prometheus", "Terraform"],
    repo: "https://github.com/maddy333/enterprise-agentic-ai-operations-platform",
    thumb: "/img/aegis-approval.webp",
    art: "aegis",
    note: "Runs locally on an emulated Google Cloud (floci-gcp); the estate it heals is a simulator.",
  },
  {
    slug: "copilot",
    title: "Enterprise AI Copilot",
    kicker: "RAG · Document Q&A · Multi-tenant",
    summary:
      "A document assistant for enterprise knowledge: upload PDFs, Word files and text, then ask questions and get streamed answers grounded in your own documents, with the sources cited.",
    highlights: [
      "Asynchronous ingestion with Celery and Redis: extract, chunk, embed with BGE and upsert to Qdrant",
      "Retrieval filtered per user, so one tenant never sees another's documents",
      "Cross-encoder re-ranking (ms-marco MiniLM) over the top 20 hits before generation",
      "Answers streamed over Server-Sent Events with document citations",
      "JWT authentication, PostgreSQL chat history, React + TypeScript + Tailwind frontend",
    ],
    stack: ["FastAPI", "Qdrant", "Celery", "Redis", "PostgreSQL", "Gemini", "React", "TypeScript", "Docker"],
    repo: "https://github.com/maddy333/enterprise-ai-copilot",
    art: "copilot",
  },
];

export const moreProjects: Project[] = [
  {
    slug: "rag-pipeline",
    title: "Distributed RAG Pipeline",
    kicker: "Retrieval · Infrastructure",
    summary:
      "Event-driven ingestion using Kafka and KEDA-autoscaled Kubernetes workers feeding Qdrant, with semantic chunking and dead-letter handling for fault tolerance.",
    highlights: [],
    stack: ["Kafka", "Kubernetes", "KEDA", "Qdrant", "Terraform"],
    repo: "https://github.com/maddy333/kafka-keda-rag-pipeline",
    art: "rag",
  },
  {
    slug: "gateway",
    title: "GenAI Gateway",
    kicker: "LLM Gateway · FinOps",
    summary:
      "Multi-region LLM routing with semantic caching, per-tenant budget enforcement and circuit-breaker failover between self-hosted vLLM and OpenAI.",
    highlights: [],
    stack: ["FastAPI", "Redis", "OpenTelemetry", "Prometheus"],
    repo: "https://github.com/maddy333/gateway",
    art: "gateway",
  },
  {
    slug: "control-plane",
    title: "Agentic AI Control Plane",
    kicker: "Agents · Orchestration",
    summary:
      "Durable multi-agent orchestration using Temporal.io and LangGraph, with crash-resilient execution and asynchronous human-in-the-loop safety overrides.",
    highlights: [],
    stack: ["Temporal.io", "LangGraph", "PostgreSQL"],
    repo: "https://github.com/maddy333/agentic_AI",
    art: "control",
  },
  {
    slug: "fencing-llm",
    title: "Fencing-LLM",
    kicker: "Fine-tuning · Edge AI",
    summary:
      "QLoRA fine-tuning of Llama for schema-valid structured output, reducing VRAM requirements while improving JSON compliance for edge inference.",
    highlights: [],
    stack: ["QLoRA", "PEFT", "CUDA", "MLflow"],
    repo: "https://github.com/maddy333/fencingllm",
    art: "finetune",
  },
  {
    slug: "vector",
    title: "Vector Retrieval Engine",
    kicker: "Search · Data Infrastructure",
    summary:
      "Zero-downtime CDC ingestion with Debezium and Kafka feeding hybrid dense and BM25 retrieval across Qdrant and OpenSearch with reciprocal-rank fusion.",
    highlights: [],
    stack: ["Debezium", "Qdrant", "OpenSearch", "RRF"],
    repo: "https://github.com/maddy333/vector",
    art: "vector",
  },
  {
    slug: "terraform",
    title: "Terraform AI Platform",
    kicker: "Cloud · Infrastructure as Code",
    summary:
      "Modular AWS infrastructure blueprint for AI workloads covering EKS, RDS, Redis, ALB, zero-trust IAM and multi-tenant environment separation.",
    highlights: [],
    stack: ["Terraform", "AWS EKS", "IAM", "Redis"],
    repo: "https://github.com/maddy333/terraform-aws-ai-platform",
    art: "terraform",
  },
];

export const experience = [
  {
    period: "Oct 2026 — Present",
    role: "Senior Machine Learning Engineer",
    company: "Quantiphi",
    current: true,
    text:
      "Building agentic AI for healthcare and life sciences clients on Google Cloud.",
    points: [
      "A custom multi-agent harness",
      "An agentic pharmacovigilance application on Vertex AI and Gemini",
      "Automated PII/PHI masking for sensitive documents",
      "Benchmarking open-source LLMs for private, self-hosted deployment",
    ],
    tech: ["Vertex AI", "Gemini", "ADK", "Cloud Run", "BigQuery", "Document AI"],
  },
  {
    period: "Oct 2025 — Sep 2026",
    role: "AI Platform Engineer",
    company: "SportsMechanics India",
    text:
      "Worked on self-hosted LLM inference, production RAG, Kubernetes infrastructure, observability, and autoscaling for AI systems.",
    points: [],
    tech: ["vLLM", "RAG", "Kubernetes", "KEDA", "Prometheus", "Grafana"],
  },
  {
    period: "Jan 2024 — Sep 2025",
    role: "GenAI Engineer",
    company: "ShortCastle Technologies",
    text:
      "Designed multi-step agentic AI systems, retrieval pipelines, and MLOps workflows, including automated evaluation and deployment gates.",
    points: [],
    tech: ["LangGraph", "LangChain", "RAG", "MLflow", "CI/CD"],
  },
  {
    period: "Jun 2023 — Aug 2023",
    role: "AI Research Intern",
    company: "Microsoft Academic–Industry Project, UCD",
    text:
      "Built and deployed an NLP misinformation-detection system using BERT and Bi-LSTM, with Azure-based deployment and CI/CD.",
    points: [],
    tech: ["BERT", "Bi-LSTM", "Azure", "CI/CD"],
  },
  {
    period: "May 2021 — Jul 2022",
    role: "Associate Data Engineer",
    company: "Guardian Life Insurance",
    text:
      "Built Azure Data Factory and Databricks ETL pipelines and automated reporting workflows for large-scale insurance data.",
    points: [],
    tech: ["Azure Data Factory", "Databricks", "Spark", "SQL"],
  },
];

export const education = {
  degree: "MSc in Computing",
  school: "University College Dublin",
  place: "Dublin, Ireland",
};

export const certifications = [
  { issuer: "NVIDIA", si: "nvidia", name: "NCA-GENL Associate", detail: "Generative AI and LLMs" },
  { issuer: "Amazon Web Services", si: "", name: "AWS Certified Data Engineer – Associate", detail: "Data engineering on AWS" },
  { issuer: "Google Cloud", si: "googlecloud", name: "Gemini Agent Development", detail: "Certified Partner Specialist" },
];
