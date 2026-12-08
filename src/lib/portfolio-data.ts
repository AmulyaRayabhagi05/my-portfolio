export type Track = "aiml" | "data";

export const tracks: Record<Track, {
  label: string;
  icon: string;
  title: string;
  summary: string;
  highlights: { title: string; body: string }[];
  skills: string[];
  certs: string[];
}> = {
  aiml: {
    label: "AI / ML",
    icon: "",
    title: "AI & Machine Learning Track",
    summary:
      "LLM systems, RAG pipelines, multi-agent orchestration, and computer vision, plus research writing on how modern models actually work.",
    highlights: [
      { title: "SWE Intern — LLM Software", body: "Multi-agent AI validation workflows reached 95% classification precision; XGBoost predictive models behind a FastAPI + React platform cut claim processing 25%." },
      { title: "Elevatr (LangChain + RAG)", body: "Async RAG pipeline @ 500+ tokens/sec, dense vector embeddings in ChromaDB at 94.2% match accuracy." },
      { title: "Guidepoint (Computer Vision)", body: "Custom CNN + YOLOv8 pedestrian hazard classifier at 92%, IMU sensor fusion for 0mm drift, A* routing 25% faster." },
      { title: "Research Writing", body: "Substack breakdowns of DPO, FLARE, TRUST, BLIP-2, Sentence-BERT, and blockchain federated learning." },
    ],
    skills: ["Python", "LLMs", "RAG", "LangChain", "Multi-Agent Orchestration", "Vector Embeddings", "ChromaDB", "XGBoost", "YOLOv8", "CNNs", "NLP", "FastAPI", "asyncio"],
    certs: ["Docker Foundations Professional Certificate (2026)", "Honors Dean's List", "Collegium V Honors", "Cum Laude Latin Honors"],
  },
  data: {
    label: "Data Analytics",
    icon: "",
    title: "Data Analytics & Big Data Track",
    summary:
      "Distributed data processing, data mining, and predictive analytics, from Spark and Hadoop pipelines to models that turn raw records into decisions.",
    highlights: [
      { title: "Big Data & Distributed Processing", body: "PySpark and Spark for distributed data processing, Hadoop (HDFS, MapReduce) and Hive for warehouse-scale querying, and data mining, grounded in M.S. Big Data Analytics coursework at UT Dallas." },
      { title: "Predictive Analytics — LLM Software", body: "XGBoost models over financial claim data streamlined data workflows and cut processing time 25%, with automated validation at 95% precision." },
      { title: "Elevatr — Distributed Career Analytics", body: "Extracted raw applicant datasets from MongoDB, embedded and indexed them for skill-gap analysis, and cut rendering latency 35% with Redis caching." },
      { title: "SQL & NoSQL Data Stores", body: "Data modeling across SQL, MongoDB, Redis, SQLite, and Prisma ORM in production apps like Elevatr and Rainbow Roundup." },
    ],
    skills: ["PySpark", "Apache Spark", "Hadoop", "HDFS", "MapReduce", "Hive", "Data Mining", "Distributed Systems", "SQL", "NoSQL", "MongoDB", "Redis", "XGBoost", "Python"],
    certs: ["Docker Foundations Professional Certificate (2026)", "Honors Dean's List", "Collegium V Honors", "Cum Laude Latin Honors"],
  },
};

export const experiences = [
  {
    role: "Software Engineering Intern",
    org: "LLM Software",
    location: "Dallas, TX",
    date: "Aug 2025 — Dec 2025",
    bullets: [
      "Accelerated financial claim processing 25% with a FastAPI + React platform integrated with predictive XGBoost models.",
      "Reached 95% classification precision by implementing specialized multi-agent AI validation workflows.",
      "Optimized GenAI efficiency with persistent memory structures for multistep data validations.",
    ],
    stack: ["FastAPI", "React", "XGBoost", "Multi-Agent AI", "GenAI"],
  },
  {
    role: "ERP Security Administrator",
    org: "The University of Texas at Dallas",
    location: "Richardson, TX",
    date: "May 2025 — Aug 2025",
    bullets: [
      "Engineered Oracle PeopleSoft security across HCM, FMS, and Campus Solutions for 40,000+ users with 100% IAM compliance.",
      "Deployed federated authentication across 4 environments, cutting provisioning time 30%.",
      "Resolved 150+ access incidents with 95% first-contact resolution using Application Engine debugging.",
    ],
    stack: ["Oracle PeopleSoft", "PeopleTools", "IAM", "Federated Auth", "SDLC"],
  },
];

