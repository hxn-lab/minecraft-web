const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.resolve(__dirname);

const MIME_TYPES = {
    '.html': 'text/html; charset=UTF-8',
    '.js': 'application/javascript; charset=UTF-8',
    '.css': 'text/css; charset=UTF-8',
    '.json': 'application/json; charset=UTF-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=UTF-8'
};

function sendText(res, status, message) {
    res.writeHead(status, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store'
    });
    res.end(message);
}






const STATIC_CACHE = new Map();
(function buildStaticCache() {
    const walk = (dir) => {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, ent.name);
            if (ent.isDirectory()) { if (ent.name !== 'node_modules') walk(full); continue; }
            const rel = '/' + path.relative(PUBLIC_DIR, full).split(path.sep).join('/');
            try { STATIC_CACHE.set(rel, fs.readFileSync(full)); } catch (e) {}
        }
    };
    try { walk(PUBLIC_DIR); } catch (e) { console.error('[static] Không đọc được thư mục game:', e.message); }
    console.log(`[static] Đã nạp ${STATIC_CACHE.size} file vào RAM (${Array.from(STATIC_CACHE.values()).reduce((a, b) => a + b.length, 0)} bytes).`);
})();

const server = http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('405 Method Not Allowed');
        return;
    }

    let pathname;
    try {
        pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch (e) {
        sendText(res, 400, '400 Bad Request');
        return;
    }

    if (pathname === '' || pathname === '/') pathname = '/index.html';
    if (pathname.includes('\0')) {
        sendText(res, 400, '400 Bad Request');
        return;
    }
    
    const filePath = path.resolve(PUBLIC_DIR, '.' + pathname);
    if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
        sendText(res, 403, '403 Forbidden');
        return;
    }
    const rel = '/' + path.relative(PUBLIC_DIR, filePath).split(path.sep).join('/');
    const content = STATIC_CACHE.get(rel);
    if (!content) {
        sendText(res, 404, '404 Not Found');
        return;
    }
    const ext = path.extname(rel).toLowerCase();
    res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Content-Length': content.length,
        'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=3600'
    });
    res.end(req.method === 'HEAD' ? undefined : content);
});


const wss = new WebSocket.Server({ server, maxPayload: 64 * 1024 });

let nextPlayerId = 1;
const MAX_HEALTH = 20;
const MAX_BLOCK_TYPE = 1004; 
const TNT_DAMAGE_RADIUS = 5;
const players = new Map();
const worldDeltas = new Map();
const bannedNames = new Set(); 
const playerMemory = new Map(); 
const ADMIN_MOBS = ['pig', 'cow', 'chicken', 'sheep', 'rabbit', 'fox', 'zombie', 'creeper',
    'skeleton', 'enderman', 'spider', 'blaze', 'ghast', 'piglin', 'dragon'];
const TIME_PHASES = { day: 0.05, noon: 0.25, night: 0.65, midnight: 0.75 };
const TIME_LABELS = { day: 'Ban ngày', noon: 'Trưa', night: 'Ban đêm', midnight: 'Nửa đêm' };
const SPAWN_PROTECT_RADIUS = 16;
const SPAWN_PROTECT_MIN_Y = 40; 
const MAX_PLAYERS = 20;
const MAX_CHAT_PER_SEC = 1; 
const PVP_MAX_RANGE_SQ = 9; 
const PVP_MAX_DAMAGE = 8; 
const PLACE_REACH_SQ = 36; 
const MAX_MOVE_SPEED = 35; 
const UNBREAKABLE_TYPES = [53, 1001, 1002, 1003]; 
let lastResetAt = 0;
const mutedNames = new Set(); 
const sleepers = new Set(); 
let serverDifficulty = 'normal'; 



const WORLD_SEED = {
    x: Number(process.env.WORLD_SEED_X) || ((Math.random() * 200000) | 0) - 100000,
    z: Number(process.env.WORLD_SEED_Z) || ((Math.random() * 200000) | 0) - 100000
};



function deltaHash(d) {
    let h = 2166136261;
    const s = `${d.dimension}|${d.x},${d.y},${d.z}|${d.action}|${d.blockType}`;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
}
function computeWorldChecksum() {
    let c = 0;
    for (const d of worldDeltas.values()) c = (c + deltaHash(d)) >>> 0;
    return c;
}


const DAY_CYCLE_SECONDS = 1200; 
let serverTimePhase = 0.05; 
let serverDayCount = 1;
let serverWeatherRaining = false;
let serverWeatherTimer = 300 + Math.random() * 300; 




function nextServerWeatherDuration(raining) {
    return raining ? 60 + Math.random() * 90 : 300 + Math.random() * 420;
}
function serverDaylight() { return Math.sin(serverTimePhase * Math.PI * 2); }
function broadcastTimeSync() {
    broadcast({ type: 'time_sync', phase: serverTimePhase, dayCount: serverDayCount,
        weather: serverWeatherRaining ? 'rain' : 'clear',
        worldChecksum: computeWorldChecksum(), deltaCount: worldDeltas.size,
        difficulty: serverDifficulty, seed: WORLD_SEED });
}

setInterval(() => {
    const dt = 0.5;
    const prev = serverTimePhase;
    serverTimePhase = (serverTimePhase + dt / DAY_CYCLE_SECONDS) % 1;
    if (prev > 0.82 && serverTimePhase < 0.18) serverDayCount++;
    serverWeatherTimer -= dt;
    if (serverWeatherTimer <= 0) {
        if (serverWeatherRaining) serverWeatherRaining = false;
        else serverWeatherRaining = Math.random() < 0.35;
        serverWeatherTimer = nextServerWeatherDuration(serverWeatherRaining);
        broadcast({ type: 'weather_set', weather: serverWeatherRaining ? 'rain' : 'clear' });
        console.log(`[time] Thời tiết đổi: ${serverWeatherRaining ? 'mưa' : 'nắng'}`);
    }
}, 500);
setInterval(broadcastTimeSync, 5000);

