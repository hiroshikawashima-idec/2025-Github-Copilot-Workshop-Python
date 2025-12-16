import os
import json
from flask import Flask, render_template, jsonify, request

# Set template and static folders explicitly (defaults are fine, but explicit is clearer)
app = Flask(__name__, static_folder='static', template_folder='templates')

PROGRESS_FILE = os.path.join(os.path.dirname(__file__), 'progress.json')


def load_progress():
    if os.path.exists(PROGRESS_FILE):
        try:
            with open(PROGRESS_FILE, 'r', encoding='utf-8') as fh:
                return json.load(fh)
        except Exception:
            pass
    return {"completed": 0, "focused_seconds": 0}


def save_progress(data):
    with open(PROGRESS_FILE, 'w', encoding='utf-8') as fh:
        json.dump(data, fh)


@app.route('/')
def index():
    # Render the main static page with the timer (shows "25:00")
    return render_template('index.html')


@app.route('/hello')
def hello():
    # Simple route to satisfy the "Hello, World!" step
    return 'Hello, World!'


@app.route('/api/progress', methods=['GET'])
def get_progress():
    return jsonify(load_progress())


@app.route('/api/progress', methods=['POST'])
def post_progress():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({'error': 'invalid payload'}), 400
    try:
        delta_completed = int(data.get('completed', 0))
        delta_seconds = int(data.get('focused_seconds', 0))
    except Exception:
        return jsonify({'error': 'invalid payload'}), 400
    if delta_completed < 0 or delta_seconds < 0:
        return jsonify({'error': 'negative values not allowed'}), 400
    progress = load_progress()
    progress['completed'] = progress.get('completed', 0) + delta_completed
    progress['focused_seconds'] = progress.get('focused_seconds', 0) + delta_seconds
    try:
        save_progress(progress)
    except Exception:
        return jsonify({'error': 'could not save'}), 500
    return jsonify(progress)


def create_app():
    """Factory for creating the Flask app (useful in tests)."""
    return app


if __name__ == '__main__':
    app.run(debug=True)
