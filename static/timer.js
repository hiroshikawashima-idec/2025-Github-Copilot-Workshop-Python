// Simple Pomodoro countdown (25:00) with Start and Reset buttons and SVG progress
(function(){
    // Work and break durations are mutable and can be persisted
    let WORK_SECONDS = 25 * 60;
    let BREAK_SECONDS = 5 * 60; // can be changed by settings
    let remaining = WORK_SECONDS;
    let timerId = null;
    let progressCircle = null;
    let circumference = 0;

    function pad(n){ return n.toString().padStart(2, '0'); }

    function formatTime(seconds){
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${pad(m)}:${pad(s)}`;
    }

    function updateDisplay(){
        const el = document.querySelector('.timer');
        if(el) el.textContent = formatTime(remaining);
        updateProgress();
    }

    function setupProgress(){
        progressCircle = document.querySelector('.progress-ring__progress');
        if(!progressCircle) return;
        const r = progressCircle.getAttribute('r');
        circumference = 2 * Math.PI * r;
        progressCircle.style.strokeDasharray = `${circumference}`;
        // Start with a small initial visual progress to match mock (e.g., 28% done)
        const INITIAL_PROGRESS = 0.28;
        const initialOffset = Math.round(circumference * (1 - INITIAL_PROGRESS));
        progressCircle.style.strokeDashoffset = `${initialOffset}`;
    }

    // Progress counters (frontend only)
    // Mode and behavior (WORK_SECONDS and BREAK_SECONDS declared above)
    let mode = 'work'; // 'work' or 'break'
    let autoSwitch = true;

    let completedCount = 0;
    let totalFocusedSeconds = 0;

    function formatDuration(seconds){
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        if(h > 0) return `${h}時間${m}分`;
        return `${m}分`;
    }

    function updateProgress(){
        if(!progressCircle || circumference === 0) return;
        const total = (mode === 'work') ? WORK_SECONDS : BREAK_SECONDS;
        const progress = 1 - (remaining / total); // 0 -> 1
        progressCircle.style.strokeDashoffset = `${Math.max(0, Math.min(circumference, circumference - progress * circumference))}`;
    }

    function updateProgressDisplay(){
        const cEl = document.querySelector('.progress-completed-count');
        const tEl = document.querySelector('.progress-total-time');
        if(cEl) cEl.textContent = completedCount;
        if(tEl) tEl.textContent = formatDuration(totalFocusedSeconds);
    }

    function postProgressToServer(deltaCompleted, deltaSeconds){
        fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: deltaCompleted, focused_seconds: deltaSeconds })
        }).then(r => r.json()).then(data => {
            // Update local counters if server returns authoritative values
            if(typeof data.completed === 'number') completedCount = data.completed;
            if(typeof data.focused_seconds === 'number') totalFocusedSeconds = data.focused_seconds;
            updateProgressDisplay();
        }).catch(()=>{});
    }

    function notifyAndBeep(msg){
        // Notification
        if(window.Notification && Notification.permission === 'granted'){
            new Notification(msg);
        } else if(window.Notification && Notification.permission !== 'denied'){
            Notification.requestPermission().then(p => { if(p === 'granted') new Notification(msg); });
        }
        // Simple beep via WebAudio
        try{
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = 880;
            g.gain.value = 0.05;
            o.connect(g);
            g.connect(ctx.destination);
            o.start();
            setTimeout(()=>{ o.stop(); ctx.close(); }, 200);
        }catch(e){/* ignore on unsupported env */}
    }

    function switchMode(nextMode){
        mode = nextMode;
        const statusEl = document.querySelector('.status');
        if(statusEl) statusEl.textContent = (mode === 'work') ? '作業中' : '休憩中';
    }

    function start(){
        if(timerId) return; // already running
        const startBtn = document.querySelector('.btn-start');
        if(startBtn) startBtn.disabled = true;
        timerId = setInterval(()=>{
            if(remaining <= 0){
                clearInterval(timerId);
                timerId = null;
                if(mode === 'work'){
                    completedCount += 1;
                    totalFocusedSeconds += WORK_SECONDS;
                    postProgressToServer(1, WORK_SECONDS);
                }
                updateProgressDisplay();
                notifyAndBeep(mode === 'work' ? '作業が終了しました' : '休憩が終了しました');

                if(autoSwitch){
                    if(mode === 'work'){
                        switchMode('break');
                        remaining = BREAK_SECONDS;
                        start();
                    } else {
                        switchMode('work');
                        remaining = WORK_SECONDS;
                        start();
                    }
                } else {
                    const startBtn2 = document.querySelector('.btn-start');
                    if(startBtn2) startBtn2.disabled = false;
                }
                return;
            }
            remaining -= 1;
            updateDisplay();
        }, 1000);
    }

    function reset(){
        if(timerId){
            clearInterval(timerId);
            timerId = null;
        }
        remaining = (mode === 'work') ? WORK_SECONDS : BREAK_SECONDS;
        updateDisplay();
        const startBtn = document.querySelector('.btn-start');
        if(startBtn) startBtn.disabled = false;
    }

    document.addEventListener('DOMContentLoaded', ()=>{
        setupProgress();
        // load settings from localStorage if present
        try{
            const storedWork = parseInt(localStorage.getItem('pomodoro_work'), 10);
            const storedBreak = parseInt(localStorage.getItem('pomodoro_break'), 10);
            const storedAuto = localStorage.getItem('pomodoro_autoswitch');
            if(!isNaN(storedWork) && storedWork > 0){
                WORK_SECONDS = storedWork * 60;
                const inputWork = document.querySelector('.input-work'); if(inputWork) inputWork.value = storedWork;
            }
            if(!isNaN(storedBreak) && storedBreak > 0){
                BREAK_SECONDS = storedBreak * 60;
                const inputBreak = document.querySelector('.input-break'); if(inputBreak) inputBreak.value = storedBreak;
            }
            if(storedAuto !== null){
                autoSwitch = (storedAuto === '1');
                const autoEl = document.querySelector('.input-autoswitch'); if(autoEl) autoEl.checked = autoSwitch;
            }
        }catch(e){}

        // fetch persisted progress from server
        fetch('/api/progress').then(r => r.json()).then(data => {
            if(data){
                completedCount = data.completed || 0;
                totalFocusedSeconds = data.focused_seconds || 0;
                updateProgressDisplay();
            }
        }).catch(()=>{}).finally(()=>{
            updateDisplay();
            updateProgressDisplay();
            const startBtn = document.querySelector('.btn-start');
            const resetBtn = document.querySelector('.btn-reset');
            if(startBtn) startBtn.addEventListener('click', start);
            if(resetBtn) resetBtn.addEventListener('click', reset);
        });
        // settings panel
        const settingsBtn = document.querySelector('.btn-settings');
        if(settingsBtn){
            const panel = document.querySelector('.settings-panel');
            settingsBtn.addEventListener('click', ()=>{ if(panel) panel.classList.toggle('open'); });
            const saveBtn = document.querySelector('.settings-save');
            if(saveBtn){
                saveBtn.addEventListener('click', ()=>{
                    const w = parseInt(document.querySelector('.input-work')?.value || '25', 10);
                    const b = parseInt(document.querySelector('.input-break')?.value || '5', 10);
                    const auto = !!document.querySelector('.input-autoswitch')?.checked;
                    WORK_SECONDS = Math.max(60, w * 60);
                    BREAK_SECONDS = Math.max(60, b * 60);
                    autoSwitch = auto;
                    try{ localStorage.setItem('pomodoro_work', String(w)); localStorage.setItem('pomodoro_break', String(b)); localStorage.setItem('pomodoro_autoswitch', auto ? '1' : '0'); }catch(e){}
                    // update remaining depending on mode
                    if(mode === 'break') remaining = BREAK_SECONDS;
                    if(mode === 'work') remaining = WORK_SECONDS;
                    // close
                    const panel = document.querySelector('.settings-panel'); if(panel) panel.classList.remove('open');
                    updateDisplay();
                });
            }
        }
    });
})();