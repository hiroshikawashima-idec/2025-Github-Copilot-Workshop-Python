import os
import json
import sys
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app, PROGRESS_FILE


@pytest.fixture
def client(tmp_path):
    # Ensure a clean progress file location for the test
    if os.path.exists(PROGRESS_FILE):
        os.remove(PROGRESS_FILE)
    app = create_app()
    app.testing = True
    with app.test_client() as client:
        yield client
    # cleanup
    if os.path.exists(PROGRESS_FILE):
        os.remove(PROGRESS_FILE)


def test_get_progress_defaults_zero(client):
    resp = client.get('/api/progress')
    assert resp.status_code == 200
    data = resp.get_json()
    assert data['completed'] == 0
    assert data['focused_seconds'] == 0


def test_post_progress_adds_and_persists(client):
    resp = client.post('/api/progress', json={"completed": 1, "focused_seconds": 1500})
    assert resp.status_code == 200
    data = resp.get_json()
    assert data['completed'] == 1
    assert data['focused_seconds'] == 1500

    # check persistence on disk
    assert os.path.exists(PROGRESS_FILE)
    with open(PROGRESS_FILE, 'r', encoding='utf-8') as fh:
        stored = json.load(fh)
    assert stored['completed'] == 1
    assert stored['focused_seconds'] == 1500

    # Post again
    resp = client.post('/api/progress', json={"completed": 2, "focused_seconds": 300})
    data = resp.get_json()
    assert data['completed'] == 3
    assert data['focused_seconds'] == 1800


def test_post_invalid_payload_returns_400(client):
    # negative values are not allowed
    resp = client.post('/api/progress', json={"completed": -1})
    assert resp.status_code == 400
    # malformed json
    resp = client.post('/api/progress', data='notjson', headers={'Content-Type': 'application/json'})
    assert resp.status_code == 400
    # ensure no file created
    assert not os.path.exists(PROGRESS_FILE)
