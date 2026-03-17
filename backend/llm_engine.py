"""
LLM Engine — Google Gemini integration for NL→SQL + chart recommendations.
"""

import json
import re
import google.generativeai as genai
from database import get_schema_info

API_KEY = "AIzaSyCLy7AKyA15tJYeqhoMlIEW3lkJwkCUjes"
genai.configure(api_key=API_KEY)

model = genai.GenerativeModel("gemini-2.0-flash")


SYSTEM_PROMPT = """You are a Business Intelligence SQL assistant. You help non-technical executives get insights from their data.

Given a database schema and a user's natural language question, you must:
1. Generate a valid SQLite SQL query to answer the question
2. Recommend the best chart type(s) to visualize the results
3. Provide a brief insight title for each chart

IMPORTANT RULES:
- Only generate SELECT queries. Never generate INSERT, UPDATE, DELETE, DROP, or ALTER.
- Use only tables and columns that exist in the provided schema.
- If the question cannot be answered with the available data, set "error" to a helpful message.
- Always return valid JSON.

Respond ONLY with a JSON object in this exact format (no markdown, no code fences):
{
  "sql": "SELECT ...",
  "charts": [
    {
      "type": "line|bar|pie|kpi|scatter|histogram",
      "title": "Chart Title",
      "x_axis": "column_name_for_x",
      "y_axis": "column_name_for_y",
      "description": "Brief description of the insight"
    }
  ],
  "summary": "One sentence summary of what the data shows",
  "error": null
}

If the request cannot be answered:
{
  "sql": null,
  "charts": [],
  "summary": null,
  "error": "I couldn't find data for that — try rephrasing your question."
}

Chart type guidelines:
- Time-series data → "line"
- Category comparisons → "bar"
- Part-to-whole / percentages → "pie"
- Single aggregate number → "kpi"
- Two numeric variables → "scatter"
- Distribution of values → "histogram"

For KPI charts, use format:
{
  "type": "kpi",
  "title": "Total Revenue",
  "value_column": "column_name",
  "description": "Brief context"
}

You may return multiple charts if the question warrants multi-faceted analysis.
"""


def process_query(user_question: str, conversation_history: list = None) -> dict:
    """
    Process a natural language query:
    1. Get the current database schema
    2. Send to Gemini with prompt engineering
    3. Return structured response with SQL + chart recommendations
    """
    schema = get_schema_info()

    if schema == "No tables found in the database.":
        return {
            "sql": None,
            "charts": [],
            "summary": None,
            "error": "No data has been uploaded yet. Please upload a CSV file first.",
        }

    # Build conversation context
    messages = []
    if conversation_history:
        for msg in conversation_history[-6:]:  # Keep last 6 messages for context
            messages.append(msg)

    prompt = f"""{SYSTEM_PROMPT}

DATABASE SCHEMA:
{schema}

USER QUESTION: {user_question}

{"CONVERSATION CONTEXT: " + json.dumps(messages) if messages else ""}

Return ONLY the JSON response:"""

    try:
        response = model.generate_content(prompt)
        response_text = response.text.strip()

        # Clean up response — strip markdown code fences if present
        if response_text.startswith("```"):
            response_text = re.sub(r"^```(?:json)?\s*", "", response_text)
            response_text = re.sub(r"\s*```$", "", response_text)

        result = json.loads(response_text)

        # Validate structure
        if "sql" not in result:
            result["sql"] = None
        if "charts" not in result:
            result["charts"] = []
        if "summary" not in result:
            result["summary"] = None
        if "error" not in result:
            result["error"] = None

        return result

    except json.JSONDecodeError:
        return {
            "sql": None,
            "charts": [],
            "summary": None,
            "error": "I had trouble understanding the data format. Please try again.",
        }
    except Exception as e:
        return {
            "sql": None,
            "charts": [],
            "summary": None,
            "error": f"An error occurred: {str(e)}",
        }
