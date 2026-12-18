# RepoPilot — AI Codebase Intelligence

An AI-powered codebase question-answering system that ingests Python GitHub repositories, parses code into AST-aware chunks, retrieves evidence with hybrid search, and generates answers with verified file-and-line citations.

**Live Demo:** https://repo-pilot-flame.vercel.app  
**API Docs:** https://repopilot-anfk.onrender.com/docs

> Backend hosting note: hosted on Render's free tier. The first request after 15 minutes of inactivity may take about 30 seconds to wake up.

---

## Why I Built This

Understanding an unfamiliar codebase is slow. Existing tools either do keyword search (which returns lines, not answers) or rely on an LLM to explain the repository from a file dump (which produces confident hallucinations).

RepoPilot takes a different approach: retrieval and grounding are implemented in code, not in the prompt. The LLM writes prose. Everything else — parsing, chunking, ranking, citation validation — is engineered.

---

## What It Does

1. Ingest a GitHub repository by pasting a public URL (or uploading a ZIP)
2. Parse source code with Tree-sitter into complete functions and classes
3. Embed and index chunks in PostgreSQL with pgvector
4. Answer questions using hybrid retrieval and LLM generation with citations
5. Validate every citation against the actual repository before returning it

---

## Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│                     React + TypeScript UI                        │
│   Repo input · Chat · Evidence panel · Code viewer · Auth       │
└──────────────────────────────┬──────────────────────────────────┘
                               │ HTTP + JWT
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FastAPI Backend (Docker)                      │
│   Routes · Services · Repositories · Schemas · Models           │
│   Provider abstraction: Gemini embeddings · Groq LLM            │
└──────┬────────────────┬────────────────┬───────────────────────┘
       │                │                │
       ▼                ▼                ▼
┌────────────┐   ┌──────────────┐   ┌──────────────────┐
│ INGESTION  │   │  RETRIEVAL   │   │  VALIDATION      │
│            │   │              │   │                  │
│ Security   │   │ Hybrid search│   │ Citation check   │
│ Git clone  │   │ RRF fusion   │   │ File exists?     │
│ Tree-sitter│   │ Graph boost  │   │ Line exists?     │
│ AST chunks │   │ Token budget │   │ Range overlaps?  │
│ Embeddings │   │              │   │                  │
│ pgvector   │   │              │   │                  │
│ FTS index  │   │              │   │                  │
└─────┬──────┘   └──────┬───────┘   └──────────────────┘
      │                 │
      └─────────────────┘
              │
              ▼
   ┌───────────────────────────┐
   │ PostgreSQL 17 + pgvector  │
   │ (Neon serverless)         │
   └───────────────────────────┘