function denyAdmin(ws, message) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'admin_denied', message }));
    }
    if (!ws) console.log(`[admin] Từ chối: ${message}`);
}


function resolvePlayer(arg) {
    if (arg === undefined || arg === null || String(arg).trim() === '') return { error: 'Thiếu tên/id người chơi.' };
    const s = String(arg).trim();
    
    
    
    const idStr = s.startsWith('#') ? s.slice(1) : s;
    if (/^\d+$/.test(idStr)) {
        const byId = players.get(Number(idStr));
        if (byId) return { player: byId };
        return { error: `Không có người chơi nào có id #${idStr}.` };
    }
    const name = s.toLowerCase();
    const matches = Array.from(players.values()).filter(p => p.name.toLowerCase() === name);
    if (matches.length === 0) return { error: `Không tìm thấy người chơi "${s}".` };
    if (matches.length > 1) {
        return { error: `Tên "${s}" trùng ${matches.length} người: ` +
            matches.map(p => `${p.name} (#${p.id})`).join(', ') + '. Hãy dùng id (#số) để chỉ rõ.' };
    }
    return { player: matches[0] };
}
function broadcastChat(text) {
    broadcast({ type: 'chat', from: 'Server', text });
}
function adminLog(msg) { console.log(`[admin] ${msg}`); }



