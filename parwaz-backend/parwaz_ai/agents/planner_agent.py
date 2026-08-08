"""The Parwaz AI planner agent.

Wires the Gemini LLM to every LangChain tool via a tool-calling agent.
Used for the free-form "AI Travel Chat" feature; the structured full-trip
generation flow (services/itinerary_service.py) calls the tools directly
for deterministic, fully-populated output instead of relying on the agent
to decide which tools to call.
"""

from __future__ import annotations

from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

from parwaz_ai.prompts.planner_prompt import build_chat_system_prompt
from parwaz_ai.tools.attractions_tool import attractions_tool
from parwaz_ai.tools.budget_tool import budget_tool
from parwaz_ai.tools.flight_tool import flight_tool
from parwaz_ai.tools.hotel_tool import hotel_tool
from parwaz_ai.tools.maps_tool import maps_tool
from parwaz_ai.tools.packing_tool import packing_tool
from parwaz_ai.tools.restaurants_tool import restaurants_tool
from parwaz_ai.tools.weather_tool import weather_tool
from parwaz_ai.utils.helpers import get_llm
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)

ALL_TOOLS = [
    weather_tool,
    flight_tool,
    hotel_tool,
    maps_tool,
    attractions_tool,
    restaurants_tool,
    budget_tool,
    packing_tool,
]


def create_planner_agent(verbose: bool = False) -> AgentExecutor:
    """Build and return an AgentExecutor for the free-form travel chat."""
    llm = get_llm()

    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", build_chat_system_prompt()),
            MessagesPlaceholder("chat_history", optional=True),
            ("human", "{input}"),
            MessagesPlaceholder("agent_scratchpad"),
        ]
    )

    agent = create_tool_calling_agent(llm=llm, tools=ALL_TOOLS, prompt=prompt)
    executor = AgentExecutor(
        agent=agent,
        tools=ALL_TOOLS,
        verbose=verbose,
        handle_parsing_errors=True,
        max_iterations=8,
    )
    logger.info("Planner agent created with %d tools", len(ALL_TOOLS))
    return executor
