"""
Chart Recommendation Engine — post-processes query results to determine
optimal chart types and data formatting.
"""

import pandas as pd
import numpy as np


def analyze_and_format_data(df: pd.DataFrame, charts_config: list) -> list:
    """
    Take query results (DataFrame) and chart configs from LLM,
    then format data for frontend Recharts consumption.
    """
    formatted_charts = []

    for chart in charts_config:
        chart_type = chart.get("type", "bar")
        title = chart.get("title", "Chart")
        description = chart.get("description", "")

        try:
            if chart_type == "kpi":
                formatted = _format_kpi(df, chart)
            elif chart_type == "pie":
                formatted = _format_pie(df, chart)
            elif chart_type == "line":
                formatted = _format_line_bar(df, chart)
            elif chart_type == "bar":
                formatted = _format_line_bar(df, chart)
            elif chart_type == "scatter":
                formatted = _format_scatter(df, chart)
            elif chart_type == "histogram":
                formatted = _format_histogram(df, chart)
            else:
                formatted = _format_line_bar(df, chart)

            formatted_charts.append({
                "type": chart_type,
                "title": title,
                "description": description,
                "data": formatted,
            })
        except Exception:
            # If one chart fails, still try others
            formatted_charts.append({
                "type": chart_type,
                "title": title,
                "description": description,
                "data": _fallback_format(df),
            })

    # If LLM returned no chart configs, auto-detect
    if not formatted_charts:
        formatted_charts = auto_detect_charts(df)

    return formatted_charts


def _format_kpi(df: pd.DataFrame, config: dict) -> dict:
    """Format data for a KPI metric card."""
    value_col = config.get("value_column") or config.get("y_axis")
    if value_col and value_col in df.columns:
        value = df[value_col].iloc[0]
    else:
        # Take the first numeric column's first value
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        if len(numeric_cols) > 0:
            value = df[numeric_cols[0]].iloc[0]
        else:
            value = df.iloc[0, 0]

    # Try to convert to Python native type
    if hasattr(value, "item"):
        value = value.item()

    return {"value": value}


def _format_pie(df: pd.DataFrame, config: dict) -> list:
    """Format data for a pie/donut chart."""
    x_col = config.get("x_axis")
    y_col = config.get("y_axis")

    if x_col and y_col and x_col in df.columns and y_col in df.columns:
        data = []
        for _, row in df.iterrows():
            val = row[y_col]
            if hasattr(val, "item"):
                val = val.item()
            data.append({"name": str(row[x_col]), "value": float(val)})
        return data

    # Fallback: first string col as name, first numeric col as value
    str_cols = df.select_dtypes(include=["object"]).columns
    num_cols = df.select_dtypes(include=[np.number]).columns
    if len(str_cols) > 0 and len(num_cols) > 0:
        data = []
        for _, row in df.iterrows():
            val = row[num_cols[0]]
            if hasattr(val, "item"):
                val = val.item()
            data.append({"name": str(row[str_cols[0]]), "value": float(val)})
        return data

    return _fallback_format(df)


def _format_line_bar(df: pd.DataFrame, config: dict) -> list:
    """Format data for line or bar charts."""
    x_col = config.get("x_axis")
    y_col = config.get("y_axis")

    if x_col and x_col in df.columns:
        result = []
        for _, row in df.iterrows():
            entry = {"name": str(row[x_col])}
            if y_col and y_col in df.columns:
                val = row[y_col]
                if hasattr(val, "item"):
                    val = val.item()
                entry["value"] = val
            else:
                # Add all numeric columns
                for col in df.select_dtypes(include=[np.number]).columns:
                    if col != x_col:
                        val = row[col]
                        if hasattr(val, "item"):
                            val = val.item()
                        entry[col] = val
            result.append(entry)
        return result

    return _fallback_format(df)


def _format_scatter(df: pd.DataFrame, config: dict) -> list:
    """Format data for scatter plots."""
    x_col = config.get("x_axis")
    y_col = config.get("y_axis")

    if x_col and y_col and x_col in df.columns and y_col in df.columns:
        data = []
        for _, row in df.iterrows():
            x_val = row[x_col]
            y_val = row[y_col]
            if hasattr(x_val, "item"):
                x_val = x_val.item()
            if hasattr(y_val, "item"):
                y_val = y_val.item()
            data.append({"x": x_val, "y": y_val})
        return data

    return _fallback_format(df)


def _format_histogram(df: pd.DataFrame, config: dict) -> list:
    """Format data for histograms (binned bar chart)."""
    x_col = config.get("x_axis")
    if x_col and x_col in df.columns:
        values = df[x_col].dropna()
        if pd.api.types.is_numeric_dtype(values):
            counts, bin_edges = np.histogram(values, bins=10)
            data = []
            for i in range(len(counts)):
                data.append({
                    "name": f"{bin_edges[i]:.1f}-{bin_edges[i+1]:.1f}",
                    "value": int(counts[i]),
                })
            return data

    return _fallback_format(df)


def _fallback_format(df: pd.DataFrame) -> list:
    """Fallback: convert entire DataFrame to list of dicts."""
    result = []
    for _, row in df.iterrows():
        entry = {}
        for col in df.columns:
            val = row[col]
            if hasattr(val, "item"):
                val = val.item()
            elif pd.isna(val):
                val = None
            entry[str(col)] = val
        result.append(entry)
    return result


def auto_detect_charts(df: pd.DataFrame) -> list:
    """Auto-detect appropriate charts when LLM doesn't specify."""
    charts = []
    str_cols = list(df.select_dtypes(include=["object"]).columns)
    num_cols = list(df.select_dtypes(include=[np.number]).columns)

    # Single row, single value → KPI
    if len(df) == 1 and len(num_cols) >= 1:
        for col in num_cols[:3]:
            val = df[col].iloc[0]
            if hasattr(val, "item"):
                val = val.item()
            charts.append({
                "type": "kpi",
                "title": col.replace("_", " ").title(),
                "description": f"Value of {col}",
                "data": {"value": val},
            })
        return charts

    # Categorical + numeric → bar chart
    if len(str_cols) >= 1 and len(num_cols) >= 1:
        data = []
        for _, row in df.iterrows():
            entry = {"name": str(row[str_cols[0]])}
            val = row[num_cols[0]]
            if hasattr(val, "item"):
                val = val.item()
            entry["value"] = val
            data.append(entry)

        charts.append({
            "type": "bar",
            "title": f"{num_cols[0].replace('_', ' ').title()} by {str_cols[0].replace('_', ' ').title()}",
            "description": "Auto-detected bar chart",
            "data": data,
        })

        # If small number of categories, also add pie
        if len(df) <= 8:
            charts.append({
                "type": "pie",
                "title": f"{num_cols[0].replace('_', ' ').title()} Distribution",
                "description": "Proportional breakdown",
                "data": data,
            })

    return charts if charts else [{
        "type": "bar",
        "title": "Query Results",
        "description": "Data visualization",
        "data": _fallback_format(df),
    }]
