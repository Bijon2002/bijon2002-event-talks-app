import re
import xml.etree.ElementTree as ET
from datetime import datetime
import requests
from flask import Flask, jsonify, render_template

app = Flask(__name__)

# Atom feed namespace
ATOM_NS = {"atom": "http://www.w3.org/2005/Atom"}


def parse_release_notes(xml_content):
    """Parses Atom XML release notes feed and returns a structured list of entries."""
    try:
        root = ET.fromstring(xml_content)
        entries_data = []

        for entry in root.findall("atom:entry", ATOM_NS):
            title = entry.find("atom:title", ATOM_NS)
            title_text = title.text if title is not None else "Unknown Date"

            updated = entry.find("atom:updated", ATOM_NS)
            updated_text = updated.text if updated is not None else ""

            link = entry.find("atom:link[@rel='alternate']", ATOM_NS)
            if link is None:
                link = entry.find("atom:link", ATOM_NS)
            url = link.attrib.get("href", "") if link is not None else ""

            content_el = entry.find("atom:content", ATOM_NS)
            html_content = content_el.text if content_el is not None else ""

            # Standardize date format for display
            date_display = title_text
            try:
                if updated_text:
                    # Parse '2026-06-15T00:00:00-07:00' -> '2026-06-15'
                    dt = datetime.fromisoformat(updated_text)
                    date_display = dt.strftime("%b %d, %Y")
            except Exception:
                pass

            # Parse content HTML to extract separate updates (e.g., sections starting with h3/h4)
            # BigQuery release notes feed typically wraps individual updates in <h3>/<h4> labels like "Feature", "Changed", "Deprecated", etc.
            # We can extract text or keep them formatted. Let's do both:
            # We can also strip tags to get a clean text version for tweeting.
            text_only = re.sub(
                r"<[^>]+>", " ", html_content
            )  # basic HTML tags strip
            text_only = re.sub(r"\s+", " ", text_only).strip()

            entries_data.append(
                {
                    "date": date_display,
                    "raw_date": updated_text,
                    "title": title_text,
                    "url": url,
                    "html": html_content,
                    "text": text_only,
                }
            )

        return entries_data
    except Exception as e:
        print(f"Error parsing feed: {e}")
        return []


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/release-notes")
def get_release_notes():
    url = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"
    try:
        response = requests.get(url, timeout=10)
        if response.status_code != 200:
            return (
                jsonify(
                    {
                        "error": f"Failed to fetch feed: Status {response.status_code}"
                    }
                ),
                500,
            )

        notes = parse_release_notes(response.content)
        return jsonify({"success": True, "notes": notes})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
