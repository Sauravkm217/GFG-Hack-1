"""
CSV Loader — handles file upload, schema detection, and table creation.
"""

import re
import pandas as pd
from database import create_table_from_df


def sanitize_table_name(filename: str) -> str:
    """Create a clean table name from a filename."""
    name = filename.rsplit(".", 1)[0]  # Remove extension
    name = re.sub(r"[^a-zA-Z0-9_]", "_", name)  # Replace special chars
    name = re.sub(r"_+", "_", name).strip("_")  # Clean up underscores
    name = name.lower()
    if not name:
        name = "uploaded_data"
    return name


def load_csv(file_content: bytes, filename: str) -> dict:
    """
    Load a CSV file:
    1. Read into DataFrame
    2. Detect schema
    3. Create SQLite table
    4. Return preview
    """
    from io import BytesIO

    try:
        df = pd.read_csv(BytesIO(file_content))
    except Exception as e:
        return {"error": f"Failed to read CSV: {str(e)}"}

    if df.empty:
        return {"error": "The CSV file is empty."}

    # Clean column names
    df.columns = [
        re.sub(r"[^a-zA-Z0-9_]", "_", col.strip()).lower()
        for col in df.columns
    ]

    table_name = sanitize_table_name(filename)

    # Detect column types for schema info
    schema = []
    for col in df.columns:
        dtype = str(df[col].dtype)
        if "int" in dtype:
            col_type = "INTEGER"
        elif "float" in dtype:
            col_type = "REAL"
        elif "datetime" in dtype:
            col_type = "DATETIME"
        else:
            col_type = "TEXT"
        schema.append({"name": col, "type": col_type})

    # Create table
    create_table_from_df(table_name, df)

    # Preview (first 5 rows)
    preview_df = df.head(5)
    preview_rows = []
    for _, row in preview_df.iterrows():
        row_data = []
        for val in row:
            if pd.isna(val):
                row_data.append(None)
            elif hasattr(val, "item"):
                row_data.append(val.item())
            else:
                row_data.append(val)
        preview_rows.append(row_data)

    return {
        "table_name": table_name,
        "columns": [s["name"] for s in schema],
        "schema": schema,
        "preview_rows": preview_rows,
        "total_rows": len(df),
        "total_columns": len(df.columns),
    }