export type Project = {
  date: string;
  name: string;
  tagline: string;
  tags: string[];
  bullets: string[];
  github?: string;
  external?: string;
};

export const projects: Project[] = [
  {
    date: "Jan 2026 — May 2026",
    name: "Guidepoint",
    tagline: "Mobile Navigation App for the Visually Impaired",
    tags: ["React Native", "YOLOv8", "CNN", "IMU Fusion", "A*"],
    bullets: [
      "0mm tracking divergence via IMU sensor fusion in React Native — no GPS required.",
      "Custom CNN + YOLOv8 pedestrian hazard classifier at 92% success rate.",
      "Optimized A* pathfinding on geometric floor grids cut real-time routing latency 25%.",
    ],
    github: "https://github.com/nandanpabolu/GuidePoint_NAN",
    external: "https://canva.link/nysfzckg65kmsfh",
  },
  {
    date: "Jan 2026 — Apr 2026",
    name: "Elevatr",
    tagline: "AI Web Platform for Distributed Career Analytics",
    tags: ["LangChain", "asyncio", "ChromaDB", "MongoDB", "Redis"],
    bullets: [
      "Async RAG pipeline handling 500+ tokens/sec via LangChain + Python asyncio.",
      "94.2% match accuracy on ChromaDB semantic vector index over MongoDB applicant datasets.",
      "Dual-persistence MongoDB + Redis caching via TanStack Query cut rendering latency 35%.",
    ],
    github: "https://github.com/AmulyaRayabhagi05/RAG-Based-Career-Prep",
    external: "https://canva.link/ah0zdrxddyn1yth",
  },
  {
    date: "Nov 2025",
    name: "Build Your Ride",
    tagline: "3D Toyota Configurator, HackUTD 25 (Toyota Track)",
    tags: ["Nuxt.js", "TresJS", "Blender", "MongoDB", "ElevenLabs"],
    bullets: [
      "Turned car customization into a real-time 3D experience, rendering Blender assets with TresJS inside Nuxt.js.",
      "Built a MongoDB-backed recommendation engine that matches a user's dream build to a real Toyota model.",
      "Integrated an ElevenLabs AI voice agent to guide users through the build.",
    ],
  },
  {
    date: "Jun 2025 — Aug 2025",
    name: "Scene Detection",
    tagline: "CNN Image Classifier Built from Scratch",
    tags: ["PyTorch", "CNN", "SGD", "Computer Vision"],
    bullets: [
      "Architected a CNN from the ground up in PyTorch with ReLU activation, 2x2 max pooling and a Softmax output layer for multi-class classification.",
      "Trained and tuned it on a 10,000-image RGB dataset with Stochastic Gradient Descent.",
    ],
  },
  {
    date: "Mar 2025 — May 2025",
    name: "AutoSave",
    tagline: "FinTech App for Gig Economy Drivers",
    tags: ["React Native", "PyTorch", "FastAPI", "Node.js"],
    bullets: [
      "Mobile app in React Native that helps Uber and Lyft drivers budget, track expenses and manage savings.",
      "PyTorch-powered map of high-demand \"hot zones\" showing drivers where they can earn more.",
      "Backend services built with FastAPI and Node.js.",
    ],
  },
  {
    date: "Aug 2024 — Dec 2024",
    name: "Rainbow Roundup",
    tagline: "Events Calendar PWA",
    tags: ["Nuxt.js", "Prisma", "AWS EC2", "Better Auth", "Docker"],
    bullets: [
      "Full-stack Nuxt.js PWA with Prisma ORM deployed to AWS EC2 with RBAC across 4 roles.",
      "5-minute signed client-side cookie validation + Email OTP via Better Auth cut DB session overhead 65%.",
      "Docker-containerized background tasking with Google Places + Calendar API integrations.",
    ],
    github: "https://github.com/AmulyaRayabhagi05/Rainbow-Roundup-Calendar-Event-App",
    external: "https://docs.google.com/document/d/1qpb8pybP9ZniA3UOQkhhlsyE5MkxmlQh5KR03fJ8z08/edit?usp=sharing",
  },
  {
    date: "Aug 2023 — Dec 2023",
    name: "Forensic Sight",
    tagline: "Real-Time Forensic Evidence Detection",
    tags: ["YOLOv7", "OpenCV", "NumPy", "Computer Vision"],
    bullets: [
      "Real-time forensic object detection with YOLOv7 on 900+ augmented images across diverse crime scene environments.",
      "Reached 70.27% mAP@0.5 with 81.33% precision and 64.09% recall.",
      "Automated OpenCV + NumPy preprocessing pipeline augmenting 300+ images to improve model robustness.",
    ],
  },
];

