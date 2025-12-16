import os
import sys
import pytest

# Ensure project root is importable when running tests
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app


@pytest.fixture
def client():
    app = create_app()
    app.testing = True
    with app.test_client() as client:
        yield client


def test_index_contains_timer(client):
    resp = client.get('/')
    assert resp.status_code == 200
    # Check the static timer text is present
    assert b'25:00' in resp.data
    # Check the start button exists in the HTML
    assert b'btn-start' in resp.data
    # Check the status and SVG progress ring exist
    html = resp.data.decode('utf-8')
    assert '作業中' in html
    assert 'progress-ring__progress' in html
    # Gradient id exists
    assert 'ringGradient' in html
    # Layout wrapper exists (single-card mode)
    assert 'app-layout' in html
    # Check the progress panel exists (inside container)
    assert '今日の進捗' in html
    assert 'progress-completed-count' in html
    assert 'progress-total-time' in html
    # Ensure inner white circle in SVG exists
    assert 'progress-ring__inner' in html
    # settings auto-switch exists
    assert 'input-autoswitch' in html
    # Check the CSS and JS are linked from /static
    assert b'/static/style.css' in resp.data
    assert b'/static/timer.js' in resp.data


def test_timer_js_contains_progress_vars():
    # Ensure the timer JS contains variables for progress tracking
    with open('static/timer.js', 'r', encoding='utf-8') as fh:
        js = fh.read()
    assert 'completedCount' in js
    assert 'totalFocusedSeconds' in js
    assert 'updateProgressDisplay' in js


def test_hello_route(client):
    resp = client.get('/hello')
    assert resp.status_code == 200
    assert resp.data == b'Hello, World!'
