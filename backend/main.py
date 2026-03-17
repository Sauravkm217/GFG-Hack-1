"""
QueryBoard — FastAPI Backend
Conversational AI Dashboard Builder API
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd

from database import execute_sql, get_schema_info, get_table_names, get_table_preview
from llm_engine import process_query
from chart_selector import analyze_and_format_data
from csv_loader import load_csv

app = FastAPI(
    title="QueryBoard API",
    description="Conversational BI Dashboard Builder",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response Models ────────────────────────────────────────

class QueryRequest(BaseModel):
    question: str
    conversation_history: list = []


class QueryResponse(BaseModel):
    sql: str | None = None
    charts: list = []
    summary: str | None = None
    error: str | None = None
    raw_data: list = []


# ── Routes ───────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "QueryBoard API is running", "version": "1.0.0"}


@app.post("/api/query", response_model=QueryResponse)
def query_data(request: QueryRequest):
    """Process a natural language query and return chart data."""
    # Step 1: Send to Gemini for SQL + chart recommendations
    llm_result = process_query(request.question, request.conversation_history)

    if llm_result.get("error"):
        return QueryResponse(error=llm_result["error"])

    sql = llm_result.get("sql")
    if not sql:
        return QueryResponse(error="Could not generate a query for your question.")

    # Step 2: Execute SQL
    try:
        df = execute_sql(sql)
    except Exception as e:
        return QueryResponse(
            sql=sql,
            error=f"Query execution failed: {str(e)}. Try rephrasing your question.",
        )

    if df.empty:
        return QueryResponse(
            sql=sql,
            error="The query returned no results. Try a different question.",
        )

    # Step 3: Format data for charts
    charts_config = llm_result.get("charts", [])
    formatted_charts = analyze_and_format_data(df, charts_config)

    # Step 4: Raw data for table view
    raw_data = df.head(100).to_dict(orient="records")

    return QueryResponse(
        sql=sql,
        charts=formatted_charts,
        summary=llm_result.get("summary"),
        raw_data=raw_data,
    )


@app.post("/api/upload")
async def upload_csv(file: UploadFile = File(...)):
    """Upload a CSV file and create a database table."""
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="File is empty.")

    result = load_csv(content, file.filename)

    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])

    return result


@app.get("/api/tables")
def list_tables():
    """List all available tables."""
    tables = get_table_names()
    result = []
    for t in tables:
        try:
            preview = get_table_preview(t, rows=3)
            result.append({
                "name": t,
                "columns": preview["columns"],
                "total_columns": preview["total_columns"],
            })
        except Exception:
            result.append({"name": t, "columns": [], "total_columns": 0})
    return {"tables": result}


@app.get("/api/schema")
def get_schema():
    """Get database schema information."""
    return {"schema": get_schema_info()}


@app.get("/api/table/{table_name}/preview")
def preview_table(table_name: str):
    """Get a preview of a table."""
    try:
        preview = get_table_preview(table_name)
        return preview
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Table not found: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