export const skills = [
  {
    group: "Languages",
    items: ["Python", "FastAPI", "LangChain", "asyncio", "JavaScript", "TypeScript", "React 18", "Nuxt.js", "Vue", "SQL", "NoSQL", "C++"],
  },
  {
    group: "AI / Machine Learning",
    items: ["RAG", "LLMs", "Multi-Agent Orchestration", "NLP", "Vector Embeddings", "YOLOv8", "CNNs", "XGBoost"],
  },
  {
    group: "Data Analytics & Big Data",
    items: ["PySpark", "Apache Spark", "Hadoop", "HDFS", "MapReduce", "Hive", "Data Mining", "Distributed Systems", "Predictive Modeling", "Clustering", "Random Forests"],
  },
  {
    group: "Tools & Infrastructure",
    items: ["ChromaDB", "Redis", "MongoDB", "SQLite", "Docker", "Git", "Prisma ORM", "Better Auth", "REST API", "Vitest"],
  },
];

export const certifications = [
  { name: "Microsoft Azure Essentials Professional Certificate", issuer: "Microsoft & LinkedIn", year: "2026" },
  { name: "TAIRI: Machine Learning and AI Methods for Research", issuer: "UT Dallas", year: "2026" },
  { name: "Docker Foundations Professional Certificate", issuer: "Docker Inc.", year: "2026" },
  { name: "Dean's List — Fall 2023", issuer: "UT Dallas", year: "2023" },
  { name: "Collegium V Honors", issuer: "UT Dallas", year: "2023 — 2026" },
  { name: "Cum Laude Latin Honors", issuer: "UT Dallas", year: "2026" },
];

export type ArticleVisualKind = "python" | "blip2" | "flare" | "trust" | "bcfl" | "dpo" | "sbert";

export type Article = {
  id: string;
  title: string;
  date: string;
  read: string;
  url: string;
  abstract: string;
  visual: ArticleVisualKind;
  body: string;
};

export const substackProfileUrl = "https://substack.com/@amulya157808";

