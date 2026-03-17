"""
Database module — SQLite connection, dynamic table creation, SQL execution.
"""

import os
import pandas as pd
from sqlalchemy import create_engine, text, inspect

DB_PATH = os.path.join(os.path.dirname(__file__), "data", "queryboard.db")
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

engine = create_engine(f"sqlite:///{DB_PATH}", echo=False)


def get_engine():
    return engine


def execute_sql(sql: str) -> pd.DataFrame:
    """Execute a SQL query and return results as a DataFrame."""
    with engine.connect() as conn:
        result = conn.execute(text(sql))
        columns = list(result.keys())
        rows = result.fetchall()
        df = pd.DataFrame(rows, columns=columns)
    return df


def get_schema_info() -> str:
    """Return a text description of all tables and their columns."""
    insp = inspect(engine)
    tables = insp.get_table_names()
    if not tables:
        return "No tables found in the database."

    schema_parts = []
    for table in tables:
        cols = insp.get_columns(table)
        col_descriptions = []
        for c in cols:
            col_descriptions.append(f"  - {c['name']} ({str(c['type'])})")
        schema_parts.append(f"Table: {table}\nColumns:\n" + "\n".join(col_descriptions))

    return "\n\n".join(schema_parts)


def create_table_from_df(table_name: str, df: pd.DataFrame):
    """Create a SQLite table from a Pandas DataFrame."""
    df.to_sql(table_name, engine, if_exists="replace", index=False)


def get_table_names() -> list[str]:
    """Return all table names."""
    insp = inspect(engine)
    return insp.get_table_names()


def get_table_preview(table_name: str, rows: int = 5) -> dict:
    """Return first N rows of a table as a dict."""
    df = execute_sql(f'SELECT * FROM "{table_name}" LIMIT {rows}')
    return {
        "columns": list(df.columns),
        "rows": df.values.tolist(),
        "total_columns": len(df.columns),
    }