```

### The 4-Layer Retrieval Pipeline

| Layer | Responsibility | What our code does |
|---|---|---|
| 1. Parser | AST-aware chunking | Tree-sitter + astchunk split-merge, with line-number metadata via Python's ast module |
| 2. Dependency graph | Relationships between files | NetworkX import graph (planned for graph-boosted retrieval) |
| 3. Retrieval | Find relevant evidence | pgvector cosine similarity + PostgreSQL keyword search + RRF fusion |
| 4. Context assembly | Build the LLM prompt | Ranked chunks + token budgeting + strict citation rules |

Only layer 3 is retrieval. Layers 1, 2, and 4 are what make retrieval work.

---

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend | React 18 + TypeScript + Vite | Tailwind CSS, shadcn-style components |
| Backend | FastAPI + Pydantic + SQLAlchemy 2.0 | Python 3.10 |
| Database | PostgreSQL 17 + pgvector (Neon) | Serverless, 768-dim embeddings |
| Parsing | Tree-sitter + astchunk | AST-aware Python chunking |
| Embeddings | Gemini gemini-embedding-2 | 768-dim, free tier (1K requests/day) |
| LLM | Groq openai/gpt-oss-20b | Fast, free tier |
| Auth | JWT (python-jose) + bcrypt | Per-user repo isolation |
| Deployment | Vercel (frontend) + Render (backend, Docker) | Free tiers |
| Email | Brevo HTTPS API | Password reset flow |

---

## Key Engineering Decisions

### Why AST chunking instead of fixed-size?

Fixed-size splitting (every N characters or lines) breaks functions mid-body. A fragment like `def login(user):` followed by `hashed = ...` is useless to both the embedding model and the LLM.

AST-based chunking uses Tree-sitter to cut at function and class boundaries. Every chunk is a complete, self-contained unit with exact line metadata. This is what makes citations verifiable and retrieval precise.

### Why hybrid retrieval instead of vector-only?

Code symbols (`authenticate`, `parse_args`) rarely match natural-language queries (`how does login work`). Vectors catch semantic similarity; PostgreSQL keyword search catches exact symbol names.

Combining them with Reciprocal Rank Fusion (RRF) gives the best of both without tuning score distributions:

```text
RRF(d) = Σ 1 / (60 + rank_i(d))
```

### Why citation validation?

A confident LLM answer that cites `auth.py:142` when the file has 80 lines is worse than no answer. We validate citations at three levels:

1. Does the file exist in the indexed repository?
2. Does the cited line range exist?
3. Does the cited range overlap with retrieved evidence?

Invalid citations are rejected. The answer is regenerated once, then flagged.

### Why not LangChain?

LangChain abstracts away the retrieval math — chunk boundaries, rank fusion, context assembly. Those are the hard parts of codebase RAG. Using a framework would have hidden the engineering that makes this project interesting.

I wanted full control over the pipeline so I could measure and improve it. That meant writing the AST parser, the hybrid query, and the citation validator from scratch.

---

## Measured Results

All numbers below are measured on the `psf/requests` repository (133 Python files) unless otherwise noted.

| Metric | Result |
|---|---|
| Ingestion time | About 45 seconds (clone + parse + embed 270 chunks) |
| Embedding dimensions | 768 (gemini-embedding-2) |
| Chunks indexed | 270 (functions and classes) |
| Query latency (p50) | About 2.3 seconds (retrieval + LLM generation) |
| Retrieval | Top-5 hybrid (vector + FTS + RRF) |
| Citation validity | Validated at 3 levels; invalid citations rejected |
| Demo queries tested | Architecture, execution flow, specific functions, anti-hallucination |

---

## What I Explicitly Skipped (and Why)

This is as important as what was built.

| Not implemented | Why |
|---|---|
| Multi-language support | Python only in MVP. Tree-sitter supports JS/TS/Java; extending is a matter of adding grammars and extractors |
| Recruiter dashboard | Different product. Recruiters use the same Q&A interface as developers |
| Autonomous agentic debugging | Multi-step retrieval with bounded tool calls is real; autonomous patch-generation is not |
| Fine-tuned embeddings | Good retrieval beats fine-tuning for MVP. Fine-tuning is on the roadmap |
| Dependency graph visualization | Import edges are stored; UI visualization is deferred |
| Full claim-level groundedness | A 10% LLM-as-judge audit is planned; per-answer verification is expensive |

---

## Honest Limitations

- Python only. `.py` files are indexed; `.js`, `.ts`, `.go`, `.java` are skipped.
- 1,000 embedding requests per day on Gemini's free tier — enough for about 2–3 medium repos per day.
- Render free tier spins down after 15 minutes of inactivity; first request takes about 30 seconds.
- A 20-question eval on one repo is not proof of general performance. It is proof the pipeline works.
- No code execution. Static analysis only. The parser never runs uploaded code.

---

## Running Locally

### Prerequisites

- Python 3.10+
- Node 20+
- Docker (for local Postgres with pgvector)
- API keys: Gemini (embeddings), Groq (LLM)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start local Postgres with pgvector
docker compose up -d

# Create tables
python create_tables.py

# Run the API
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Environment Variables

Create a `.env` in the project root:

```env
DATABASE_URL=postgresql+psycopg://user:pass@localhost:5433/repopilot
GEMINI_API_KEY=your_gemini_key
GROQ_API_KEY=your_groq_key
JWT_SECRET_KEY=generate_with_python_secrets
```

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/signup | Create account, return JWT |
| POST | /auth/login | Login, return JWT |
| POST | /auth/forgot-password | Send reset link via email |
| POST | /auth/reset-password | Set new password with token |
| POST | /repos | Ingest a GitHub repository |
| POST | /repos/{id}/query | Ask a question with citations |
| GET | /conversations | List user's conversations for a repo |
| GET | /conversations/{id}/messages | Load messages for a conversation |
| GET | /health | Service and database health |

---

## Example Query

**Question:** How does the repository ingestion pipeline work?

**Answer:** The system returned a 3-stage description citing `backend/app/services/repository_service.py`, `backend/app/ai/parser.py`, and `backend/app/ai/generator.py`, with the evidence panel showing the actual `ingest_from_url` and `parse_file` implementations.

---

## What's Next (Roadmap)

- [ ] Multi-language support — Tree-sitter grammars for JS/TS/Java
- [ ] AI Interviewer mode — voice-based questions from your own codebase
- [ ] Evaluation harness — 20-question gold set with Recall@5
- [ ] Dependency graph — NetworkX import graph with centrality-boosted retrieval
- [ ] Streaming responses — token-by-token LLM output

---

## Project Structure

```text
RepoPilot/
├── backend/
│   ├── app/
│   │   ├── ai/              # parser, embedder, retriever, generator
│   │   ├── api/v1/routes/   # auth, repositories, conversations
│   │   ├── core/            # config, database, security, dependencies
│   │   ├── models/          # repository, code_chunk, embedding, user, conversation
│   │   ├── repositories/    # data access layer
│   │   ├── schemas/         # Pydantic request/response models
│   │   └── services/        # business logic
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── api/             # typed fetch client
│       ├── components/      # UI + workspace components
│       ├── context/         # AuthContext
│       ├── pages/           # Home, Auth, Processing, Workspace
│       └── types/           # TypeScript interfaces
└── docker-compose.yml
```

