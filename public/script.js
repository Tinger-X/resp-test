let testState = {
    currentRound: 0,
    totalRounds: 5,
    roundTimes: [],
    phase: 'idle',
    startTime: 0,
    timeoutIds: []
};

let leaderboardData = [];
let sortBy = 'avgTime';
let sortOrder = 'asc';

const COLOR_POOL = [
    '#FF6B6B', '#FF8E72', '#FFA96D', '#FFCC5C', '#FFE66D',
    '#C44DFF', '#9B59B6', '#8E44AD', '#5DADE2', '#3498DB',
    '#F39C12', '#D68910', '#E67E22', '#C0392B', '#E74C3C',
    '#9B59B6', '#8E44AD', '#2980B9', '#1ABC9C', '#16A085'
];

const leaderboardSection = document.getElementById('leaderboard-section');
const testSection = document.getElementById('test-section');
const resultSection = document.getElementById('result-section');
const leaderboardEl = document.getElementById('leaderboard');
const statusText = document.getElementById('status-text');
const roundDisplay = document.getElementById('round-display');
const resultDetails = document.getElementById('result-details');
const usernameInput = document.getElementById('username-input');

async function loadLeaderboard() {
    try {
        const res = await fetch('/api/leaderboard');
        leaderboardData = await res.json();
        sortAndRenderLeaderboard();
    } catch (e) {
        leaderboardData = [];
        renderLeaderboard([]);
    }
}

function sortAndRenderLeaderboard() {
    const sorted = [...leaderboardData].sort((a, b) => {
        const valA = a[sortBy];
        const valB = b[sortBy];
        if (sortOrder === 'asc') {
            return valA - valB;
        } else {
            return valB - valA;
        }
    });
    renderLeaderboard(sorted);
}

function renderLeaderboard(data) {
    if (data.length === 0) {
        leaderboardEl.innerHTML = `
            <div class="leaderboard-header">
                <span class="rank-col">名次</span>
                <span class="username-col">用户代号</span>
                <span class="date-col">测试日期</span>
                <span class="sortable-col" data-sort="avgTime">平均 ▼</span>
                <span class="sortable-col" data-sort="minTime">最佳</span>
                <span class="sortable-col" data-sort="maxTime">最差</span>
            </div>
            <p style="color: #999; text-align: center; margin-top: 20px;">暂无记录</p>
        `;
        return;
    }
    
    const avgSortIcon = sortBy === 'avgTime' ? (sortOrder === 'asc' ? '▼' : '▲') : '';
    const minSortIcon = sortBy === 'minTime' ? (sortOrder === 'asc' ? '▼' : '▲') : '';
    const maxSortIcon = sortBy === 'maxTime' ? (sortOrder === 'asc' ? '▼' : '▲') : '';
    
    leaderboardEl.innerHTML = `
        <div class="leaderboard-header">
            <span class="rank-col">名次</span>
            <span class="username-col">用户代号</span>
            <span class="date-col">测试日期</span>
            <span class="sortable-col ${sortBy === 'avgTime' ? 'active' : ''}" data-sort="avgTime">平均 ${avgSortIcon}</span>
            <span class="sortable-col ${sortBy === 'minTime' ? 'active' : ''}" data-sort="minTime">最佳 ${minSortIcon}</span>
            <span class="sortable-col ${sortBy === 'maxTime' ? 'active' : ''}" data-sort="maxTime">最差 ${maxSortIcon}</span>
        </div>
    ` + data.map((item, idx) => {
        let rankClass = '';
        if (idx === 0) rankClass = 'rank-1';
        else if (idx === 1) rankClass = 'rank-2';
        else if (idx === 2) rankClass = 'rank-3';
        return `
            <div class="leaderboard-item ${rankClass}">
                <span class="rank-col">${idx + 1}</span>
                <span class="username-col">${escapeHtml(item.username)}</span>
                <span class="date-col">${formatDate(item.timestamp)}</span>
                <span class="avg-col">${item.avgTime}ms</span>
                <span class="min-col">${item.minTime}ms</span>
                <span class="max-col">${item.maxTime}ms</span>
            </div>
        `;
    }).join('');
    
    addSortListeners();
}

function addSortListeners() {
    document.querySelectorAll('.sortable-col').forEach(col => {
        col.addEventListener('click', () => {
            const newSortBy = col.dataset.sort;
            if (sortBy === newSortBy) {
                sortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                sortBy = newSortBy;
                sortOrder = 'asc';
            }
            sortAndRenderLeaderboard();
        });
    });
}