function handleAdminCommand(ws, sender, rawCommand) {
    const parts = String(rawCommand || '').trim().split(/\s+/);
    const cmd = (parts[0] || '').replace(/^\//, '').toLowerCase();
    const isTerminal = !sender;
    
    
    
    const adminSender = sender || { id: 0, name: 'Terminal', isAdmin: true, adminLevel: 2, x: 0, y: 20, z: 0 };
    if (!adminSender.isAdmin) {
        denyAdmin(ws, 'Bạn không có quyền admin. Chỉ host (người vào đầu tiên) mới dùng được lệnh này.');
        console.log(`[admin] Từ chối lệnh ${cmd} từ ${sender ? sender.name : '?' } (không phải admin)`);
        return;
    }
    
    const target = (i) => {
        const r = resolvePlayer(parts[i]);
        if (r.error) { denyAdmin(ws, r.error); return null; }
        return r.player;
    };
    
    const selfOrTarget = (i, usage) => {
        if (!parts[i]) {
            if (isTerminal) { denyAdmin(ws, usage); return null; }
            return adminSender;
        }
        return target(i);
    };
    if (cmd === 'gamemode') {
        const mode = (parts[1] || '').toLowerCase();
        if (mode !== 'creative' && mode !== 'survival') { denyAdmin(ws, 'Dùng: /gamemode creative|survival [người chơi]'); return; }
        if (isTerminal && !parts[2]) { denyAdmin(ws, 'Terminal: dùng gamemode <creative|survival> <người chơi>.'); return; }
        const t = parts[2] ? target(2) : adminSender;
        if (!t) return;
        t.gameMode = mode;
        if (t.id) playerMemory.set(t.name.toLowerCase(), { gameMode: mode, wasAdmin: t.adminLevel >= 1 });
        broadcast({ type: 'gamemode_changed', id: t.id, name: t.name, gamemode: mode });
        adminLog(`${adminSender.name} đổi ${t.name} (#${t.id}) sang ${mode}`);
    } else if (cmd === 'time') {
        const label = (parts[2] || parts[1] || '').toLowerCase();
        if (TIME_PHASES[label] === undefined) { denyAdmin(ws, 'Dùng: /time set day|night|noon|midnight'); return; }
        const prev = serverTimePhase;
        serverTimePhase = TIME_PHASES[label];
        if ((label === 'day' || label === 'noon') && prev > 0.5) serverDayCount++;
        broadcast({ type: 'time_set', phase: serverTimePhase, label: TIME_LABELS[label], dayCount: serverDayCount });
        adminLog(`${adminSender.name} đổi thời gian: ${TIME_LABELS[label]}`);
    } else if (cmd === 'weather') {
        const w = (parts[1] || '').toLowerCase();
        if (!['clear', 'rain', 'thunder'].includes(w)) { denyAdmin(ws, 'Dùng: /weather clear|rain|thunder'); return; }
        serverWeatherRaining = (w !== 'clear');
        serverWeatherTimer = nextServerWeatherDuration(serverWeatherRaining);
        broadcast({ type: 'weather_set', weather: w });
        adminLog(`${adminSender.name} đổi thời tiết: ${w}`);
    } else if (cmd === 'tp') {
        const nums = parts.slice(1).map(Number);
        const allNums = parts.length === 4 && nums.every(Number.isFinite);
        if (allNums) {
            
            if (isTerminal) { denyAdmin(ws, 'Terminal: dùng tp <người chơi> <x> <y> <z>.'); return; }
            adminSender.x = nums[0]; adminSender.y = nums[1]; adminSender.z = nums[2];
            broadcast({ type: 'teleport', id: adminSender.id, name: adminSender.name, x: nums[0], y: nums[1], z: nums[2] });
            adminLog(`${adminSender.name} dịch chuyển tới ${nums.join(', ')}`);
            return;
        }
        const a = target(1);
        if (!a) return;
        if (parts.length >= 5 && [2, 3, 4].every(i => Number.isFinite(Number(parts[i])))) {
            
            a.x = Number(parts[2]); a.y = Number(parts[3]); a.z = Number(parts[4]);
            broadcast({ type: 'teleport', id: a.id, name: a.name, x: a.x, y: a.y, z: a.z });
            adminLog(`${adminSender.name} dịch chuyển ${a.name} (#${a.id}) tới ${a.x}, ${a.y}, ${a.z}`);
        } else if (parts[2]) {
            const b = target(2);
            if (!b) return;
            a.x = b.x; a.y = b.y; a.z = b.z;
            broadcast({ type: 'teleport', id: a.id, name: a.name, x: a.x, y: a.y, z: a.z });
            adminLog(`${adminSender.name} dịch chuyển ${a.name} (#${a.id}) tới chỗ ${b.name} (#${b.id})`);
        } else {
            if (isTerminal) { denyAdmin(ws, 'Terminal: dùng tp <người chơi> <x> <y> <z> hoặc tp <người chơi> <người chơi>.'); return; }
            adminSender.x = a.x; adminSender.y = a.y; adminSender.z = a.z;
            broadcast({ type: 'teleport', id: adminSender.id, name: adminSender.name, x: adminSender.x, y: adminSender.y, z: adminSender.z });
            adminLog(`${adminSender.name} dịch chuyển tới chỗ ${a.name} (#${a.id})`);
        }
    } else if (cmd === 'give') {
        const t = target(1);
        const blockType = Math.round(Number(parts[2]));
        const amount = Math.max(1, Math.min(64, Math.round(Number(parts[3])) || 1));
        if (!t) return;
        if (!Number.isFinite(blockType) || blockType < 1 || blockType > MAX_BLOCK_TYPE) {
            denyAdmin(ws, 'Block không hợp lệ (ID 1-1004).'); return;
        }
        broadcast({ type: 'give', id: t.id, name: t.name, blockType, amount });
        adminLog(`${adminSender.name} cho ${t.name} (#${t.id}) ${amount}x block ${blockType}`);
    } else if (cmd === 'heal') {
        const t = selfOrTarget(1, 'Terminal: dùng heal <người chơi>.');
        if (!t) return;
        t.hp = MAX_HEALTH;
        broadcast({ type: 'heal', id: t.id, name: t.name });
        adminLog(`${adminSender.name} hồi máu cho ${t.name} (#${t.id})`);
    } else if (cmd === 'kick') {
        const t = target(1);
        if (!t) return;
        if (t.id === adminSender.id) { denyAdmin(ws, 'Không thể kick chính mình.'); return; }
        const reason = parts.slice(2).join(' ').slice(0, 100) || 'Bị admin kick';
        if (t.ws && t.ws.readyState === WebSocket.OPEN) {
            t.ws.send(JSON.stringify({ type: 'kicked', reason }));
            setTimeout(() => { try { t.ws.close(); } catch (e) {} }, 150);
        }
        broadcastChat(`${t.name} đã bị kick (${reason}).`);
        adminLog(`${adminSender.name} kick ${t.name} (#${t.id}): ${reason}`);
    } else if (cmd === 'ban') {
        const t = target(1);
        if (!t) return;
        if (t.id === adminSender.id) { denyAdmin(ws, 'Không thể ban chính mình.'); return; }
        bannedNames.add(t.name.toLowerCase());
        if (t.ws && t.ws.readyState === WebSocket.OPEN) {
            t.ws.send(JSON.stringify({ type: 'banned', reason: 'Bị admin ban' }));
            setTimeout(() => { try { t.ws.close(); } catch (e) {} }, 150);
        }
        broadcastChat(`${t.name} đã bị ban khỏi server.`);
        adminLog(`${adminSender.name} ban ${t.name} (#${t.id})`);
    } else if (cmd === 'pardon') {
        let name = String(parts[1] || '').toLowerCase();
        if (!name) { denyAdmin(ws, 'Dùng: /pardon <tên>'); return; }
        if (/^\d+$/.test(name)) {
            const p = players.get(Number(name));
            if (p) name = p.name.toLowerCase();
        }
        if (!bannedNames.has(name)) { denyAdmin(ws, `"${parts[1]}" không có trong danh sách ban.`); return; }
        bannedNames.delete(name);
        broadcastChat(`${parts[1]} đã được gỡ ban.`);
        adminLog(`${adminSender.name} gỡ ban cho ${name}`);
    } else if (cmd === 'spawn') {
        const mob = (parts[1] || '').toLowerCase();
        if (!ADMIN_MOBS.includes(mob)) { denyAdmin(ws, 'Quái không hợp lệ: ' + ADMIN_MOBS.join(', ')); return; }
        broadcast({
            type: 'spawn_mob', mob,
            x: Math.round(adminSender.x) + 2, y: Math.round(adminSender.y), z: Math.round(adminSender.z)
        });
        adminLog(`${adminSender.name} spawn ${mob}`);
    } else if (cmd === 'clearmobs') {
        broadcast({ type: 'clear_mobs' });
        adminLog(`${adminSender.name} xóa hết quái/vật`);
    } else if (cmd === 'kill') {
        const t = selfOrTarget(1, 'Terminal: dùng kill <người chơi>.');
        if (!t) return;
        damagePlayer(t, 999, 0, 0, adminSender.id, adminSender.name);
        adminLog(`${adminSender.name} kill ${t.name} (#${t.id})`);
    } else if (cmd === 'op') {
        
        
        if (!isTerminal) { denyAdmin(ws, 'Chỉ terminal (máy chủ) mới được cấp quyền admin (op).'); return; }
        const t = target(1);
        if (!t) return;
        if (t.adminLevel >= 1) { denyAdmin(ws, `${t.name} (#${t.id}) đã là admin rồi.`); return; }
        for (const p of players.values()) { p.isAdmin = false; p.adminLevel = 0; }
        t.isAdmin = true; t.adminLevel = 1;
        if (t.ws && t.ws.readyState === WebSocket.OPEN) t.ws.send(JSON.stringify({ type: 'admin_promoted' }));
        broadcast({ type: 'admin_changed', id: t.id, name: t.name });
        broadcastChat(`🖥 Terminal đã cấp quyền admin cho ${t.name}.`);
        adminLog(`Terminal op ${t.name} (#${t.id})`);
    } else if (cmd === 'deop') {
        
        if (!isTerminal) { denyAdmin(ws, 'Chỉ terminal (máy chủ) mới được thu hồi quyền admin (deop).'); return; }
        const t = target(1);
        if (!t) return;
        if (!t.isAdmin) { denyAdmin(ws, `${t.name} (#${t.id}) không phải admin.`); return; }
        t.isAdmin = false; t.adminLevel = 0;
        if (t.ws && t.ws.readyState === WebSocket.OPEN) t.ws.send(JSON.stringify({ type: 'admin_demoted' }));
        broadcast({ type: 'admin_changed', id: 0, name: '' });
        broadcastChat(`🖥 Terminal đã thu hồi quyền admin của ${t.name}.`);
        adminLog(`Terminal deop ${t.name} (#${t.id})`);
    } else if (cmd === 'difficulty') {
        const d = (parts[1] || '').toLowerCase();
        if (!['peaceful', 'easy', 'normal', 'hard'].includes(d)) { denyAdmin(ws, 'Dùng: /difficulty peaceful|easy|normal|hard'); return; }
        serverDifficulty = d;
        broadcast({ type: 'difficulty_set', difficulty: d });
        broadcastChat(`Độ khó đã đổi thành ${d}.`);
        adminLog(`${adminSender.name} đổi độ khó: ${d}`);
    } else if (cmd === 'mute') {
        const t = target(1);
        if (!t) return;
        mutedNames.add(t.name.toLowerCase());
        broadcastChat(`${t.name} đã bị mute chat.`);
        adminLog(`${adminSender.name} mute ${t.name} (#${t.id})`);
    } else if (cmd === 'unmute') {
        const t = target(1);
        if (!t) return;
        mutedNames.delete(t.name.toLowerCase());
        broadcastChat(`${t.name} đã được bỏ mute chat.`);
        adminLog(`${adminSender.name} unmute ${t.name} (#${t.id})`);
    } else if (cmd === 'reset') {
        resetMap(adminSender.name);
    } else {
        denyAdmin(ws, 'Lệnh không rõ: /' + cmd);
    }
}



function resetMap(byName) {
    const now = Date.now();
    if (now - lastResetAt < 2000) {
        console.log('[!] Reset quá nhanh, thử lại sau 2 giây.');
        return false;
    }
    lastResetAt = now;
    worldDeltas.clear();
    sleepers.clear();
    console.log(`[!] Bản đồ đã được reset bởi ${byName}`);
    broadcast({ type: 'map_reset', byName });
    return true;
}

function broadcast(data, excludeWs = null) {
    const msg = JSON.stringify(data);
    for (const client of wss.clients) {
        if (client.readyState === WebSocket.OPEN && client !== excludeWs) {
            client.send(msg);
        }
    }
}

function scheduleRespawn(targetPlayer) {
    setTimeout(() => {
        const current = players.get(targetPlayer.id);
        if (!current || current.hp > 0) return;

        current.hp = MAX_HEALTH;
        current.x = 0;
        current.y = 20;
        current.z = 0;

        broadcast({
            type: 'player_respawn',
            id: current.id,
            name: current.name,
            hp: MAX_HEALTH,
            x: 0,
            y: 20,
            z: 0
        });
    }, 2500);
}

function damagePlayer(targetPlayer, damage, knockbackX, knockbackZ, attackerId, attackerName) {
    targetPlayer.hp = Math.max(0, targetPlayer.hp - damage);
    const isDead = targetPlayer.hp <= 0;

    broadcast({
        type: 'player_hit',
        targetId: targetPlayer.id,
        attackerId,
        attackerName,
        targetName: targetPlayer.name,
        newHp: targetPlayer.hp,
        knockbackX,
        knockbackZ,
        isDead
    });

    if (isDead) scheduleRespawn(targetPlayer);
    return isDead;
}

function publicPlayer(p) {
    return {
        id: p.id,
        name: p.name,
        color: p.color,
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: p.yaw,
        pitch: p.pitch,
        hp: p.hp,
        isAdmin: !!p.isAdmin,
        adminLevel: p.adminLevel || 0,
        gameMode: p.gameMode || 'survival'
    };
}

function isFiniteNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
}

