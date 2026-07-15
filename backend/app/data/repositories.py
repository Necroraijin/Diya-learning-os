"""Repository interfaces + in-memory implementations.

These are the seams where the real database plugs in last. Swap the
`get_*_repo()` factories to return Postgres/Neo4j-backed implementations of the
same ABCs and nothing above the data layer changes.
"""

from __future__ import annotations

import abc
from functools import lru_cache

from . import models as m


# ------------------------------- interfaces -------------------------------- #


class LearnerRepository(abc.ABC):
    @abc.abstractmethod
    def save_profile(self, p: m.LearnerProfile) -> m.LearnerProfile: ...
    @abc.abstractmethod
    def get_profile(self, learner_id: str) -> m.LearnerProfile | None: ...
    @abc.abstractmethod
    def save_graph(self, g: m.LearnerGraph) -> m.LearnerGraph: ...
    @abc.abstractmethod
    def get_graph(self, learner_id: str) -> m.LearnerGraph | None: ...


class PlaybookRepository(abc.ABC):
    @abc.abstractmethod
    def save(self, pb: m.Playbook) -> m.Playbook: ...
    @abc.abstractmethod
    def get_for_learner(self, learner_id: str) -> m.Playbook | None: ...


class TheoryRepository(abc.ABC):
    @abc.abstractmethod
    def add(self, doc: m.TheoryDoc) -> None: ...
    @abc.abstractmethod
    def all(self) -> list[m.TheoryDoc]: ...
    @abc.abstractmethod
    def get(self, doc_id: str) -> m.TheoryDoc | None: ...


class InterviewRepository(abc.ABC):
    @abc.abstractmethod
    def save(self, s: m.InterviewSession) -> m.InterviewSession: ...
    @abc.abstractmethod
    def get(self, session_id: str) -> m.InterviewSession | None: ...
    @abc.abstractmethod
    def for_learner(self, learner_id: str) -> list[m.InterviewSession]: ...


# ------------------------- in-memory implementations ----------------------- #


class InMemoryLearnerRepo(LearnerRepository):
    def __init__(self) -> None:
        self._profiles: dict[str, m.LearnerProfile] = {}
        self._graphs: dict[str, m.LearnerGraph] = {}

    def save_profile(self, p): self._profiles[p.id] = p; return p
    def get_profile(self, learner_id): return self._profiles.get(learner_id)
    def save_graph(self, g): self._graphs[g.learner_id] = g; return g
    def get_graph(self, learner_id): return self._graphs.get(learner_id)


class InMemoryPlaybookRepo(PlaybookRepository):
    def __init__(self) -> None:
        self._by_learner: dict[str, m.Playbook] = {}

    def save(self, pb): self._by_learner[pb.learner_id] = pb; return pb
    def get_for_learner(self, learner_id): return self._by_learner.get(learner_id)


class InMemoryTheoryRepo(TheoryRepository):
    def __init__(self) -> None:
        self._docs: dict[str, m.TheoryDoc] = {}

    def add(self, doc): self._docs[doc.id] = doc
    def all(self): return list(self._docs.values())
    def get(self, doc_id): return self._docs.get(doc_id)


class InMemoryInterviewRepo(InterviewRepository):
    def __init__(self) -> None:
        self._sessions: dict[str, m.InterviewSession] = {}

    def save(self, s): self._sessions[s.id] = s; return s
    def get(self, session_id): return self._sessions.get(session_id)
    def for_learner(self, learner_id):
        return [s for s in self._sessions.values() if s.learner_id == learner_id]


# --------------------------------- factories ------------------------------- #
# lru_cache => process-wide singletons (in-memory store persists for the run).


@lru_cache
def get_learner_repo() -> LearnerRepository:
    return InMemoryLearnerRepo()


@lru_cache
def get_playbook_repo() -> PlaybookRepository:
    return InMemoryPlaybookRepo()


@lru_cache
def get_theory_repo() -> TheoryRepository:
    return InMemoryTheoryRepo()


@lru_cache
def get_interview_repo() -> InterviewRepository:
    return InMemoryInterviewRepo()
