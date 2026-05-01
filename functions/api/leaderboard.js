const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 100;

export async function onRequestGet(context) {
    const { kv } = context.env;
    try {
        const leaderboardData = await kv.get('leaderboard', { type: 'json' });
        let leaderboard = leaderboardData || [];
        
        const now = Date.now();
        leaderboard = leaderboard.filter(entry => {
            return entry.timestamp && (now - entry.timestamp) < SEVEN_DAYS_MS;
        });
        
        if (leaderboard.length !== (leaderboardData?.length || 0)) {
            await kv.put('leaderboard', JSON.stringify(leaderboard));
        }
        
        leaderboard.sort((a, b) => a.avgTime - b.avgTime);
        return new Response(JSON.stringify(leaderboard.slice(0, MAX_ENTRIES)), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (e) {
        console.error('GET error:', e);
        return new Response(JSON.stringify([]), {
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function onRequestPost(context) {
    const { kv } = context.env;
    try {
        const body = await context.request.json();
        const { username, avgTime, minTime, maxTime, times } = body;
        
        if (!username || !avgTime) {
            return new Response('Invalid data', { status: 400 });
        }
        
        const leaderboardData = await kv.get('leaderboard', { type: 'json' });
        let leaderboard = leaderboardData || [];
        
        const now = Date.now();
        leaderboard = leaderboard.filter(entry => {
            return entry.timestamp && (now - entry.timestamp) < SEVEN_DAYS_MS;
        });
        
        leaderboard.push({
            username: username.substring(0, 20),
            avgTime: parseInt(avgTime),
            minTime: parseInt(minTime),
            maxTime: parseInt(maxTime),
            times,
            timestamp: Date.now()
        });
        
        leaderboard.sort((a, b) => a.avgTime - b.avgTime);
        leaderboard = leaderboard.slice(0, MAX_ENTRIES);
        
        await kv.put('leaderboard', JSON.stringify(leaderboard));
        return new Response('OK', { status: 200 });
    } catch (e) {
        console.error('POST error:', e);
        return new Response('Error', { status: 500 });
    }
}