function formatDate(timestamp) {
    if (!timestamp) return '-';
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function startTest() {
    testState = {
        currentRound: 0,
        totalRounds: 5,
        roundTimes: [],
        phase: 'ready',
        startTime: 0,
        timeoutIds: []
    };
    leaderboardSection.style.display = 'none';
    resultSection.style.display = 'none';
    testSection.style.display = 'flex';
    document.body.style.backgroundColor = '#e53935';
    statusText.textContent = '点击左键开始测试';
    roundDisplay.textContent = '';
}

function startRound() {
    clearAllTimeouts();
    testState.phase = 'waiting';
    testState.startTime = 0;
    document.body.style.backgroundColor = '#e53935';
    statusText.textContent = '等待变绿后点击鼠标左键';
    roundDisplay.textContent = `第 ${testState.currentRound + 1} / ${testState.totalRounds} 轮`;
    const delay1 = 1000 + Math.random() * 2000;
    testState.timeoutIds.push(setTimeout(() => {
        if (testState.phase !== 'waiting') return;
        startNonGreenLoop();
    }, delay1));
}

function startNonGreenLoop() {
    if (testState.phase !== 'waiting') return;
    const p = 0.6;
    if (Math.random() < p) {
        goGreen();
        return;
    }
    const randomColor = getRandomNonGreenColor();
    document.body.style.backgroundColor = randomColor;
    statusText.textContent = '还不是绿色哦';
    const delay = 500 + Math.random() * 1000;
    testState.timeoutIds.push(setTimeout(() => {
        if (testState.phase !== 'waiting') return;
        startNonGreenLoop();
    }, delay));
}

function getRandomNonGreenColor() {
    let color = COLOR_POOL[Math.floor(Math.random() * COLOR_POOL.length)];
    const currentColor = document.body.style.backgroundColor;
    while (color === currentColor || color === '#4caf50') {
        color = COLOR_POOL[Math.floor(Math.random() * COLOR_POOL.length)];
    }
    return color;
}

function goGreen() {
    testState.currentRound++;
    document.body.style.backgroundColor = '#4caf50';
    statusText.textContent = '点击!';
    testState.phase = 'green';
    testState.startTime = performance.now();
    updateTimer();
}

function updateTimer() {
    if (testState.phase !== 'green') return;
    const elapsed = Math.round(performance.now() - testState.startTime);
    statusText.textContent = `${elapsed}ms`;
    requestAnimationFrame(updateTimer);
}

function handleClick(e) {
    if (testSection.style.display !== 'flex') return;

    if (testState.phase === 'ready') {
        e.stopPropagation();
        startRound();
        return;
    }

    if (testState.phase === 'waiting') {
        e.stopPropagation();
        statusText.textContent = '太早了! 重新开始本轮';
        document.body.style.backgroundColor = '#ff9800';
        clearAllTimeouts();
        testState.timeoutIds.push(setTimeout(() => {
            startRound();
        }, 1500));
        return;
    }

    if (testState.phase === 'green') {
        e.stopPropagation();
        const elapsed = Math.round(performance.now() - testState.startTime);
        testState.roundTimes.push(elapsed);
        testState.phase = 'showing';
        if (testState.currentRound >= testState.totalRounds) {
            testState.timeoutIds.push(setTimeout(endTest, 1000));
        } else {
            document.body.style.backgroundColor = '#2196f3';
            statusText.textContent = `${elapsed}ms - 点击继续`;
            testState.phase = 'continue';
        }
        return;
    }

    if (testState.phase === 'continue') {
        e.stopPropagation();
        startRound();
        return;
    }
}

function clearAllTimeouts() {
    testState.timeoutIds.forEach(id => clearTimeout(id));
    testState.timeoutIds = [];
}

function endTest() {
    clearAllTimeouts();
    testSection.style.display = 'none';
    resultSection.style.display = 'block';
    document.body.style.backgroundColor = '#f0f2f5';
    const times = testState.roundTimes;
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    const min = Math.min(...times);
    const max = Math.max(...times);
    resultDetails.innerHTML = `
        <div class="result-stat"><span>所有轮次:</span><span>${times.join('ms, ')}ms</span></div>
        <div class="result-stat"><span>平均反应:</span><strong>${avg}ms</strong></div>
        <div class="result-stat"><span>最快:</span><strong>${min}ms</strong></div>
        <div class="result-stat"><span>最慢:</span><strong>${max}ms</strong></div>
    `;
    testState.finalResult = { avg, min, max, times };
}

async function uploadScore() {
    const username = usernameInput.value.trim();
    if (!username) {
        alert('请输入你的代号');
        return;
    }
    try {
        const res = await fetch('/api/leaderboard', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username,
                avgTime: testState.finalResult.avg,
                minTime: testState.finalResult.min,
                maxTime: testState.finalResult.max,
                times: testState.finalResult.times
            })
        });
        if (res.ok) {
            alert('上传成功!');
            backToLeaderboard();
        } else {
            alert('上传失败');
        }
    } catch (e) {
        alert('上传失败: ' + e.message);
    }
}

function backToLeaderboard() {
    resultSection.style.display = 'none';
    testSection.style.display = 'none';
    leaderboardSection.style.display = 'block';
    document.body.style.backgroundColor = '#f0f2f5';
    loadLeaderboard();
}

function retryTest() {
    resultSection.style.display = 'none';
    testSection.style.display = 'flex';
    startTest();
}

document.getElementById('start-btn').addEventListener('click', startTest);
document.getElementById('upload-btn').addEventListener('click', uploadScore);
document.getElementById('back-btn').addEventListener('click', backToLeaderboard);
document.getElementById('retry-btn').addEventListener('click', retryTest);
document.addEventListener('click', handleClick);
loadLeaderboard();