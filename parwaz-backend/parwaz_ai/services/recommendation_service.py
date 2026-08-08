"""Free-form AI Travel Chat, powered by the tool-calling planner agent.

Handles natural-language questions like "What should I eat in Tokyo?" or
"Can I travel with a $1000 budget?", calling tools where appropriate.
"""

from __future__ import annotations

from langchain_core.messages import AIMessage, HumanMessage

from parwaz_ai.agents.planner_agent import create_planner_agent
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)


class TravelChatSession:
    """Stateful wrapper around the planner agent for a single chat session."""

    def __init__(self, verbose: bool = False) -> None:
        self._executor = create_planner_agent(verbose=verbose)
        self._history: list[HumanMessage | AIMessage] = []

    def ask(self, question: str) -> str:
        logger.info("Travel chat question: %s", question)
        result = self._executor.invoke({"input": question, "chat_history": self._history})
        answer = result.get("output", "")
        self._history.append(HumanMessage(content=question))
        self._history.append(AIMessage(content=answer))
        return answer

    def reset(self) -> None:
        self._history.clear()
