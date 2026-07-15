# DIYA Education — Backend

FastAPI + LangGraph service implementing the four PRD pillars as agents, plus a
RAG pipeline over a curated theory library. **Runs with zero configuration** in
offline "stub" mode; connecting real infrastructure (LLM keys + database +
vector store) is the last step.

## Architecture

```
app/
  config.py            Settings (env-driven, safe defaults)
  main.py              FastAPI app; seeds theory + builds RAG index on startup
  llm/                 Model-agnostic provider: OpenAI (GPT) | Vertex | stub
  rag/                 chunk → embed → in-memory cosine store → retrieve → answer
  data/                Domain models, repository interfaces, in-memory impls, seed
  agents/              LangGraph agents:
                         curriculum_agent   Mentor's playbook generator
                         mentor_agent       proactive chat + briefings + stuck-detect
                         reviewer_agent     static scan + LLM code review
                         interviewer_agent  turn-based voice-interview logic
                         graph.py           orchestrator that routes to an agent
  services/            learner_graph, readiness score
  api/routes/          onboarding, playbook, mentor, review, interview, theory,
                       assistant, readiness, health
```

Every external dependency sits behind an interface with an in-memory/stub
implementation:

| Concern        | Interface                       | Today (stub)          | Connect later          |
|----------------|---------------------------------|-----------------------|------------------------|
| LLM + embeddings | `llm/provider.py`             | deterministic stub    | OpenAI / Vertex (GPT)  |
| Vector store   | `rag/vectorstore.py`            | in-memory cosine      | pgvector / Pinecone    |
| Persistence    | `data/repositories.py`          | in-memory dicts       | Postgres / Neo4j       |

## Run it

```bash
cd backend
python -m venv .venv
# Windows:  .venv\Scripts\activate      macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/docs for the interactive API. It works immediately in
stub mode (responses are templated, embeddings are hashed).

## Turn on real GPT

Copy `.env.example` to `.env` and set:

```
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

…or `LLM_PROVIDER=vertex` with `VERTEX_PROJECT` (+ `gcloud auth application-default login`).
Nothing else changes — every agent already talks through the provider abstraction.

## The happy path (PRD §6)

1. `POST /onboarding` → creates the profile, builds the **Learner Graph**, and the
   Curriculum agent generates the first **Playbook**.
2. `POST /assistant` → orchestrator routes to Mentor / Curriculum / Reviewer.
3. `POST /review` → Reviewer agent annotates code (static + LLM) and gates the milestone.
4. `POST /theory/ask` → RAG-grounded, cited just-in-time theory.
5. `POST /interview/start` → `…/answer` → `…/score` → voice-interview rubric.
6. `GET /readiness/{learner_id}` → aggregated Readiness Score.

## What's left ("connect the backend")

- Swap the in-memory repositories for Postgres (+ Neo4j for the Learner Graph).
- Swap `InMemoryVectorStore` for pgvector/Pinecone.
- Add OpenAI/Vertex keys.
- Realtime speech-to-speech for voice interviews (currently turn-based text).
- Sandboxed code execution for the Coding Panel.
