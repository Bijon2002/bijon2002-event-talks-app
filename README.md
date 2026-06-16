# BigQuery Release Notes Tracker

A premium web application built with Python Flask and vanilla HTML, CSS, and JavaScript. The application fetches the official Google Cloud BigQuery Release Notes RSS/Atom feed, parses the entries, and renders them in a sleek, responsive dark-mode dashboard. Users can browse, search, refresh the feed on demand, and select and customize individual updates to post on Twitter/X.

## 🚀 Features

*   **Real-time Atom Feed Integration**: Fetches release notes directly from the official Google Cloud BigQuery RSS/Atom XML feed.
*   **Aesthetic UI**: Premium dark mode designed with glowing radial backgrounds, glassmorphism, responsive grids, and modern typography.
*   **Interactive Search & Filter**: Easily search and filter updates by date, content, or type (e.g., *Feature*, *Fix*, *Changed*) instantly as you type.
*   **Twitter/X Web Intent Integration**:
    *   Dedicated **Tweet** button for every release note card.
    *   **Custom Tweet Editor Modal** allowing you to preview and customize the text before tweeting.
    *   **Character Counter** with warnings to keep the tweet within the 280-character limit.
*   **On-Demand Refresh**: Interactive refresh button featuring loading states and spinners.

## 🛠️ Tech Stack

*   **Backend**: Python 3.13+, [Flask](https://flask.palletsprojects.com/)
*   **Frontend**: Vanilla HTML5, CSS3 (Custom design tokens & animations), ES6 JavaScript

## 📂 Project Structure

```text
├── app.py                  # Flask application & Atom feed XML parser
├── templates/
│   └── index.html          # Semantic HTML structure & Layout
├── static/
│   ├── style.css           # Premium glassmorphic styling & layouts
│   └── app.js              # State management, Search, Modal & Tweet intent
├── .gitignore              # Configured paths to ignore standard build/logs
└── README.md               # Documentation
```

## ⚙️ Setup and Installation

### Prerequisites

Ensure you have Python 3 installed. You can check your version using:
```bash
python --version
```

### Installation Steps

1.  **Clone the repository** (if not already local):
    ```bash
    git clone https://github.com/Bijon2002/bijon2002-event-talks-app.git
    cd bijon2002-event-talks-app
    ```

2.  **Create and activate a virtual environment** (optional but recommended):
    ```bash
    python -m venv venv
    # On Windows:
    venv\Scripts\activate
    # On macOS/Linux:
    source venv/bin/activate
    ```

3.  **Install Flask**:
    ```bash
    pip install flask requests
    ```

4.  **Run the application**:
    ```bash
    python app.py
    ```

5.  **Open the web app**:
    Open your browser and navigate to `http://127.0.0.1:5000`.
