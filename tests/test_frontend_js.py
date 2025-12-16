import os
import sys
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))


def test_timer_js_contains_pomodoro_vars():
    with open('static/timer.js', 'r', encoding='utf-8') as fh:
        js = fh.read()
    assert 'WORK_SECONDS' in js
    assert 'BREAK_SECONDS' in js
    assert 'mode' in js
    assert 'postProgressToServer' in js
    assert 'notifyAndBeep' in js
    # ensure settings persistence keys exist
    assert 'pomodoro_autoswitch' in js
    assert 'pomodoro_work' in js