wss.on('connection', (ws) => {
    if (players.size >= MAX_PLAYERS) {
        try {
            ws.send(JSON.stringify({ type: 'kicked', reason: `Server đã đầy (${MAX_PLAYERS} người).` }));
            setTimeout(() => { try { ws.close(); } catch (e) {} }, 150);
        } catch (e) {}
        console.log(`[!] Từ chối kết nối: server đầy (${MAX_PLAYERS}).`);
        return;
    }
    const playerId = nextPlayerId++;
    const playerColors = ['#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#1abc9c', '#e67e22'];
    const assignedColor = playerColors[(playerId - 1) % playerColors.length];

    const isFirstPlayer = players.size === 0;
    const playerState = {
        id: playerId,
        name: `Player ${playerId}`,
        color: assignedColor,
        skinColor: assignedColor,
        x: 0,
        y: 20,
        z: 0,
        yaw: 0,
        pitch: 0,
        hp: MAX_HEALTH,
        lastAttackAt: 0,
        lastBreakAt: 0,
        lastPlaceAt: 0,
        lastChatAt: 0,
        lastMoveAt: 0,
        lastMoveBroadcastAt: 0,
        lastBroadcastX: 0,
        lastBroadcastY: 20,
        lastBroadcastZ: 0,
        
        
        
        isAdmin: isFirstPlayer,
        adminLevel: isFirstPlayer ? 1 : 0,
        gameMode: 'survival',
        ws
    };
    if (isFirstPlayer) console.log(`[admin] Người chơi ${playerId} là admin (vào đầu tiên).`);
    players.set(playerId, playerState);

    console.log(`[+] Người chơi ${playerId} đã kết nối. Tổng số: ${players.size}`);

    ws.send(JSON.stringify({
        type: 'init',
        yourId: playerId,
        isAdmin: playerState.isAdmin,
        yourGameMode: playerState.gameMode,
        players: Array.from(players.values()).map(publicPlayer),
        worldDeltas: Array.from(worldDeltas.values()),
        timePhase: serverTimePhase,
        dayCount: serverDayCount,
        weather: serverWeatherRaining ? 'rain' : 'clear',
        seed: WORLD_SEED,
        worldChecksum: computeWorldChecksum(),
        deltaCount: worldDeltas.size,
        difficulty: serverDifficulty
    }));

    broadcast({
        type: 'player_joined',
        player: publicPlayer(playerState)
    }, ws);

    ws.on('message', (message) => {
        let data;
        try {
            data = JSON.parse(message);
        } catch (e) {
            return;
        }
        if (!data || typeof data !== 'object') return;

        const player = players.get(playerId);
        if (!player) return;

        if (data.type === 'set_name') {
            const raw = String(data.name || '').trim();
            if (/^[A-Za-z0-9_]{3,16}$/.test(raw)) {
                if (bannedNames.has(raw.toLowerCase())) {
                    ws.send(JSON.stringify({ type: 'banned', reason: 'Tên này đã bị ban khỏi server.' }));
                    setTimeout(() => { try { ws.close(); } catch (e) {} }, 150);
                    console.log(`[admin] Từ chối ${raw} (đang bị ban).`);
                    return;
                }
                
                
                
                let finalName = raw;
                if (Array.from(players.values()).some(p => p.id !== playerId && p.name.toLowerCase() === finalName.toLowerCase())) {
                    let n = 2;
                    while (Array.from(players.values()).some(p => p.id !== playerId && p.name.toLowerCase() === `${raw}_${n}`.toLowerCase())) n++;
                    finalName = `${raw}_${n}`;
                    ws.send(JSON.stringify({ type: 'name_assigned', name: finalName, requested: raw }));
                    console.log(`[admin] Tên "${raw}" đã có người dùng — ${playerId} đổi thành "${finalName}".`);
                }
                player.name = finalName;
                
                
                const mem = playerMemory.get(finalName.toLowerCase());
                if (mem) {
                    if (mem.gameMode === 'creative' || mem.gameMode === 'survival') {
                        player.gameMode = mem.gameMode;
                        ws.send(JSON.stringify({ type: 'gamemode_changed', id: playerId, name: finalName, gamemode: mem.gameMode }));
                    }
                    if (mem.wasAdmin && !Array.from(players.values()).some(p => p.id !== playerId && p.adminLevel >= 1)) {
                        player.isAdmin = true;
                        player.adminLevel = 1;
                        ws.send(JSON.stringify({ type: 'admin_promoted' }));
                        broadcast({ type: 'admin_changed', id: playerId, name: finalName });
                        console.log(`[admin] ${finalName} vào lại — khôi phục quyền admin.`);
                    }
                }
            }
            if (typeof data.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(data.color)) player.color = data.color;
            broadcast({ type: 'player_joined', player: publicPlayer(player) });
        } else if (data.type === 'move') {
            if (!player || player.hp <= 0) return;

            const x = Number(data.x);
            const y = Number(data.y);
            const z = Number(data.z);
            const yaw = Number(data.yaw);
            const pitch = Number(data.pitch);

            if (![x, y, z, yaw, pitch].every(Number.isFinite)) return;
            if (x < -1000000 || x > 1000000 || z < -1000000 || z > 1000000 || y < -128 || y > 512) return;

            
            
            
            
            
            
            
            
            const moveDim = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : (player.dimension || 'overworld');
            if (!player.posByDim) player.posByDim = {};
            const lastPos = player.posByDim[moveDim] || player;
            const nowMove = Date.now();
            const dtMove = (nowMove - (player.lastMoveAt || nowMove)) / 1000;
            const distMove = Math.hypot(x - lastPos.x, y - lastPos.y, z - lastPos.z);
            if (dtMove > 0 && distMove > 60) {
                
            } else if (dtMove > 0.02 && distMove / dtMove > MAX_MOVE_SPEED) {
                return; 
            }
            player.lastMoveAt = nowMove;
            player.dimension = moveDim;
            player.x = x;
            player.y = y;
            player.z = z;
            player.yaw = yaw;
            player.pitch = pitch;
            player.posByDim[moveDim] = { x, y, z };

            
            
            const movedSinceBroadcast = Math.hypot(x - player.lastBroadcastX, y - player.lastBroadcastY, z - player.lastBroadcastZ);
            if (nowMove - player.lastMoveBroadcastAt < 100 && movedSinceBroadcast < 0.5) return;
            player.lastMoveBroadcastAt = nowMove;
            player.lastBroadcastX = x; player.lastBroadcastY = y; player.lastBroadcastZ = z;
            broadcast({
                type: 'player_moved',
                id: playerId,
                x,
                y,
                z,
                yaw,
                pitch
            }, ws);
        } else if (data.type === 'attack') {
            const attacker = players.get(playerId);
            const targetPlayer = players.get(Number(data.targetId));
            if (!attacker || !targetPlayer) return;
            if (attacker.hp <= 0 || targetPlayer.hp <= 0) return;
            if (targetPlayer.id === attacker.id) return;

            const now = Date.now();
            if (now - attacker.lastAttackAt < 250) return;

            const dx = targetPlayer.x - attacker.x;
            const dy = targetPlayer.y - attacker.y;
            const dz = targetPlayer.z - attacker.z;
            
            if (dx * dx + dy * dy + dz * dz > PVP_MAX_RANGE_SQ) return;

            attacker.lastAttackAt = now;

            const knockbackX = Math.max(-1, Math.min(1, Number(data.knockbackX) || 0));
            const knockbackZ = Math.max(-1, Math.min(1, Number(data.knockbackZ) || 0));
            
            const damage = Math.max(1, Math.min(PVP_MAX_DAMAGE, Math.round(Number(data.damage)) || 4));
            damagePlayer(targetPlayer, damage, knockbackX, knockbackZ, attacker.id, attacker.name);
        } else if (data.type === 'block_update') {
            const x = Math.round(Number(data.x));
            const y = Math.round(Number(data.y));
            const z = Math.round(Number(data.z));

            if (![x, y, z].every(Number.isFinite)) return;
            if (x < -1000000 || x > 1000000 || z < -1000000 || z > 1000000 || y < 0 || y > 128) return;

            if (data.action !== 'break' && data.action !== 'place') return;

            const dimension = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : 'overworld';
            
            
            
            const reachPos = (player.posByDim && player.posByDim[dimension]) || player;
            
            
            
            const denyBlock = (reason) => { if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'block_reject', x, y, z, dimension, action: data.action, reason })); };
            
            
            
            
            
            if (player && !player.isAdmin && dimension === 'overworld' && y >= SPAWN_PROTECT_MIN_Y && Math.hypot(x, z) <= SPAWN_PROTECT_RADIUS) {
                denyAdmin(ws, 'Khu vực spawn được bảo vệ! Chỉ admin mới được phá/đặt block ở đây.');
                return denyBlock('Khu vực spawn được bảo vệ!');
            }
            
            if (data.action === 'break') {
                const now = Date.now();
                if (now - (player.lastBreakAt || 0) < 300) return denyBlock('Phá quá nhanh (tối đa 1 lần / 300ms).');
                const brokenType = Math.round(Number(data.blockType));
                if (UNBREAKABLE_TYPES.includes(brokenType)) return denyBlock('Block này không phá được.');
                if (y < 1) return denyBlock('Tầng bedrock không phá được.'); 
                const dx = x - reachPos.x, dy = y - reachPos.y, dz = z - reachPos.z;
                if (dx * dx + dy * dy + dz * dz > PLACE_REACH_SQ) return denyBlock('Ngoài tầm với (6 ô).'); 
                player.lastBreakAt = now;
            }

            let blockType = 0;
            if (data.action === 'place') {
                const now = Date.now();
                if (now - (player.lastPlaceAt || 0) < 150) return denyBlock('Đặt quá nhanh (tối đa ~6 lần/giây).'); 
                const dx = x - reachPos.x, dy = y - reachPos.y, dz = z - reachPos.z;
                if (dx * dx + dy * dy + dz * dz > PLACE_REACH_SQ) return denyBlock('Ngoài tầm với (6 ô).'); 
                player.lastPlaceAt = now;
                blockType = Math.round(Number(data.blockType));
                
                if (!Number.isFinite(blockType) || blockType < 1 || blockType > MAX_BLOCK_TYPE) {
                    denyAdmin(ws, `Block không hợp lệ (ID 1-${MAX_BLOCK_TYPE}).`);
                    return denyBlock('Block không hợp lệ.');
                }
                
                if ([1001, 1002, 1003].includes(blockType) && player && !player.isAdmin) {
                    denyAdmin(ws, 'Chỉ admin mới được đặt block cổng.');
                    return denyBlock('Chỉ admin mới được đặt block cổng.');
                }
            }
            player.dimension = dimension; 
            const key = `${dimension}|${x},${y},${z}`;
            worldDeltas.set(key, { action: data.action, x, y, z, blockType, dimension });

            broadcast({
                type: 'block_update',
                action: data.action,
                x,
                y,
                z,
                blockType,
                dimension,
                by: playerId
            }, ws);
        } else if (data.type === 'tnt_explode') {
            const x = Number(data.x);
            const y = Number(data.y);
            const z = Number(data.z);

            if (![x, y, z].every(Number.isFinite)) return;
            if (x < -1000000 || x > 1000000 || z < -1000000 || z > 1000000 || y < 0 || y > 128) return;
            if (!player || player.hp <= 0) return;
            
            
            
            const tntDim = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : 'overworld';

            const cleaned = [];
            const seen = new Set();
            if (Array.isArray(data.blocks)) {
                for (const block of data.blocks.slice(0, 512)) {
                    if (!Array.isArray(block) || block.length < 3) continue;
                    const bx = Math.round(Number(block[0]));
                    const by = Math.round(Number(block[1]));
                    const bz = Math.round(Number(block[2]));
                    if (![bx, by, bz].every(Number.isFinite)) continue;
                    if (bx < -1000000 || bx > 1000000 || bz < -1000000 || bz > 1000000) continue;
                    if (by < 0 || by > 128) continue;
                    
                    
                    const ddx = bx - x, ddy = by - y, ddz = bz - z;
                    if (ddx * ddx + ddy * ddy + ddz * ddz > 42) continue;
                    
                    
                    const btype = Math.round(Number(block[3]));
                    if (UNBREAKABLE_TYPES.includes(btype)) continue;
                    if (btype === 12 || btype === 82) continue; 
                    if (by < 1) continue;
                    if (!player.isAdmin && tntDim === 'overworld' && by >= SPAWN_PROTECT_MIN_Y && Math.hypot(bx, bz) <= SPAWN_PROTECT_RADIUS) continue;

                    const key = `${tntDim}|${bx},${by},${bz}`;
                    if (seen.has(key)) continue;
                    seen.add(key);
                    worldDeltas.set(key, { action: 'break', x: bx, y: by, z: bz, blockType: 0, dimension: tntDim });
                    cleaned.push([bx, by, bz]);
                }
            }

            broadcast({
                type: 'tnt_explode',
                x,
                y,
                z,
                dimension: tntDim,
                blocks: cleaned,
                by: playerId
            });

            for (const targetPlayer of players.values()) {
                if (targetPlayer.hp <= 0) continue;
                if ((targetPlayer.dimension || 'overworld') !== tntDim) continue; 
                const dx = targetPlayer.x - x;
                const dy = targetPlayer.y - y;
                const dz = targetPlayer.z - z;
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                if (dist > TNT_DAMAGE_RADIUS) continue;

                const damage = Math.max(2, Math.round(12 - dist * 1.5));
                const len = Math.hypot(dx, dz) || 1;
                damagePlayer(targetPlayer, damage, dx / len, dz / len, 0, 'TNT');
            }
        } else if (data.type === 'ignite') {
            const x = Math.round(Number(data.x)), y = Math.round(Number(data.y)), z = Math.round(Number(data.z));
            if (![x, y, z].every(Number.isFinite)) return;
            if (x < -1000000 || x > 1000000 || z < -1000000 || z > 1000000 || y < 0 || y > 128) return;
            broadcast({ type: 'ignite', x, y, z, by: playerId }, ws);
        } else if (data.type === 'reset_map') {
            if (player && !player.isAdmin) {
                denyAdmin(ws, 'Chỉ admin mới được reset map.');
                return;
            }
            resetMap(player ? player.name : `Player ${playerId}`);
        } else if (data.type === 'admin_command') {
            handleAdminCommand(ws, player, data.command);
        } else if (data.type === 'sleep_request') {
            
            
            
            const now = Date.now();
            if (now - (player.lastSleepAt || 0) < 5000) return;
            if (serverDaylight() > 0.1) {
                denyAdmin(ws, 'Chỉ có thể ngủ vào ban đêm.');
                return;
            }
            player.lastSleepAt = now;
            sleepers.add(playerId);
            const needed = Math.max(1, Math.ceil(players.size / 2));
            if (sleepers.size >= needed) {
                sleepers.clear();
                serverTimePhase = 0.0;
                serverDayCount++;
                broadcast({ type: 'time_set', phase: 0.0, label: 'Buổi sáng', dayCount: serverDayCount });
                broadcastChat(`😴 ${sleepers.size || needed}/${players.size} người đã ngủ — trời sáng ngày ${serverDayCount}!`);
                console.log(`[time] Đủ người ngủ -> ngày ${serverDayCount}`);
            } else {
                broadcast({ type: 'sleep_count', count: sleepers.size, total: players.size, needed });
                broadcastChat(`😴 ${player.name} đang ngủ (${sleepers.size}/${needed} người cần ngủ để trời sáng).`);
            }
        } else if (data.type === 'chat') {
            const text = String(data.text || '').trim().slice(0, 200);
            if (!text) return;
            if (text.startsWith('/')) { handleAdminCommand(ws, player, text); return; }
            if (mutedNames.has(player.name.toLowerCase())) {
                denyAdmin(ws, 'Bạn đã bị mute chat.');
                return;
            }
            const nowChat = Date.now();
            if (nowChat - (player.lastChatAt || 0) < 700) return; 
            player.lastChatAt = nowChat;
            broadcast({ type: 'chat', from: player ? player.name : 'Player', text });
        } else if (data.type === 'resync_request') {
            
            const nowRs = Date.now();
            if (nowRs - (player.lastResyncAt || 0) < 10000) return;
            player.lastResyncAt = nowRs;
            ws.send(JSON.stringify({
                type: 'world_state',
                worldDeltas: Array.from(worldDeltas.values()),
                worldChecksum: computeWorldChecksum(),
                deltaCount: worldDeltas.size
            }));
            console.log(`[sync] Resync cho ${player.name} (#${playerId}): ${worldDeltas.size} delta.`);
        } else if (data.type === 'animal_spawn' || data.type === 'animal_damage' || data.type === 'animal_remove') {
            
            
            
            if (!player.isAdmin) return;
            const id = Math.round(Number(data.id));
            if (!Number.isFinite(id) || id < 0) return;
            if (data.type === 'animal_spawn') {
                const mob = String(data.mob || '').toLowerCase();
                if (!ADMIN_MOBS.includes(mob)) return;
                const sx = Number(data.x), sy = Number(data.y), sz = Number(data.z);
                if (![sx, sy, sz].every(Number.isFinite)) return;
                if (Math.abs(sx) > 1000000 || Math.abs(sz) > 1000000 || sy < -128 || sy > 512) return;
                broadcast({ type: 'animal_spawn', id, mob, x: sx, y: sy, z: sz, by: playerId }, ws);
            } else if (data.type === 'animal_damage') {
                const dmg = Math.max(0, Math.min(20, Math.round(Number(data.amount)) || 0));
                broadcast({ type: 'animal_damage', id, amount: dmg, by: playerId }, ws);
            } else {
                broadcast({ type: 'animal_remove', id, by: playerId }, ws);
            }
        } else if (data.type === 'ping') {
            ws.send(JSON.stringify({ type: 'pong', t: data.t }));
        }
    });

    ws.on('close', () => {
        const wasAdmin = playerState.isAdmin;
        
        playerMemory.set(playerState.name.toLowerCase(), { gameMode: playerState.gameMode, wasAdmin: playerState.adminLevel >= 1 });
        players.delete(playerId);
        sleepers.delete(playerId);
        console.log(`[-] Người chơi ${playerId} đã thoát. Còn lại: ${players.size}`);
        if (wasAdmin && players.size > 0) {
            const next = Array.from(players.values()).sort((a, b) => a.id - b.id)[0];
            next.isAdmin = true;
            next.adminLevel = 1;
            playerMemory.set(next.name.toLowerCase(), { gameMode: next.gameMode, wasAdmin: true });
            if (next.ws && next.ws.readyState === WebSocket.OPEN) {
                next.ws.send(JSON.stringify({ type: 'admin_promoted' }));
            }
            
            
            broadcast({ type: 'admin_changed', id: next.id, name: next.name });
            broadcastChat(`${next.name} đã trở thành admin mới (host đã rời).`);
            console.log(`[admin] ${next.name} (id ${next.id}) được thăng làm admin.`);
        }
        broadcast({
            type: 'player_left',
            id: playerId,
            name: playerState.name
        });
    });

    ws.on('error', (err) => {
        console.error(`Lỗi WebSocket người chơi ${playerId}:`, err.message);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Minecraft Multiplayer & PvP Server đang chạy cổng ${PORT}!`);
    console.log(`Thư mục phục vụ: ${PUBLIC_DIR}`);
    console.log('[terminal] Gõ help rồi Enter để xem lệnh (list, say, gamemode, give, tp, kick, ban, pardon, time, weather, reset, stop).');
});







const readline = require('readline');
const TERMINAL_HELP = [
    '[terminal] Lệnh server:',
    '  help                              - xem danh sách lệnh này',
    '  list                              - liệt kê ai đang online (id + tên + admin + chế độ)',
    '  say <tin nhắn>                    - gửi tin nhắn chat tới cả phòng',
    '  gamemode <creative|survival> <người chơi> - đổi chế độ chơi',
    '  give <người chơi> <blockId> [số lượng]    - cho block (ID 1-1004)',
    '  tp <người chơi> <x> <y> <z>       - dịch chuyển người chơi tới tọa độ',
    '  tp <người chơi> <người chơi>      - dịch chuyển người chơi tới chỗ người khác',
    '  kick <người chơi> [lý do]         - đuổi người chơi khỏi phòng',
    '  ban <người chơi>                  - ban tên người chơi (không cho vào lại)',
    '  pardon <tên>                      - gỡ ban cho tên đó',
    '  time <set|day|noon|night|midnight> - đổi thời gian',
    '  weather <clear|rain|thunder>      - đổi thời tiết',
    '  spawn <quái>                      - spawn quái gần spawn (0, 20, 0)',
    '  clearmobs                         - xóa hết quái/vật',
    '  heal <người chơi>                 - hồi đầy máu',
    '  kill <người chơi>                 - giết người chơi',
    '  op <người chơi>                   - [CHỈ TERMINAL] cấp quyền admin trong game',
    '  deop <người chơi>                 - [CHỈ TERMINAL] thu hồi quyền admin trong game',
    '  difficulty <peaceful|easy|normal|hard> - đổi độ khó',
    '  mute <người chơi>                 - cấm chat người chơi',
    '  unmute <người chơi>               - bỏ cấm chat',
    '  reset                             - reset map cho cả phòng',
    '  stop                              - tắt server sạch sẽ',
    '  (người chơi = id #số, hoặc tên — tên trùng 2+ người thì phải dùng id)'
].join('\n');
const terminal = readline.createInterface({ input: process.stdin, output: process.stdout });
terminal.on('line', (line) => {
    const raw = String(line || '').trim();
    if (!raw) return;
    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    if (cmd === 'help') {
        console.log(TERMINAL_HELP);
    } else if (cmd === 'list' || cmd === 'players') {
        if (players.size === 0) { console.log('[terminal] Chưa có ai online.'); return; }
        for (const p of players.values()) {
            console.log(`[terminal] #${p.id} ${p.name}${p.isAdmin ? ' 👑 admin' : ''} - ${p.gameMode} - HP ${p.hp} - (${Math.round(p.x)}, ${Math.round(p.y)}, ${Math.round(p.z)})`);
        }
    } else if (cmd === 'say') {
        const msg = raw.slice(3).trim();
        if (!msg) { console.log('[terminal] Dùng: say <tin nhắn>'); return; }
        broadcastChat(msg);
        console.log(`[terminal] Đã gửi chat: ${msg}`);
    } else if (cmd === 'stop') {
        console.log('[terminal] Đang tắt server...');
        broadcastChat('Server đang tắt. Tạm biệt!');
        try { terminal.close(); } catch (e) {}
        for (const c of wss.clients) { try { c.close(); } catch (e) {} }
        wss.close(() => {
            server.close(() => {
                console.log('[terminal] Server đã tắt.');
                process.exit(0);
            });
        });
        setTimeout(() => process.exit(0), 1000);
    } else if (cmd === 'reset') {
        resetMap('Terminal');
    } else if (['gamemode', 'give', 'tp', 'kick', 'ban', 'pardon', 'time', 'weather',
        'spawn', 'clearmobs', 'heal', 'kill', 'op', 'deop', 'difficulty', 'mute', 'unmute'].includes(cmd)) {
        
        handleAdminCommand(null, null, raw);
    } else {
        console.log(`[terminal] Không hiểu lệnh "${cmd}". Gõ help để xem lệnh.`);
    }
});
