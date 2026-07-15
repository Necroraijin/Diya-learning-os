"""Human-curated seed content: Role Blueprint + job-mapped theory library.

Per the PRD, curricula are NOT invented by the AI — blueprints are curated
ground truth and the AI personalises within them. This module is where a real
content pipeline would eventually load from a CMS/DB.
"""

from __future__ import annotations

from . import models as m

# --------------------------------------------------------------------------- #
#  Role Blueprint — Backend Engineer (MVP track, PRD §8)
# --------------------------------------------------------------------------- #

BACKEND_BLUEPRINT = m.RoleBlueprint(
    role="Backend Engineer",
    summary=(
        "Ship production-grade REST services: authentication, a relational data "
        "layer, caching, and rate limiting — the exact surface a product-company "
        "SDE-1 loop probes."
    ),
    core_skills=[
        "REST API design",
        "Authentication & JWT",
        "Relational modelling & SQL",
        "Caching",
        "Rate limiting",
        "Testing",
        "System design fundamentals",
    ],
    projects=[
        m.BlueprintProject(
            key="auth_api",
            title="JWT-Authenticated REST API",
            skills=["REST API design", "Authentication & JWT", "Testing"],
            interview_signals=["password hashing", "token expiry", "error handling"],
        ),
        m.BlueprintProject(
            key="rate_limiter",
            title="Rate-Limited Gateway",
            skills=["Rate limiting", "Caching"],
            interview_signals=["sliding window", "token bucket", "Redis atomicity"],
        ),
        m.BlueprintProject(
            key="ledger_service",
            title="Transactional Ledger Service",
            skills=["Relational modelling & SQL", "System design fundamentals"],
            interview_signals=["idempotency", "double-entry", "ACID"],
        ),
    ],
    interview_loop=["technical screen", "system design", "behavioral"],
)

BLUEPRINTS: dict[str, m.RoleBlueprint] = {
    BACKEND_BLUEPRINT.role.lower(): BACKEND_BLUEPRINT,
}


def get_blueprint(role: str) -> m.RoleBlueprint:
    """Best-effort blueprint lookup; defaults to the Backend track."""
    return BLUEPRINTS.get(role.lower().strip(), BACKEND_BLUEPRINT)


# --------------------------------------------------------------------------- #
#  Theory library — each article exists because a real job requires it (§5.3)
# --------------------------------------------------------------------------- #

THEORY_DOCS: list[m.TheoryDoc] = [
    m.TheoryDoc(
        id="th_jwt",
        title="JWT Authentication, Correctly",
        roles=["Backend Engineer"],
        skills=["Authentication & JWT"],
        interview_frequency="high",
        content=(
            "A JSON Web Token is a signed, base64url-encoded claim set with three "
            "parts: header, payload and signature. The server never stores the "
            "token; it trusts the signature. Always verify the signature with your "
            "secret before reading claims — jwt.verify throws on tampering, so wrap "
            "it in try/catch and return 401 on failure. Never put secrets or "
            "passwords in the payload; it is readable by anyone. Set a short `exp` "
            "(access tokens ~15 min) and use a separate long-lived refresh token. "
            "Passwords must be compared with a constant-time hash function such as "
            "bcrypt or argon2 — never plain equality, which leaks timing and means "
            "you stored the password in the clear. In interviews you will be asked: "
            "where is the token stored on the client, how do you revoke it, and what "
            "stops a stolen token from being replayed?"
        ),
    ),
    m.TheoryDoc(
        id="th_rate_limit",
        title="Rate Limiting: Token Bucket vs Sliding Window",
        roles=["Backend Engineer"],
        skills=["Rate limiting"],
        interview_frequency="high",
        content=(
            "Rate limiting protects a service from bursts and abuse. The token "
            "bucket algorithm refills tokens at a fixed rate up to a capacity; each "
            "request consumes a token, and an empty bucket means reject with 429. It "
            "allows short bursts up to the bucket size. The sliding-window-log keeps "
            "timestamps of recent requests and counts those inside the window — "
            "accurate but memory-heavy. The sliding-window-counter approximates it "
            "cheaply by weighting the previous window. In distributed systems the "
            "counter must be atomic: use Redis INCR with an expiry, or a Lua script, "
            "so two nodes cannot both pass the limit. Interviewers probe: what "
            "happens at the window boundary, and how do you keep the limiter "
            "consistent across many app servers?"
        ),
    ),
    m.TheoryDoc(
        id="th_sql_index",
        title="Database Indexing and Query Performance",
        roles=["Backend Engineer"],
        skills=["Relational modelling & SQL"],
        interview_frequency="high",
        content=(
            "An index is a sorted data structure (usually a B-tree) that lets the "
            "database find rows without scanning the whole table. Index the columns "
            "you filter and join on — a login endpoint that looks users up by email "
            "should have an index on email, turning an O(n) scan into an O(log n) "
            "seek. Indexes cost write time and storage, so do not index everything. "
            "Composite indexes follow the left-most-prefix rule: an index on "
            "(tenant_id, created_at) helps queries filtering tenant_id first. Use "
            "EXPLAIN to confirm the planner actually uses your index. Interview "
            "signal: recognising when a slow query is a missing index versus an "
            "N+1 access pattern."
        ),
    ),
    m.TheoryDoc(
        id="th_idempotency",
        title="Idempotency and the Double-Entry Ledger",
        roles=["Backend Engineer"],
        skills=["System design fundamentals", "Relational modelling & SQL"],
        interview_frequency="high",
        content=(
            "An idempotent operation can be retried safely: the same idempotency key "
            "yields the same result instead of charging a card twice. Store the key "
            "with the response of the first request; on retry, return the stored "
            "response. Payments use double-entry bookkeeping: every transaction "
            "writes balanced debit and credit entries whose amounts sum to exactly "
            "zero, which makes the ledger auditable and self-checking. Combine this "
            "with database transactions (ACID) so partial writes never leave the "
            "ledger unbalanced. Interviewers ask how you guarantee exactly-once "
            "effects over an at-least-once network."
        ),
    ),
    m.TheoryDoc(
        id="th_caching",
        title="Caching Strategies and Invalidation",
        roles=["Backend Engineer"],
        skills=["Caching"],
        interview_frequency="medium",
        content=(
            "A cache trades freshness for speed. Cache-aside (lazy) loading reads "
            "from cache and falls back to the database on a miss, then populates the "
            "cache; it is simple but can serve stale data. Write-through updates the "
            "cache and store together for consistency at higher write cost. The hard "
            "part is invalidation: set TTLs, and on writes either update or delete "
            "the affected keys. Beware the thundering herd when a hot key expires and "
            "many requests hit the database at once — mitigate with a short lock or "
            "request coalescing. Interviewers explore cache consistency and what you "
            "cache versus what you must always read fresh."
        ),
    ),
    m.TheoryDoc(
        id="th_rest",
        title="REST API Design That Passes Review",
        roles=["Backend Engineer"],
        skills=["REST API design"],
        interview_frequency="medium",
        content=(
            "A well-designed REST API models resources as nouns and uses HTTP verbs "
            "for actions: GET is safe and cacheable, POST creates, PUT/PATCH update, "
            "DELETE removes. Return correct status codes — 200/201 for success, 400 "
            "for bad input, 401 versus 403 for auth versus permission, 404 for "
            "missing, 429 for rate limits, 500 for server faults. Validate input at "
            "the boundary and never trust the client. Paginate list endpoints and "
            "keep responses consistent. Version your API so changes do not break "
            "clients. Code reviewers look for consistent error shapes and proper "
            "status codes far more than clever routing."
        ),
    ),
]