// Newest first, matching the Substack archive.
export const articles: Article[] = [
  {
    id: "python315",
    title: "Python 3.15 is weirdly helpful",
    date: "Oct 9, 2026",
    read: "15 min read",
    url: "https://amulya157808.substack.com/p/python-315-is-weirdly-helpful",
    abstract:
      "Lazy imports, walruses, frozen dictionaries, and other tricks worth stealing — a tour of the modern Python features that make everyday code cleaner and faster to start.",
    visual: "python",
    body: `# Python 3.15 is weirdly helpful

*Lazy imports, walruses, frozen dictionaries, and other tricks worth stealing.*

Python keeps picking up features that make everyday code cleaner and snappier. Some have been around for a few releases; some are brand new in 3.15 — including an import that waits until you actually need it.

## Lazy imports (PEP 810)
A normal \`import\` finds, loads, and runs a module right away, so every user pays the startup cost — even if they never touch that feature. Python 3.15 adds a soft keyword:

\`\`\`python
lazy import pandas as pd

def summarize(path):
    frame = pd.read_csv(path)
    return frame["sales"].sum()
\`\`\`

The import stays at the top where readers expect it, but pandas only loads the first time \`pd\` is used. Faster startup, no bill for optional modules — just remember errors can now show up at first use, and \`lazy\` belongs at module scope.

## The modern toolkit
- **Walrus \`:=\`** — name a value while you use it: \`if (count := len(results)) > 10:\`
- **\`match\`** — branch on the *shape* of data instead of a staircase of \`if\`s.
- **f-strings** — \`f"{score=}"\` for quick debugging, and since 3.12 nested quotes and multi-line expressions just work.
- **Type hints** — \`int | str\`, \`list[str]\`, \`Self\`, and \`TypedDict\`.
- **Dataclasses** — skip the boilerplate; add \`slots=True\` when you have lots of small objects.
- **\`pathlib\`**, **\`asyncio.TaskGroup\`** and **\`asyncio.timeout\`**, **\`tomllib\`**, **\`itertools.batched\`**, and **\`except*\`** exception groups.

## New in 3.15
- **\`frozendict\`** — a built-in immutable mapping for config you don't want quietly changed.
- **\`sentinel\`** — named marker values for when \`None\` is a valid input.
- **Unpacking in comprehensions (PEP 798)** — \`[*items for items in lists]\` flattens in one line.
- **UTF-8 by default**, cleaner package startup files (PEP 829), and typing upgrades like \`TypeForm\`, \`extra_items\`, and \`@disjoint_base\`.
- A bigger experimental JIT and a Stable ABI path for free-threaded builds — measure before you celebrate.

## How to steal this
Pick one heavy, optional dependency, mark it \`lazy\`, measure startup before and after, and test both paths. Then reach for the other features only where they make real code less annoying.`,
  },
  {
    id: "blip2",
    title: "Why Bigger Isn’t Better Anymore: The Lean AI Revolution",
    date: "Jul 31, 2026",
    read: "4 min read",
    url: "https://amulya157808.substack.com/p/why-bigger-isnt-better-anymore-the",
    abstract:
      "“A picture is worth a thousand words” is easy for us and a multi-million-dollar headache for AI. How BLIP-2 gets a vision model and a language model to talk without retraining either.",
    visual: "blip2",
    body: `# Why Bigger Isn’t Better Anymore: The Lean AI Revolution

To caption a photo, an AI needs two very different "brains": a **vision expert** (an image encoder) and a **language expert** (an LLM). The hard part is getting them to talk to each other.

## The old ways
- **End-to-end training** — train both from scratch together. It works, but it burns enormous compute and throws away perfectly good pre-trained models.
- **Early modular** — glue a frozen LLM to a vision model and push image features straight in. The LLM has never seen an image, and retraining it risks **catastrophic forgetting** of fluent language.

## BLIP-2 and the Q-Former
BLIP-2 keeps *both* experts completely frozen and trains a lightweight translator in between: the **Q-Former**.

1. **Stage 1 — learn the visuals.** The Q-Former learns which parts of an image actually matter.
2. **Stage 2 — speak to the writer.** It hands those details to the LLM in a form that looks like a helpful writing prompt.

## The information bottleneck
An image is mostly noise. The Q-Former compresses it into **32 learned query outputs** — the clues the LLM needs. It's trained on three objectives:
- **Image–text contrastive learning** (match the right caption to the right image)
- **Image-grounded text generation** (fill in the words)
- **Image–text matching** (yes, this caption fits / no, it doesn't)

## The result
Against DeepMind's Flamingo, BLIP-2 scored **8.7% higher** on visual question answering while being **54× smaller** in what it had to train. Less really is more.

*Adapted from Li et al., "BLIP-2," ICML 2023 (Salesforce Research).*`,
  },
  {
    id: "flare",
    title: "Draft, Doubt, and FLARE Your Nostrils: How to Teach an LLM to Sniff Out Its Own Blind Spots",
    date: "Jul 31, 2026",
    read: "4 min read",
    url: "https://amulya157808.substack.com/p/draft-doubt-and-flare-your-nostrils",
    abstract:
      "Everyone says “RAG.” FLARE — Forward-Looking Active Retrieval-Augmented Generation — goes further: the model drafts ahead, notices where it's unsure, and only then goes looking.",
    visual: "flare",
    body: `# Draft, Doubt, and FLARE Your Nostrils

A plain LLM is a student in a closed-book exam. **RAG** turns it into an open-book exam: retrieve relevant documents, pin them to the prompt, then answer.

## Where classic RAG breaks
- **Retrieve once** from the user's prompt — fine for short Q&A, but long-form answers have information needs that shift as you write.
- **Retrieve on a fixed schedule** (every *n* tokens or every sentence) using *past* text — but the last sentence is often about something different from what comes next, and needless searches add noise.

## How FLARE works
FLARE looks *forward* instead of backward:

1. **Draft** the next sentence.
2. **Doubt** it: if any token's probability falls below a threshold $\\theta$, trigger retrieval.
3. **Query** with the draft itself — either by **masking** the low-confidence tokens, or by **generating a question** whose answer would resolve them.
4. **Regenerate** the sentence with the retrieved documents in context.

## Why it's better
It mirrors how people write: we look things up based on what we *intend* to say next. Retrieval only fires when the model actually lacks knowledge — about 40–80% of the time in the experiments — and forcing retrieval every time actually *hurt* performance. It runs purely at inference time, so it plugs into existing models without fine-tuning.

Evaluated on multihop QA, commonsense reasoning, long-form QA, and open-domain summarization.

*Adapted from Jiang et al., "Active Retrieval Augmented Generation," EMNLP 2023.*`,
  },
  {
    id: "trust",
    title: "Beyond the Next Token: Why Everything We Knew About LLM Uncertainty Was Wrong",
    date: "Jul 31, 2026",
    read: "7 min read",
    url: "https://amulya157808.substack.com/p/beyond-the-next-token-why-everything",
    abstract:
      "Ever had an LLM confidently give you the wrong answer? The answer is TRUST — Temperature-Related Unambiguity via Similarity Tracking — and why older uncertainty metrics fall apart on multi-step reasoning.",
    visual: "trust",
    body: `# Beyond the Next Token: Why Everything We Knew About LLM Uncertainty Was Wrong

LLMs are often confidently wrong. **Uncertainty estimation** tries to measure when to trust them.

## White-box metrics
- **Maximum Softmax Probability (MSP):** softmax turns logits into probabilities; the top one is the confidence. "London" at 98% is certain; four cities at ~25% each is not.
- **Shannon entropy:** how spread out the distribution is,

$$H(p) = -\\sum_i p_i \\log p_i$$

A sharp peak means low entropy; a flat spread means high uncertainty.

## Semantic uncertainty
Sample 5–10 full answers, cluster them by meaning with a **Natural Language Inference** model (bidirectional entailment), then compute entropy over the meaning clusters. "Born in Ulm" and "birthplace was Ulm" land in the same bucket.

## Why that breaks
It assumes answers are isolated factoids. In multi-step reasoning, step 3 depends on step 2, and NLI models trained on short, clean sentences get lost on long derivations and code. The $N \\times N$ comparisons are also slow and expensive.

## TRUST
**Temperature-Related Unambiguity via Similarity Tracking** uses the model's own sampling variance:

1. Freeze a prefix of the response at a given token.
2. Sample several **rollouts** from there at a nonzero temperature.
3. Have a strong LLM judge score pairwise semantic similarity on a 1–5 scale.
4. Average it — high similarity means low uncertainty.

It pinpoints *where* reasoning starts to branch, drops the brittle NLI step, compares neighboring rollouts instead of all pairs, and can be **distilled** into a small model like BERT for cheap scoring.

*Adapted from "When Can You Trust Large Language Models?" (under review, ICLR 2026).*`,
  },
  {
    id: "bcfl",
    title: "Math Over Middlemen: How BCFL destroys the central server",
    date: "Jul 31, 2026",
    url: "https://amulya157808.substack.com/p/math-over-middlemen-how-bcfl-destroys",
    read: "3 min read",
    abstract:
      "Imagine an alien threat suddenly emerges, and you and four other rival spy agencies are asked to build a joint intelligence model — but nobody trusts anybody with their raw data.",
    visual: "bcfl",
    body: `# Math Over Middlemen: How BCFL destroys the central server

Imagine an alien threat suddenly emerges, and you and four other rival spy agencies are asked to build a joint intelligence model — but nobody trusts anybody with their raw data.

## Federated Learning, in one paragraph
Instead of shipping raw data to a central server, each client trains locally and only ships **model weights** $w_t^{(k)}$ back. The server aggregates:

$$w_{t+1} = \\sum_{k=1}^{K} \\frac{n_k}{n} \\, w_t^{(k)}$$

## Where BCFL enters
Blockchain-based Federated Learning replaces the *single* central server with a distributed ledger. Every update is signed, ordered, and auditable. There is no honeypot to bribe, no single admin to compromise.

## Why it matters
- **Byzantine-tolerance** via majority validators
- **Verifiable aggregation** via smart contracts
- **Zero central custody** of the global weights $w_t$

If the alien threat is real, the math is the treaty.`,
  },
  {
    id: "dpo",
    title: "The hidden equation that proved that all language models are secretly reward models all along",
    date: "Jul 31, 2026",
    url: "https://amulya157808.substack.com/p/the-hidden-equation-that-proved-that",
    read: "7 min read",
    abstract:
      "To understand Direct Preference Optimization (DPO), we need to see the identity that lets us skip training a separate reward model entirely.",
    visual: "dpo",
    body: `# The hidden equation that proved all language models are secretly reward models

To understand **Direct Preference Optimization (DPO)**, we need the identity that lets us skip training a separate reward model.

## The RLHF setup
Classical RLHF: fit a reward $r_\\phi(x, y)$, then optimize a policy $\\pi_\\theta$ under a KL constraint to a reference $\\pi_{\\text{ref}}$:

$$\\max_{\\pi_\\theta} \\; \\mathbb{E}_{x, y \\sim \\pi_\\theta}\\big[r_\\phi(x,y)\\big] - \\beta \\, \\mathrm{KL}\\big(\\pi_\\theta \\,\\|\\, \\pi_{\\text{ref}}\\big)$$

## The closed form
The optimal policy has a clean form:

$$\\pi^\\star(y \\mid x) = \\frac{1}{Z(x)} \\, \\pi_{\\text{ref}}(y \\mid x) \\, \\exp\\!\\left(\\tfrac{1}{\\beta} r_\\phi(x,y)\\right)$$

Rearranging gives the reward as a **log-ratio** of policies — meaning any language model *is already* a reward model up to a partition function.

## DPO's trick
Substitute that identity into the Bradley–Terry preference likelihood and the reward $r_\\phi$ cancels. What remains is a supervised loss over preference pairs $(y_w, y_l)$:

$$\\mathcal{L}_{\\text{DPO}} = -\\log \\sigma\\!\\left(\\beta \\log \\tfrac{\\pi_\\theta(y_w|x)}{\\pi_{\\text{ref}}(y_w|x)} - \\beta \\log \\tfrac{\\pi_\\theta(y_l|x)}{\\pi_{\\text{ref}}(y_l|x)}\\right)$$

No reward model. No PPO. Just a log-likelihood.`,
  },
  {
    id: "sbert",
    title: "From 65 Hours to 5 Seconds: How Sentence-BERT Revolutionized Semantic Search",
    date: "Jul 31, 2026",
    url: "https://amulya157808.substack.com/p/from-65-hours-to-5-seconds-how-sentence",
    read: "5 min read",
    abstract:
      "Before we dive in, let's get the basics straight. What's BERT? It stands for Bidirectional Encoder Representations from Transformers — and it's slow for pairwise similarity.",
    visual: "sbert",
    body: `# From 65 Hours to 5 Seconds: How Sentence-BERT rewrote semantic search

Before we dive in — **BERT** = Bidirectional Encoder Representations from Transformers. It's phenomenal, but for pairwise similarity over 10k sentences it takes ~65 hours.

## The bottleneck
Vanilla BERT does **cross-encoding**: you feed both sentences $A$ and $B$ together. For $n$ sentences that's $O(n^2)$ forward passes.

## SBERT's trick
Encode each sentence *independently* into a fixed vector $u$ or $v$, then compare with cosine similarity:

$$\\text{sim}(A, B) = \\frac{u \\cdot v}{\\lVert u \\rVert \\, \\lVert v \\rVert}$$

Training uses a classification objective over $(u, v, |u - v|)$ concatenated through a softmax head. At inference, you just embed and dot-product.

## The speedup
- 10k × 10k comparisons: **65 hours → 5 seconds**
- Same benchmark accuracy on STS-B
- Enables real-time retrieval and clustering

This is why every modern RAG pipeline starts with a sentence encoder — it's the difference between a research demo and a shipping product.`,
  },
];
