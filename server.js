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

// 1. HTTP Server phục vụ static files (chỉ trong thư mục game)
// --- TĨNH: đọc toàn bộ file 1 lần lúc khởi động, phục vụ từ RAM ---
// (game.js ~400KB, three.min.js ~600KB — tổng ~1MB, nhẹ hơn nhiều so với
// stat+readFile mỗi request. Vòng lặp game/WebSocket không bao giờ bị
// việc phục vụ file chặn lại nữa.)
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
    // Chặn đi ra ngoài thư mục game (kể cả .. và symlink).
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

// 2. WebSocket Server cho Multiplayer, PvP & Reset Map
const wss = new WebSocket.Server({ server, maxPayload: 64 * 1024 });

let nextPlayerId = 1;
const MAX_HEALTH = 20;
const MAX_BLOCK_TYPE = 1519; // Vòng 17 tích hợp: 1427-1474 (r17-recipes2: tấm/cầu thang bê tông, họ sulfur, chu sa bóng) + 1475-1519 (r17-recipes2b: tấm/cầu thang len, kệ gỗ)
const TNT_DAMAGE_RADIUS = 5;
const players = new Map();
const worldDeltas = new Map();
const serverMobs = new Map(); // Vòng 18: mob đang tồn tại trên map (để máy mới vào thấy mob cũ).
const bannedNames = new Set(); // tên (lowercase) bị ban — chỉ lưu trong bộ nhớ
const playerMemory = new Map(); // tên (lowercase) -> { gameMode, wasAdmin }: nhớ admin + chế độ khi mất kết nối rồi vào lại
// Vòng 17: đủ mọi mob trong ANIMAL_TYPES (kể cả mob agent mob thêm sau:
// trứng spawn của admin cần relay được mọi loại mob, không chỉ 16 loại cũ).
const ADMIN_MOBS = ['pig', 'cow', 'chicken', 'sheep', 'rabbit', 'fox', 'zombie', 'creeper',
    'skeleton', 'enderman', 'spider', 'blaze', 'ghast', 'piglin', 'dragon', 'villager',
    'fish', 'squid', 'glow_squid', 'pufferfish', 'tropical_fish', 'axolotl', 'wolf',
    'horse', 'cat', 'bee', 'frog', 'panda', 'polar_bear', 'mooshroom', 'ocelot',
    'allay', 'armadillo', 'guardian', 'slime', 'magma_cube', 'phantom', 'vex', 'bogged',
    'witch', 'drowned', 'husk', 'stray', 'cave_spider', 'silverfish', 'zombie_villager',
    'pillager', 'vindicator', 'evoker', 'ravager', 'elder_guardian', 'wither_skeleton',
    'hoglin', 'piglin_brute', 'zoglin', 'endermite', 'shulker', 'warden', 'wither',
    'iron_golem', 'snow_golem', 'goat', 'camel', 'sniffer', 'turtle', 'dolphin',
    'parrot', 'llama', 'donkey', 'mule', 'bat', 'tadpole', 'cod', 'salmon',
    'skeleton_horse', 'zombie_horse', 'strider'];
const TIME_PHASES = { day: 0.05, noon: 0.25, night: 0.65, midnight: 0.75 };
const TIME_LABELS = { day: 'Ban ngày', noon: 'Trưa', night: 'Ban đêm', midnight: 'Nửa đêm' };
const MAX_PLAYERS = 20;
const MAX_CHAT_PER_SEC = 1; // chat tối đa ~1 tin / 0.7s
const PVP_MAX_RANGE_SQ = 9; // PvP vanilla: 3 block
const PVP_MAX_DAMAGE = 8; // sát thương tay/kiếm mạnh nhất (netherite) ~8
const PLACE_REACH_SQ = 36; // đặt/phá tối đa 6 block (khoan dung cho lag)
const MAX_MOVE_SPEED = 35; // block/giây — bay nhanh nhất 21, rơi 30; hơn là hack
const UNBREAKABLE_TYPES = [53, 1001, 1002, 1003]; // bedrock + cổng
// Vòng 17: khối kỹ thuật chỉ lấy bằng lệnh (barrier 994, khối lệnh 995-997,
// khối ánh sáng 998, khối cấu trúc 999, jigsaw 1000) — Sinh tồn không phá
// được, Sáng tạo phá được như vanilla; TNT cũng không phá được chúng.
const SURVIVAL_UNBREAKABLE_TYPES = [994, 995, 996, 997, 998, 999, 1000];
const BLAST_IMMUNE_TYPES = [53, 1001, 1002, 1003, 12, 82, 994, 995, 996, 997, 998, 999, 1000]; // + obsidian/netherite
let lastResetAt = 0;
const mutedNames = new Set(); // tên (lowercase) bị mute chat
const sleepers = new Set(); // id người đang ngủ (chờ đủ đa số mới sang ngày)
let serverDifficulty = 'normal'; // peaceful|easy|normal|hard
// Vòng 17: luật chơi chung cả phòng (chỉ những luật game thực sự có hệ
// thống: giữ đồ khi chết, ngày/đêm có chạy không, quái có tự sinh không).
// Luật nào game chưa có hệ thống thì KHÔNG bịa — /gamerule báo rõ chưa hỗ trợ.
// Vòng 17 (A9): 29 luật kiểu vanilla — bản chuẩn của cả phòng, đồng bộ
// cho mọi máy qua `gamerule_set`. Luật số (spawnRadius, maxEntityCramming,
// randomTickSpeed) giữ giá trị số nguyên.
const serverGameRules = {
    keepInventory: false, doDaylightCycle: true, doMobSpawning: true,
    announceAdvancements: true, doWeatherCycle: true, mobGriefing: true,
    doFireTick: true, doTileDrops: true, doEntityDrops: true,
    naturalRegeneration: true, doImmediateRespawn: false,
    drowningDamage: true, fallDamage: true, fireDamage: true,
    freezeDamage: true, pvp: true, spawnRadius: 10,
    maxEntityCramming: 24, randomTickSpeed: 3,
    showDeathMessages: true, commandBlockOutput: true,
    sendCommandFeedback: true, logAdminCommands: true,
    reducedDebugInfo: false, spectatorsGenerateChunks: true,
    universalAnger: false, doPatrolSpawning: true,
    doTraderSpawning: true, doInsomnia: true
};
const GAME_RULE_NAMES = Object.keys(serverGameRules);
// Luật số + giới hạn (khớp client GAME_RULE_LIMITS).
const GAME_RULE_INT_LIMITS = { spawnRadius: [0, 100], maxEntityCramming: [0, 1000], randomTickSpeed: [0, 1000] };
// Luật đã đăng ký nhưng game chưa có hệ thống thật (đừng bịa hiệu ứng):
// freezeDamage (không có bột tuyết), doTraderSpawning (không có thương nhân).
const GAME_RULES_UNSUPPORTED = { freezeDamage: true, doTraderSpawning: true };
let serverDefaultGameMode = 'survival'; // chế độ cho người mới vào
// Vòng 17 (A10): lịch chạy lệnh của server (/schedule) — id -> timeout.
const serverSchedules = new Map();
let serverScheduleSeq = 0;
// Vòng 17 (A10): danh sách biome + bảng loot + chunk giữ tải (dùng cho
// /fillbiome, /loot, /forceload phía server).
const A10_BIOMES = {
    overworld: ['ocean', 'deep_ocean', 'beach', 'river', 'mountains', 'desert', 'badlands', 'savanna', 'jungle', 'snow', 'snowy_taiga', 'taiga', 'swamp', 'forest', 'birch_forest', 'dark_forest', 'flower_forest', 'cherry_grove', 'plains'],
    nether: ['nether_wastes', 'crimson_forest', 'warped_forest', 'soul_sand_valley', 'basalt_deltas'],
    end: ['end_highlands', 'end_midlands', 'end_barrens', 'end_small_islands', 'end_void']
};
const LOOT_TABLE_NAMES = ['desert_temple', 'jungle_temple', 'dungeon', 'mineshaft', 'stronghold', 'shipwreck_supply', 'shipwreck_treasure', 'ocean_ruins', 'ruined_portal', 'fortress', 'bastion', 'end_city', 'end_ship', 'pillager_outpost', 'witch_hut', 'igloo', 'woodland_mansion', 'ocean_monument', 'buried_treasure', 'ancient_city', 'trial_chambers', 'trail_ruins', 'abandoned_camp'];
const serverForcedChunks = new Set(); // "cx,cz" — /forceload phía server
let serverWorldSpawn = null; // {x,y,z} — null = mặc định (0, 20, 0)
const commandBlockData = new Map(); // `${chiều}|x,y,z` -> lệnh (khối lệnh)
const structures = new Map(); // tên -> { size: [sx,sy,sz], blocks: [[dx,dy,dz,type]...] } (khối cấu trúc)
// Danh sách kiểm tra phía server cho lệnh /effect, /enchant, /playsound,
// /particle, /advancement (client kiểm tra lại bằng đúng danh sách này).
const EFFECT_NAMES = ['speed', 'slowness', 'haste', 'strength', 'jump_boost', 'regeneration', 'resistance', 'poison', 'weakness', 'fire_resistance', 'water_breathing', 'night_vision', 'invisibility', 'slow_falling', 'levitation', 'bad_omen', 'dolphins_grace', 'hunger', 'wither', 'raid_omen', 'trial_omen', 'hero_of_the_village', 'darkness', 'blindness', 'nausea', 'glowing', 'mining_fatigue', 'absorption', 'health_boost', 'oozing', 'weaving', 'infested', 'wind_charged', 'saturation', 'fatal_poison', 'conduit_power', 'freezing', 'breath_of_the_nautilus'];
const ENCHANT_NAMES = ['sharpness', 'smite', 'unbreaking', 'efficiency', 'loyalty', 'multishot', 'piercing', 'quick_charge', 'mending', 'fortune', 'silk_touch', 'looting', 'fire_aspect', 'protection', 'fire_protection', 'blast_protection', 'projectile_protection', 'thorns', 'feather_falling', 'respiration', 'aqua_affinity', 'depth_strider', 'frost_walker', 'soul_speed', 'swift_sneak', 'wind_burst', 'density', 'breach', 'bane_of_arthropods', 'sweeping_edge', 'curse_of_binding', 'curse_of_vanishing', 'channeling', 'riptide', 'impaling', 'lure', 'luck_of_the_sea', 'knockback', 'power', 'punch', 'flame', 'infinity', 'lunge'];
// Vòng 17 (A7): cấp tối đa từng phù phép (đồng bộ ENCHANT_DEFS ở game.js).
const ENCHANT_MAX = { sharpness: 5, smite: 5, unbreaking: 3, efficiency: 5, loyalty: 3, multishot: 1, piercing: 4, quick_charge: 3, mending: 1, fortune: 3, silk_touch: 1, looting: 3, fire_aspect: 2, protection: 4, fire_protection: 4, blast_protection: 4, projectile_protection: 4, thorns: 3, feather_falling: 4, respiration: 3, aqua_affinity: 1, depth_strider: 3, frost_walker: 2, soul_speed: 3, swift_sneak: 3, wind_burst: 3, density: 5, breach: 4, bane_of_arthropods: 5, sweeping_edge: 3, curse_of_binding: 1, curse_of_vanishing: 1, channeling: 1, riptide: 3, impaling: 5, lure: 3, luck_of_the_sea: 3, knockback: 2, power: 5, punch: 2, flame: 1, infinity: 1, lunge: 3 };
const PLAYABLE_SOUND_NAMES = ['break', 'place', 'pickup', 'jump', 'eat', 'craft', 'explosion', 'explosion_big', 'hit', 'punch', 'levelup', 'hiss', 'thunder', 'sleep', 'reset', 'moo', 'oink', 'baa', 'cluck', 'squeak', 'yip', 'zombie', 'ignite', 'cook', 'sand', 'inventory', 'fly_toggle', 'splash', 'drink', 'dig', 'click', 'throw', 'bow', 'chest', 'door', 'anvil', 'enchant', 'brew', 'fire', 'lava', 'waterflow', 'rain', 'portal', 'cave', 'swim', 'dive', 'villager', 'meow', 'buzz', 'croak', 'blub', 'squish', 'chime', 'snort', 'growl', 'screech', 'gurgle', 'rattle', 'teleport', 'sniff', 'sweep', 'totem', 'firework', 'fishing', 'sonic', 'sculk', 'ghast', 'blaze', 'skeleton', 'enderman', 'spider', 'witch', 'wither', 'warden', 'goat', 'neigh', 'camel', 'hoglin', 'evoker', 'guardian', 'shulker', 'pillager', 'ravager', 'dolphin', 'parrot', 'sniffer', 'llama', 'strider', 'golem', 'break_stone', 'break_wood', 'break_sand', 'break_gravel', 'break_dirt', 'break_grass', 'break_snow', 'break_glass', 'break_metal', 'break_leaves', 'break_cloth', 'break_ice'];
// Vòng 17 (r17-particles): đồng bộ đúng danh sách PARTICLE_COLORS trong
// game.js — đủ 128 loại vanilla Java 26.3 + vài bí danh cũ của game
// (magic/water/snow/slime/spark/totem/landing_water) để tương thích ngược.
const PARTICLE_NAMES = ['flame', 'smoke', 'heart', 'magic', 'enchant', 'water', 'splash', 'explosion', 'lava', 'snow', 'slime', 'portal', 'crit', 'happy_villager', 'angry_villager', 'bubble', 'cloud', 'note', 'dust', 'spark', 'totem', 'sonic_boom', 'damage_indicator', 'sweep_attack', 'dragon_breath', 'end_rod', 'firework', 'fishing', 'elder_guardian', 'witch', 'effect', 'entity_effect', 'enchanted_hit', 'falling_dust', 'dripping_water', 'dripping_lava', 'dripping_honey', 'dripping_obsidian_tear', 'landing_water', 'landing_lava', 'landing_honey', 'landing_obsidian_tear', 'campfire_cosy_smoke', 'cherry_leaves', 'crimson_spore', 'warped_spore', 'mycelium', 'nautilus', 'dolphin', 'sneeze', 'spit', 'squid_ink', 'glow', 'wax_on', 'wax_off', 'scrape', 'electric_spark', 'sculk_soul', 'sculk_charge', 'dust_pillar', 'block', 'item', 'rain', 'poof', 'flash', 'large_smoke', 'totem_of_undying', 'ambient_entity_effect', 'ash', 'white_ash', 'white_smoke', 'barrier', 'block_marker', 'block_crumble', 'bubble_column_up', 'bubble_pop', 'current_down', 'campfire_signal_smoke', 'composter', 'copper_fire_flame', 'soul_fire_flame', 'soul', 'dripping_dripstone_water', 'dripping_dripstone_lava', 'falling_dripstone_water', 'falling_dripstone_lava', 'falling_water', 'falling_lava', 'falling_honey', 'falling_nectar', 'falling_obsidian_tear', 'falling_spore_blossom', 'dust_color_transition', 'dust_plume', 'egg_crack', 'explosion_emitter', 'firefly', 'glow_squid_ink', 'gust', 'gust_dust', 'gust_emitter', 'gust_emitter_large', 'gust_emitter_small', 'infested', 'instant_effect', 'item_cobweb', 'item_slime', 'item_snowball', 'ominous_spawning', 'raid_omen', 'trial_omen', 'trial_spawner_detection', 'trial_spawner_detection_ominous', 'vault_connection', 'reverse_portal', 'vibration', 'shriek', 'sculk_charge_pop', 'small_flame', 'small_gust', 'snowflake', 'spore_blossom_air', 'trail', 'pale_oak_leaves', 'tinted_leaves', 'yellow_poplar_leaves', 'orange_poplar_leaves', 'red_poplar_leaves', 'pause_mob_growth', 'reset_mob_growth', 'sulfur_bubbles', 'sulfur_bubble_particle', 'sulfur_cube_goo', 'noxious_gas', 'noxious_gas_particle_cloud', 'geyser_base', 'geyser_plume', 'geyser_poof'];
const ADVANCEMENT_IDS = ['minecraft', 'stone_age', 'getting_an_upgrade', 'acquire_hardware', 'suit_up', 'hot_stuff', 'we_need_to_go_deeper', 'diamonds', 'cover_me_with_diamonds', 'enchanter', 'overpowered', 'sweet_dreams', 'nether', 'return_to_sender', 'into_fire', 'local_brewery', 'the_end', 'free_the_end', 'the_end_again', 'the_next_generation', 'adventure_time', 'monsters_hunted', 'sniper_duel', 'a_seedy_place', 'husbandry', 'fishy_business'];
// Hạt giống thế giới: server chọn 1 lần lúc mở, gửi cho mọi client trong
// `init` — mọi máy sinh địa hình từ cùng 1 seed nên map giống hệt nhau.
// (Đổi seed mỗi lần restart server = map mới; client không tự chọn seed.)
// Vòng 17: cấu hình thế giới đầy đủ (loại/seed/cờ/luật) — chủ phòng chọn
// ở panel tạo map (set_world) hoặc admin đổi bằng /worldtype; người vào
// sau chơi cùng map đó. Env: WORLD_SEED_TEXT, WORLD_SEED_X/Z, WORLD_TYPE.
const WORLD_TYPE_IDS = ['default', 'superflat', 'water', 'large_biomes', 'amplified', 'caves'];
function hashSeedString(s) {
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        h1 ^= c; h1 = Math.imul(h1, 0x01000193);
        h2 ^= (c + 0x9e37); h2 = Math.imul(h2, 0x85ebca6b);
    }
    return { x: h1 | 0, z: h2 | 0 };
}
function seedFromText(text) {
    const t = String(text || '').trim();
    if (!t) return { x: ((Math.random() * 200000) | 0) - 100000, z: ((Math.random() * 200000) | 0) - 100000, text: '' };
    if (/^-?\d+$/.test(t)) {
        const n = parseInt(t, 10) | 0;
        return { x: n, z: (Math.imul(n, 2654435761) ^ 0x9e3779b9) | 0, text: t };
    }
    const h = hashSeedString(t);
    return { x: h.x, z: h.z, text: t };
}
const _envSeed = process.env.WORLD_SEED_TEXT ? seedFromText(process.env.WORLD_SEED_TEXT)
    : { x: Number(process.env.WORLD_SEED_X) || ((Math.random() * 200000) | 0) - 100000,
        z: Number(process.env.WORLD_SEED_Z) || ((Math.random() * 200000) | 0) - 100000,
        text: process.env.WORLD_SEED_TEXT || '' };
const WORLD_SEED = { x: _envSeed.x, z: _envSeed.z }; // giữ tên cũ cho code dùng seed
const serverWorld = {
    type: WORLD_TYPE_IDS.includes(process.env.WORLD_TYPE) ? process.env.WORLD_TYPE : 'default',
    seed: { x: _envSeed.x, z: _envSeed.z },
    seedText: _envSeed.text || '',
    generateStructures: true,
    bonusChest: false,
    hardcore: false,
    superflatLayers: ['bedrock', 'dirt', 'dirt', 'grass']
};
function publicWorldConfig() {
    return { type: serverWorld.type, seed: { ...serverWorld.seed }, seedText: serverWorld.seedText,
        generateStructures: serverWorld.generateStructures, bonusChest: serverWorld.bonusChest,
        hardcore: serverWorld.hardcore, superflatLayers: serverWorld.superflatLayers.slice(),
        gameRules: { ...serverGameRules } };
}
// Áp dụng cấu hình thế giới mới cho cả phòng: đổi seed/loại/cờ/luật,
// reset map (xóa delta + lệnh khối lệnh + điểm spawn cũ) rồi báo cho mọi
// client sinh lại map mới. Trả về false nếu cấu hình không hợp lệ.
function applyServerWorld(cfg, byName) {
    if (!cfg || typeof cfg !== 'object') return false;
    if (cfg.type && !WORLD_TYPE_IDS.includes(cfg.type)) return false;
    if (cfg.type) serverWorld.type = cfg.type;
    if (cfg.seed && typeof cfg.seed === 'object' && Number.isFinite(cfg.seed.x) && Number.isFinite(cfg.seed.z)) {
        serverWorld.seed = { x: cfg.seed.x | 0, z: cfg.seed.z | 0 };
        WORLD_SEED.x = serverWorld.seed.x; WORLD_SEED.z = serverWorld.seed.z;
    } else if (typeof cfg.seedText === 'string') {
        const s = seedFromText(cfg.seedText);
        serverWorld.seed = { x: s.x, z: s.z }; serverWorld.seedText = s.text;
        WORLD_SEED.x = s.x; WORLD_SEED.z = s.z;
    }
    if (typeof cfg.seedText === 'string') serverWorld.seedText = cfg.seedText;
    if (typeof cfg.generateStructures === 'boolean') serverWorld.generateStructures = cfg.generateStructures;
    if (typeof cfg.bonusChest === 'boolean') serverWorld.bonusChest = cfg.bonusChest;
    if (typeof cfg.hardcore === 'boolean') {
        serverWorld.hardcore = cfg.hardcore;
        // Hardcore khóa độ khó Khó (vanilla).
        if (cfg.hardcore) { serverDifficulty = 'hard'; broadcast({ type: 'difficulty_set', difficulty: 'hard' }); }
    }
    if (Array.isArray(cfg.superflatLayers) && cfg.superflatLayers.length) {
        const ok = cfg.superflatLayers.map(s => String(s).toLowerCase()).filter(s => /^[a-z_]+$/.test(s));
        if (ok.length) serverWorld.superflatLayers = ok.slice(0, 16);
    }
    if (cfg.gameRules && typeof cfg.gameRules === 'object') {
        // Vòng 17: luật số nhận số nguyên (kẹp trong giới hạn), luật bool
        // nhận boolean (bản cũ chỉ nhận boolean nên luật số từ panel tạo
        // map bị bỏ qua).
        for (const r of GAME_RULE_NAMES) {
            if (r in GAME_RULE_INT_LIMITS) {
                const n = Math.round(Number(cfg.gameRules[r]));
                if (Number.isFinite(n)) { const [lo, hi] = GAME_RULE_INT_LIMITS[r]; serverGameRules[r] = Math.max(lo, Math.min(hi, n)); }
            } else if (typeof cfg.gameRules[r] === 'boolean') serverGameRules[r] = cfg.gameRules[r];
        }
    }
    worldDeltas.clear();
    serverMobs.clear(); // Vòng 18: thế giới mới không còn mob của thế giới cũ
    commandBlockData.clear();
    serverWorldSpawn = null; // map mới: điểm spawn tính lại theo địa hình
    sleepers.clear();
    console.log(`[world] Thế giới đổi thành ${serverWorld.type} (seed "${serverWorld.seedText || serverWorld.seed.x + ',' + serverWorld.seed.z}") bởi ${byName || 'server'}`);
    broadcast({ type: 'world_changed', world: publicWorldConfig(), difficulty: serverDifficulty, byName: byName || 'server' });
    return true;
}
// Checksum của toàn bộ block delta — client tự tính lại từ delta của mình
// và so với số này trong time_sync; lệch nhau thì xin resync để hội tụ
// về đúng 1 thế giới chung (không máy nào một kiểu).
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

// --- Server là trọng tài về thời gian + thời tiết (mọi client dùng chung) ---
const DAY_CYCLE_SECONDS = 1200; // 1 ngày đêm = 20 phút như Minecraft vanilla
let serverTimePhase = 0.05; // bắt đầu buổi sáng
let serverDayCount = 1;
let serverWeatherRaining = false;
let serverWeatherTimer = 300 + Math.random() * 300; // bắt đầu nắng, lâu mới đổi
// Mưa hiếm, ngắn: nắng kéo dài 5–12 phút, mưa chỉ 1–2.5 phút; khi hết nắng
// chỉ 35% khả năng chuyển sang mưa (không thì lại nắng tiếp) — trung bình
// ~1 cơn mưa ngắn mỗi ngày 20 phút, có ngày không mưa. (Bản cũ: mưa 28–46s
// rồi nắng 55–110s xen kẽ — mưa ~31% thời gian, ngày nào cũng mưa.)
function nextServerWeatherDuration(raining) {
    return raining ? 60 + Math.random() * 90 : 300 + Math.random() * 420;
}
function serverDaylight() { return Math.sin(serverTimePhase * Math.PI * 2); }
function broadcastTimeSync() {
    broadcast({ type: 'time_sync', phase: serverTimePhase, dayCount: serverDayCount,
        weather: serverWeatherRaining ? 'rain' : 'clear',
        worldChecksum: computeWorldChecksum(), deltaCount: worldDeltas.size,
        difficulty: serverDifficulty, seed: WORLD_SEED, world: publicWorldConfig() });
}
// Tích thời gian + thời tiết trên server, đồng bộ cho mọi client mỗi 5 giây.
setInterval(() => {
    const dt = 0.5;
    // Vòng 17: luật doDaylightCycle = false thì đồng hồ đứng yên (/time vẫn chỉnh được).
    if (serverGameRules.doDaylightCycle) {
        const prev = serverTimePhase;
        serverTimePhase = (serverTimePhase + dt / DAY_CYCLE_SECONDS) % 1;
        if (prev > 0.82 && serverTimePhase < 0.18) serverDayCount++;
    }
    // Vòng 17: doWeatherCycle=false thì thời tiết đứng yên (không đổi
    // nắng/mưa, đồng hồ thời tiết cũng dừng) — đồng hồ ngày/đêm vẫn
    // chạy theo doDaylightCycle.
    if (serverGameRules.doWeatherCycle) {
        serverWeatherTimer -= dt;
        if (serverWeatherTimer <= 0) {
        if (serverWeatherRaining) serverWeatherRaining = false;
        else serverWeatherRaining = Math.random() < 0.35;
        serverWeatherTimer = nextServerWeatherDuration(serverWeatherRaining);
        broadcast({ type: 'weather_set', weather: serverWeatherRaining ? 'rain' : 'clear' });
        console.log(`[time] Thời tiết đổi: ${serverWeatherRaining ? 'mưa' : 'nắng'}`);
        }
    }
}, 500);
setInterval(broadcastTimeSync, 5000);

function denyAdmin(ws, message) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'admin_denied', message }));
    }
    if (!ws) console.log(`[admin] Từ chối: ${message}`);
}
// Phân giải người chơi theo id trước, rồi theo tên DUY NHẤT.
// Trả về { player } khi tìm được, { error } khi không tìm thấy / tên trùng.
function resolvePlayer(arg) {
    if (arg === undefined || arg === null || String(arg).trim() === '') return { error: 'Thiếu tên/id người chơi.' };
    const s = String(arg).trim();
    // Dạng '#2' (như hướng dẫn /help: 'dùng id (#số)') cũng phải hiểu là
    // id 2 — bản cũ chỉ nhận số trần nên mọi lệnh '#id' đều rơi xuống
    // nhánh tên và báo 'Không tìm thấy người chơi "#2"'.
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
function adminLog(msg) {
    // Vòng 17: logAdminCommands=false thì không ghi log lệnh admin.
    if (serverGameRules.logAdminCommands === false) return;
    console.log(`[admin] ${msg}`);
}
// Lệnh admin: server kiểm tra quyền + mọi tham số, client chỉ gửi chuỗi lệnh.
// sender = null nghĩa là lệnh gõ từ terminal của server (luôn có quyền admin).
// ws = null khi gọi từ terminal (lỗi in ra console thay vì gửi về client).
// origin = {x,y,z,dimension} khi lệnh do KHỐI LỆNH chạy (để @p tính theo vị trí khối).
function handleAdminCommand(ws, sender, rawCommand, origin = null) {
    const parts = String(rawCommand || '').trim().split(/\s+/);
    const cmd = (parts[0] || '').replace(/^\//, '').toLowerCase();
    const isTerminal = !sender;
    // Cấp quyền: terminal = 2 (tối cao, không ai trong game vượt được),
    // admin trong game = 1, người thường = 0. Terminal cấp/thu hồi admin
    // bằng op/deop; người chơi KHÔNG có lệnh op/deop.
    const adminSender = sender || { id: 0, name: 'Terminal', isAdmin: true, adminLevel: 2, x: 0, y: 20, z: 0, dimension: 'overworld' };
    // Tọa độ '~' (tương đối, vd ~ ~1 ~) như phía client — '~' = vị trí người gửi.
    const resolveCoord = (s, base) => {
        if (s === '~') return base;
        if (typeof s === 'string' && s.startsWith('~')) { const n = Number(s.slice(1)); return Number.isFinite(n) ? base + n : null; }
        const n = Number(s); return Number.isFinite(n) ? n : null;
    };
    // Gửi 1 tin chat RIÊNG cho người gửi (không phải cả phòng); terminal thì in console.
    const replyChat = (text) => {
        if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'chat', from: 'Server', text }));
        else console.log(`[server] ${text}`);
    };
    // Phân giải mục tiêu: tên/id (như cũ) + selector vanilla @s (mình),
    // @p (người gần nhất — theo vị trí khối lệnh nếu lệnh do khối lệnh chạy),
    // @a (tất cả). Tên trùng -> từ chối rõ ràng.
    const resolveSelector = (arg) => {
        const a = String(arg || '').toLowerCase();
        if (a === '@s') {
            if (isTerminal) return { error: 'Terminal không có @s — dùng tên/id người chơi.' };
            return { players: [adminSender] };
        }
        if (a === '@p') {
            const ox = origin ? origin.x : adminSender.x;
            const oy = origin ? origin.y : adminSender.y;
            const oz = origin ? origin.z : adminSender.z;
            const od = origin ? origin.dimension : (adminSender.dimension || 'overworld');
            let best = null, bestD = Infinity;
            for (const p of players.values()) {
                if ((p.dimension || 'overworld') !== od) continue;
                const d = (p.x - ox) ** 2 + (p.y - oy) ** 2 + (p.z - oz) ** 2;
                if (d < bestD) { bestD = d; best = p; }
            }
            if (!best) return { error: 'Không có người chơi nào gần đây.' };
            return { players: [best] };
        }
        if (a === '@a') return { players: Array.from(players.values()) };
        return null; // không phải selector
    };
    // Danh sách mục tiêu (mảng): @a = tất cả, @s/@p/tên/id = 1 người,
    // không ghi người chơi = chính mình (terminal thì bắt buộc ghi rõ).
    const targets = (i, usage) => {
        if (!parts[i]) {
            if (isTerminal) { denyAdmin(ws, usage || 'Thiếu người chơi.'); return null; }
            return [adminSender];
        }
        const sel = resolveSelector(parts[i]);
        if (sel) {
            if (sel.error) { denyAdmin(ws, sel.error); return null; }
            return sel.players;
        }
        const r = resolvePlayer(parts[i]);
        if (r.error) { denyAdmin(ws, r.error); return null; }
        return [r.player];
    };
    const target = (i) => {
        const list = targets(i);
        if (!list) return null;
        if (list.length > 1) { denyAdmin(ws, 'Lệnh này chỉ dùng cho 1 người — dùng tên/id thay cho @a.'); return null; }
        return list[0];
    };
    // Mục tiêu mặc định là chính người gửi; terminal thì bắt buộc phải chỉ rõ người chơi.
    const selfOrTarget = (i, usage) => {
        if (!parts[i]) {
            if (isTerminal) { denyAdmin(ws, usage); return null; }
            return adminSender;
        }
        return target(i);
    };
    // Thử phân giải mục tiêu KHÔNG báo lỗi (để lệnh có người chơi tùy chọn
    // phân biệt được "tên người chơi" với "giá trị lệnh" như tên hiệu ứng).
    const tryTargets = (i) => {
        if (!parts[i]) return null;
        const sel = resolveSelector(parts[i]);
        if (sel) return sel.error ? null : sel.players;
        const r = resolvePlayer(parts[i]);
        return r.error ? null : [r.player];
    };
    // Người chơi ở vị trí i là TÙY CHỌN: không ghi = chính mình; ghi tên
    // người chơi thì dùng người đó; ghi giá trị lệnh (isValue = true) thì
    // cũng là chính mình. Trả về { players, consumed }.
    const optionalTargets = (i, isValue) => {
        if (!parts[i]) {
            if (isTerminal) { denyAdmin(ws, 'Terminal: phải ghi rõ người chơi.'); return null; }
            return { players: [adminSender], consumed: false };
        }
        const t = tryTargets(i);
        if (t) return { players: t, consumed: true };
        if (isValue(parts[i])) return { players: [adminSender], consumed: false };
        const r = targets(i);
        if (!r) return null;
        return { players: r, consumed: true };
    };
    // ---------- Lệnh CHAT/XEM: ai cũng dùng được (kể cả người thường) ----------
    if (cmd === 'msg' || cmd === 'tell' || cmd === 'w') {
        const t = target(1);
        if (!t) return;
        const text = parts.slice(2).join(' ').slice(0, 200);
        if (!text) { denyAdmin(ws, 'Dùng: /msg <người chơi> <tin nhắn>'); return; }
        if (t.ws && t.ws.readyState === WebSocket.OPEN) t.ws.send(JSON.stringify({ type: 'chat', from: `${adminSender.name} (riêng)`, text }));
        if (ws && ws.readyState === WebSocket.OPEN && t.id !== adminSender.id) ws.send(JSON.stringify({ type: 'chat', from: `Bạn → ${t.name}`, text }));
        if (isTerminal) console.log(`[terminal] Đã nhắn riêng cho ${t.name}: ${text}`);
        return;
    }
    if (cmd === 'me') {
        const text = parts.slice(1).join(' ').slice(0, 200);
        if (!text) { denyAdmin(ws, 'Dùng: /me <hành động>'); return; }
        broadcastChat(`* ${adminSender.name} ${text}`);
        return;
    }
    if (cmd === 'say') {
        const text = parts.slice(1).join(' ').slice(0, 200);
        if (!text) { denyAdmin(ws, 'Dùng: /say <tin nhắn>'); return; }
        broadcastChat(`[Server] ${text}`);
        return;
    }
    if (cmd === 'list') {
        if (players.size === 0) { replyChat('Chưa có ai online.'); return; }
        replyChat(`Online (${players.size}): ` + Array.from(players.values()).map(p => `#${p.id} ${p.name}${p.isAdmin ? ' 👑' : ''} (${p.gameMode})`).join(', '));
        return;
    }
    if (cmd === 'seed') {
        replyChat(`Seed của map này: ${WORLD_SEED.x}, ${WORLD_SEED.z} (dùng 2 số này để tạo lại đúng map).`);
        return;
    }
    if (cmd === 'help') {
        const q = (parts[1] || '').toLowerCase().replace(/^\//, '');
        if (q) {
            replyChat(`Gõ /help trong game để xem cách dùng từng lệnh (máy game có danh sách đầy đủ).`);
            return;
        }
        replyChat('Lệnh trong game: /help /seed /locate /list /msg /me /say (ai cũng dùng được). Lệnh admin: /gamemode /time /weather /give /heal /kill /tp /kick /ban /pardon /spawn /summon /clearmobs /fill /setblock /clone /clear /xp /effect /enchant /difficulty /defaultgamemode /gamerule /setworldspawn /spawnpoint /advancement /recipe /title /playsound /particle /spectate /stop /mute /unmute /reset /bossbar /attribute /damage /data /fillbiome /forceload /place /spreadplayers /loot /schedule /trigger /tag /item /ride /rotate /tick /random /return /dialog /test /version /reload /publish /setidletimeout /perf /debug /jfr /transfer. Gõ /help <lệnh> trong game để xem cú pháp từng lệnh.');
        return;
    }
    if (cmd === 'locate') {
        replyChat('Công trình được sinh trên máy của bạn — gõ /locate <loại> trong game: village, desert_temple, jungle_temple, dungeon, mineshaft, stronghold, fortress, bastion, shipwreck, ocean_ruins, ruined_portal, end_city, end_ship, pillager_outpost, witch_hut, igloo, woodland_mansion, ocean_monument, buried_treasure, ancient_city, trial_chambers, trail_ruins, abandoned_camp, end_gateway.');
        return;
    }
    // ---------- Từ đây trở xuống: CHỈ ADMIN ----------
    if (!adminSender.isAdmin) {
        denyAdmin(ws, 'Bạn không có quyền admin. Chỉ host (người vào đầu tiên) mới dùng được lệnh này.');
        console.log(`[admin] Từ chối lệnh ${cmd} từ ${sender ? sender.name : '?' } (không phải admin)`);
        return;
    }
    if (cmd === 'gamemode') {
        const mode = (parts[1] || '').toLowerCase();
        if (mode !== 'creative' && mode !== 'survival' && mode !== 'spectator' && mode !== 'adventure') { denyAdmin(ws, 'Dùng: /gamemode creative|survival|adventure|spectator [người chơi]'); return; }
        if (isTerminal && !parts[2]) { denyAdmin(ws, 'Terminal: dùng gamemode <creative|survival|adventure|spectator> <người chơi>.'); return; }
        const t = parts[2] ? target(2) : adminSender;
        if (!t) return;
        t.gameMode = mode;
        if (t.id) playerMemory.set(t.name.toLowerCase(), { gameMode: mode, wasAdmin: t.adminLevel >= 1 });
        broadcast({ type: 'gamemode_changed', id: t.id, name: t.name, gamemode: mode });
        adminLog(`${adminSender.name} đổi ${t.name} (#${t.id}) sang ${mode}`);
    } else if (cmd === 'spectate') {
        // /spectate [người chơi] — vào chế độ khán giả (bay xuyên block).
        // Có ghi người chơi: mình bay tới chỗ người đó rồi xem (không có
        // hệ thống "dính camera" nên dùng dịch chuyển tới chỗ họ).
        const t = parts[1] ? target(1) : null;
        if (parts[1] && !t) return;
        if (t && t.id !== adminSender.id) {
            adminSender.gameMode = 'spectator';
            adminSender.x = t.x; adminSender.y = t.y; adminSender.z = t.z;
            adminSender.acceptNextMove = true; // Vòng 18: gói move sau /spectate được chấp nhận (landSafelyAt có thể chỉnh vị trí)
            broadcast({ type: 'gamemode_changed', id: adminSender.id, name: adminSender.name, gamemode: 'spectator' });
            broadcast({ type: 'teleport', id: adminSender.id, name: adminSender.name, x: t.x, y: t.y, z: t.z });
            adminLog(`${adminSender.name} spectate ${t.name} (#${t.id})`);
        } else {
            const who = t || adminSender;
            who.gameMode = 'spectator';
            if (who.id) playerMemory.set(who.name.toLowerCase(), { gameMode: 'spectator', wasAdmin: who.adminLevel >= 1 });
            broadcast({ type: 'gamemode_changed', id: who.id, name: who.name, gamemode: 'spectator' });
            adminLog(`${adminSender.name} vào chế độ khán giả${t ? ' (' + t.name + ')' : ''}`);
        }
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
            // /tp <x> <y> <z> — dịch chuyển chính mình (admin).
            if (isTerminal) { denyAdmin(ws, 'Terminal: dùng tp <người chơi> <x> <y> <z>.'); return; }
            adminSender.x = nums[0]; adminSender.y = nums[1]; adminSender.z = nums[2];
            adminSender.acceptNextMove = true; // Vòng 18: gói move sau dịch chuyển được chấp nhận bất kể tốc độ (landSafelyAt có thể chỉnh vị trí)
            broadcast({ type: 'teleport', id: adminSender.id, name: adminSender.name, x: nums[0], y: nums[1], z: nums[2] });
            adminLog(`${adminSender.name} dịch chuyển tới ${nums.join(', ')}`);
            return;
        }
        const a = target(1);
        if (!a) return;
        if (parts.length >= 5 && [2, 3, 4].every(i => Number.isFinite(Number(parts[i])))) {
            // /tp <người chơi> <x> <y> <z>
            a.x = Number(parts[2]); a.y = Number(parts[3]); a.z = Number(parts[4]);
            a.acceptNextMove = true; // Vòng 18: gói move sau dịch chuyển được chấp nhận bất kể tốc độ (landSafelyAt có thể chỉnh vị trí)
            broadcast({ type: 'teleport', id: a.id, name: a.name, x: a.x, y: a.y, z: a.z });
            adminLog(`${adminSender.name} dịch chuyển ${a.name} (#${a.id}) tới ${a.x}, ${a.y}, ${a.z}`);
        } else if (parts[2]) {
            const b = target(2);
            if (!b) return;
            a.x = b.x; a.y = b.y; a.z = b.z;
            a.acceptNextMove = true; // Vòng 18: gói move sau dịch chuyển được chấp nhận bất kể tốc độ (landSafelyAt có thể chỉnh vị trí)
            broadcast({ type: 'teleport', id: a.id, name: a.name, x: a.x, y: a.y, z: a.z });
            adminLog(`${adminSender.name} dịch chuyển ${a.name} (#${a.id}) tới chỗ ${b.name} (#${b.id})`);
        } else {
            if (isTerminal) { denyAdmin(ws, 'Terminal: dùng tp <người chơi> <x> <y> <z> hoặc tp <người chơi> <người chơi>.'); return; }
            adminSender.x = a.x; adminSender.y = a.y; adminSender.z = a.z;
            adminSender.acceptNextMove = true; // Vòng 18: gói move sau dịch chuyển được chấp nhận bất kể tốc độ (landSafelyAt có thể chỉnh vị trí)
            broadcast({ type: 'teleport', id: adminSender.id, name: adminSender.name, x: adminSender.x, y: adminSender.y, z: adminSender.z });
            adminLog(`${adminSender.name} dịch chuyển tới chỗ ${a.name} (#${a.id})`);
        }
    } else if (cmd === 'give') {
        const who = targets(1);
        const amount = Math.max(1, Math.min(64, Math.round(Number(parts[3])) || 1));
        if (!who) return;
        // Vòng 17: /give nhận cả vật phẩm dạng chuỗi (trứng spawn / sách
        // phù phép / thuốc / nguyên liệu) — server chỉ chuyển tiếp tên,
        // máy người nhận tự kiểm tra tên có hợp lệ không.
        if (!/^\d+$/.test(String(parts[2] || ''))) {
            const item = String(parts[2] || '').toLowerCase().replace(/-/g, '_');
            if (!/^[a-z][a-z0-9_]{0,49}$/.test(item)) { denyAdmin(ws, 'Vật phẩm không hợp lệ (tên a-z, 0-9, _).'); return; }
            for (const t of who) broadcast({ type: 'give', id: t.id, name: t.name, item, amount });
            adminLog(`${adminSender.name} cho ${who.map(p => p.name).join(', ')} ${amount}x ${item}`);
            return;
        }
        const blockType = Math.round(Number(parts[2]));
        if (!Number.isFinite(blockType) || blockType < 1 || blockType > MAX_BLOCK_TYPE) {
            denyAdmin(ws, 'Block không hợp lệ (ID 1-1519).'); return;
        }
        for (const t of who) broadcast({ type: 'give', id: t.id, name: t.name, blockType, amount });
        adminLog(`${adminSender.name} cho ${who.map(p => p.name).join(', ')} ${amount}x block ${blockType}`);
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
        // Vòng 21: /ban được cả khi người chơi đã thoát (ban theo tên, đúng
        // vanilla) — trước đây ban người offline báo 'Không tìm thấy người chơi'.
        const arg = String(parts[1] || '').trim();
        if (!arg) { denyAdmin(ws, 'Dùng: /ban <tên hoặc #id>'); return; }
        if (arg.toLowerCase() === adminSender.name.toLowerCase()) { denyAdmin(ws, 'Không thể ban chính mình.'); return; }
        const r = resolvePlayer(arg);
        if (!r.error && r.player) {
            const t = r.player;
            if (t.id === adminSender.id) { denyAdmin(ws, 'Không thể ban chính mình.'); return; }
            bannedNames.add(t.name.toLowerCase());
            if (t.ws && t.ws.readyState === WebSocket.OPEN) {
                t.ws.send(JSON.stringify({ type: 'banned', reason: 'Bị admin ban' }));
                setTimeout(() => { try { t.ws.close(); } catch (e) {} }, 150);
            }
            broadcastChat(`${t.name} đã bị ban khỏi server.`);
            adminLog(`${adminSender.name} ban ${t.name} (#${t.id})`);
        } else if (/^#?\d+$/.test(arg)) {
            denyAdmin(ws, r.error || `Không có người chơi nào có id ${arg}.`);
        } else {
            bannedNames.add(arg.toLowerCase());
            broadcastChat(`${arg} đã bị ban khỏi server.`);
            adminLog(`${adminSender.name} ban ${arg} (offline)`);
        }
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
    } else if (cmd === 'spawn' || cmd === 'summon') {
        // /spawn <quái> — spawn gần mình. /summon <quái> [x y z] — spawn đúng tọa độ.
        const mob = (parts[1] || '').toLowerCase();
        if (!ADMIN_MOBS.includes(mob)) { denyAdmin(ws, 'Quái không hợp lệ: ' + ADMIN_MOBS.join(', ')); return; }
        let sx = Math.round(adminSender.x) + 2, sy = Math.round(adminSender.y), sz = Math.round(adminSender.z);
        if (cmd === 'summon' && parts.length >= 5 && [2, 3, 4].every(i => Number.isFinite(Number(parts[i])))) {
            sx = Math.round(Number(parts[2])); sy = Math.round(Number(parts[3])); sz = Math.round(Number(parts[4]));
        } else if (cmd === 'summon' && parts.length > 2) { denyAdmin(ws, 'Dùng: /summon <quái> [x y z]'); return; }
        broadcast({ type: 'spawn_mob', mob, x: sx, y: sy, z: sz });
        adminLog(`${adminSender.name} ${cmd} ${mob} tại (${sx}, ${sy}, ${sz})`);
    } else if (cmd === 'clearmobs') {
        broadcast({ type: 'clear_mobs' });
        adminLog(`${adminSender.name} xóa hết quái/vật`);
    } else if (cmd === 'kill') {
        const t = selfOrTarget(1, 'Terminal: dùng kill <người chơi>.');
        if (!t) return;
        damagePlayer(t, 999, 0, 0, adminSender.id, adminSender.name);
        adminLog(`${adminSender.name} kill ${t.name} (#${t.id})`);
    } else if (cmd === 'op') {
        // CHỈ TERMINAL: cấp admin trong game cho 1 người (chuyển quyền).
        // Admin cũ mất quyền, admin mới nhận 👑 — broadcast cho cả phòng.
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
        // CHỈ TERMINAL: thu hồi quyền admin trong game.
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
    } else if (cmd === 'fill') {
        // /fill <x1> <y1> <z1> <x2> <y2> <z2> <block> [cấp sáng] — block là
        // ID số (máy game tự đổi tên block thành ID trước khi gửi; terminal dùng ID).
        const nums = parts.slice(1, 7).map(Number);
        const blockType = Math.round(Number(parts[7]));
        const lightLevel = parts[8] !== undefined ? Math.max(0, Math.min(15, Math.round(Number(parts[8])))) : undefined;
        if (parts.length < 8 || !nums.every(Number.isFinite) || !Number.isFinite(blockType) || blockType < 1 || blockType > MAX_BLOCK_TYPE) {
            denyAdmin(ws, 'Dùng: /fill <x1> <y1> <z1> <x2> <y2> <z2> <block> [cấp sáng] (block = ID 1-1519)');
            return;
        }
        const [x1, y1, z1, x2, y2, z2] = nums.map(Math.round);
        if ([y1, y2].some(y => y < 0 || y > 128) || [x1, x2, z1, z2].some(v => Math.abs(v) > 1000000)) {
            denyAdmin(ws, 'Tọa độ ngoài giới hạn (y 0-128, x/z trong ±1000000).'); return;
        }
        const count = (Math.abs(x2 - x1) + 1) * (Math.abs(y2 - y1) + 1) * (Math.abs(z2 - z1) + 1);
        if (count > 32768) { denyAdmin(ws, `⛔ Vùng quá lớn: ${count} block (tối đa 32768). Thu nhỏ vùng lại.`); return; }
        const dim = origin ? origin.dimension : (adminSender.dimension || 'overworld');
        const dimOk = ['overworld', 'nether', 'end'].includes(dim) ? dim : 'overworld';
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) for (let z = Math.min(z1, z2); z <= Math.max(z1, z2); z++) {
            worldDeltas.set(`${dimOk}|${x},${y},${z}`, { action: 'place', x, y, z, blockType, dimension: dimOk });
        }
        broadcast({ type: 'fill', x1, y1, z1, x2, y2, z2, blockType, lightLevel, dimension: dimOk });
        adminLog(`${adminSender.name} fill ${count} block ${blockType} ở ${dimOk}`);
    } else if (cmd === 'setblock') {
        // /setblock <x> <y> <z> <block> [cấp sáng] — đặt đúng 1 block.
        const nums = parts.slice(1, 4).map(Number);
        const blockType = Math.round(Number(parts[4]));
        const lightLevel = parts[5] !== undefined ? Math.max(0, Math.min(15, Math.round(Number(parts[5])))) : undefined;
        if (parts.length < 5 || !nums.every(Number.isFinite) || !Number.isFinite(blockType) || blockType < 1 || blockType > MAX_BLOCK_TYPE) {
            denyAdmin(ws, 'Dùng: /setblock <x> <y> <z> <block> [cấp sáng] (block = ID 1-1519)');
            return;
        }
        const [x, y, z] = nums.map(Math.round);
        if (y < 0 || y > 128 || Math.abs(x) > 1000000 || Math.abs(z) > 1000000) { denyAdmin(ws, 'Tọa độ ngoài giới hạn (y 0-128, x/z trong ±1000000).'); return; }
        const dim = origin ? origin.dimension : (adminSender.dimension || 'overworld');
        const dimOk = ['overworld', 'nether', 'end'].includes(dim) ? dim : 'overworld';
        worldDeltas.set(`${dimOk}|${x},${y},${z}`, { action: 'place', x, y, z, blockType, dimension: dimOk });
        broadcast({ type: 'fill', x1: x, y1: y, z1: z, x2: x, y2: y, z2: z, blockType, lightLevel, dimension: dimOk });
        adminLog(`${adminSender.name} setblock ${blockType} tại (${x}, ${y}, ${z}) ${dimOk}`);
    } else if (cmd === 'clone') {
        // /clone cần đọc block từ thế giới — server chỉ có delta, không có
        // địa hình nên KHÔNG tính được vùng nguồn. Máy admin tự tính rồi gửi
        // admin_region cho server phát đi (gõ /clone trong game).
        denyAdmin(ws, 'Lệnh /clone phải gõ trong game (máy admin tự đọc vùng nguồn rồi gửi lên server). Terminal không tính được vùng nguồn vì server không giữ địa hình.');
        return;
    } else if (cmd === 'clear') {
        // /clear [người chơi] [vật phẩm] [số lượng] — vật phẩm: ID block (số)
        // hoặc tên vật liệu/dụng cụ (vd: iron_ingot, diamond_sword).
        // Máy game tự xóa kho theo đúng id sổ cái của nó; server chỉ phát lệnh.
        let who = [adminSender], item = undefined, maxCount = undefined;
        let idx = 1;
        if (isTerminal && !parts[1]) { denyAdmin(ws, 'Terminal: dùng clear <người chơi> [vật phẩm] [số lượng].'); return; }
        if (parts[idx]) {
            const sel = resolveSelector(parts[idx]);
            if (sel) {
                if (sel.error) { denyAdmin(ws, sel.error); return; }
                who = sel.players; idx++;
            } else {
                const r = resolvePlayer(parts[idx]);
                if (!r.error) { who = [r.player]; idx++; }
            }
        }
        if (parts[idx] !== undefined) {
            const num = Number(parts[idx]);
            item = Number.isFinite(num) && parts[idx] !== '' ? Math.round(num) : parts[idx].toLowerCase();
            idx++;
        }
        if (parts[idx] !== undefined) maxCount = Math.max(1, Math.round(Number(parts[idx])) || 1);
        for (const t of who) broadcast({ type: 'clear_inventory', id: t.id, name: t.name, item, maxCount });
        adminLog(`${adminSender.name} clear ${who.map(p => p.name).join(', ')}${item !== undefined ? ' (vật phẩm ' + item + ')' : ''}${maxCount ? ' tối đa ' + maxCount : ''}`);
    } else if (cmd === 'xp') {
        // /xp add|set|query [người chơi] <số>[L] — L = cấp, không L = điểm.
        // Server không giữ XP nên /xp query chỉ trả lời được trong game
        // (máy game tự in XP hiện có); add/set thì server phát lệnh, máy nhận tự cộng/đặt.
        const mode = (parts[1] || '').toLowerCase();
        if (!['add', 'set', 'query'].includes(mode)) { denyAdmin(ws, 'Dùng: /xp add|set|query [người chơi] <số>[L]'); return; }
        if (mode === 'query') { denyAdmin(ws, 'XP chỉ xem được trong game — gõ /xp query trong game (máy game tự in XP hiện có).'); return; }
        let who = [adminSender], vi = 2;
        if (parts[2] && !/^-?\d+L?$/i.test(parts[2])) {
            const list = targets(2, 'Terminal: dùng xp ' + mode + ' <người chơi> <số>[L].');
            if (!list) return;
            who = list; vi = 3;
        }
        if (isTerminal && !parts[2]) { denyAdmin(ws, 'Terminal: dùng xp ' + mode + ' <người chơi> <số>[L].'); return; }
        const raw = String(parts[vi] || '');
        const isLevel = /L$/i.test(raw);
        const n = Math.round(Number(raw.replace(/L$/i, '')));
        if (!Number.isFinite(n) || n < 0 || n > 10000) { denyAdmin(ws, 'Dùng: /xp add|set [người chơi] <số>[L] (0-10000)'); return; }
        for (const t of who) broadcast({ type: mode === 'add' ? 'xp_add' : 'xp_set', id: t.id, name: t.name, levels: isLevel ? n : undefined, points: isLevel ? undefined : n });
        adminLog(`${adminSender.name} xp ${mode} ${who.map(p => p.name).join(', ')} ${n}${isLevel ? ' cấp' : ' điểm'}`);
    } else if (cmd === 'effect') {
        // /effect give <người chơi> <hiệu ứng> [giây] [cấp] | /effect clear [người chơi] [hiệu ứng]
        const sub = (parts[1] || '').toLowerCase();
        if (sub !== 'give' && sub !== 'clear') { denyAdmin(ws, 'Dùng: /effect give <người chơi> <hiệu ứng> [giây] [cấp] hoặc /effect clear [người chơi] [hiệu ứng]'); return; }
        const ot = optionalTargets(2, (a) => EFFECT_NAMES.includes(a.toLowerCase()));
        if (!ot) return;
        const ei = ot.consumed ? 3 : 2;
        if (sub === 'give') {
            const eff = (parts[ei] || '').toLowerCase();
            if (!EFFECT_NAMES.includes(eff)) { denyAdmin(ws, 'Hiệu ứng không có: ' + EFFECT_NAMES.join(', ')); return; }
            const seconds = Math.max(1, Math.min(3600, Math.round(Number(parts[ei + 1])) || 30));
            const level = Math.max(1, Math.min(5, Math.round(Number(parts[ei + 2])) || 1));
            for (const t of ot.players) broadcast({ type: 'effect_give', id: t.id, name: t.name, effect: eff, seconds, level });
            adminLog(`${adminSender.name} effect give ${ot.players.map(p => p.name).join(', ')} ${eff} ${seconds}s cấp ${level}`);
        } else {
            const eff = parts[ei] ? parts[ei].toLowerCase() : undefined;
            if (eff && !EFFECT_NAMES.includes(eff)) { denyAdmin(ws, 'Hiệu ứng không có: ' + EFFECT_NAMES.join(', ')); return; }
            for (const t of ot.players) broadcast({ type: 'effect_clear', id: t.id, name: t.name, effect: eff });
            adminLog(`${adminSender.name} effect clear ${ot.players.map(p => p.name).join(', ')}${eff ? ' ' + eff : ' (hết)'}`);
        }
    } else if (cmd === 'enchant') {
        // /enchant [người chơi] <phù phép> [cấp] — máy nhận tự phù phép đồ đang cầm.
        const ot = optionalTargets(1, (a) => ENCHANT_NAMES.includes(a.toLowerCase()));
        if (!ot) return;
        const ei = ot.consumed ? 2 : 1;
        const ench = (parts[ei] || '').toLowerCase();
        if (!ENCHANT_NAMES.includes(ench)) { denyAdmin(ws, 'Phù phép không có: ' + ENCHANT_NAMES.join(', ')); return; }
        const maxLvl = ENCHANT_MAX[ench] || 1;
        const lvl = Math.max(1, Math.min(maxLvl, Math.round(Number(parts[ei + 1])) || 1));
        for (const t of ot.players) broadcast({ type: 'enchant_item', id: t.id, name: t.name, enchant: ench, level: lvl });
        adminLog(`${adminSender.name} enchant ${ot.players.map(p => p.name).join(', ')} ${ench} cấp ${lvl}`);
    } else if (cmd === 'defaultgamemode') {
        const mode = (parts[1] || '').toLowerCase();
        if (!['creative', 'survival', 'spectator', 'adventure'].includes(mode)) { denyAdmin(ws, 'Dùng: /defaultgamemode creative|survival|adventure|spectator'); return; }
        serverDefaultGameMode = mode;
        broadcast({ type: 'default_gamemode_set', mode });
        adminLog(`${adminSender.name} đặt chế độ mặc định cho người mới vào: ${mode}`);
    } else if (cmd === 'gamerule') {
        if (!parts[1]) {
            replyChat('Luật trong game: ' + GAME_RULE_NAMES.map(r => `${r} = ${serverGameRules[r]}`).join(', ') + '. (Luật số: spawnRadius, maxEntityCramming, randomTickSpeed nhập số nguyên. freezeDamage/doTraderSpawning đã đăng ký nhưng game chưa có hệ thống nên chưa có tác dụng.)');
            return;
        }
        // So khớp không phân biệt hoa/thường (tên luật camelCase).
        const ruleArg = parts[1].toLowerCase();
        const rule = GAME_RULE_NAMES.find(k => k.toLowerCase() === ruleArg);
        if (!rule) { denyAdmin(ws, `Luật không có. Luật thật trong game: ${GAME_RULE_NAMES.join(', ')}.`); return; }
        if (!parts[2]) { replyChat(`Luật ${rule} = ${serverGameRules[rule]}.`); return; }
        if (rule in GAME_RULE_INT_LIMITS) {
            const n = Math.round(Number(parts[2]));
            if (!Number.isFinite(n)) { denyAdmin(ws, `Dùng: /gamerule ${rule} <số nguyên ${GAME_RULE_INT_LIMITS[rule][0]}–${GAME_RULE_INT_LIMITS[rule][1]}>`); return; }
            const [lo, hi] = GAME_RULE_INT_LIMITS[rule];
            serverGameRules[rule] = Math.max(lo, Math.min(hi, n));
        } else {
            const v = parts[2].toLowerCase();
            if (v !== 'true' && v !== 'false') { denyAdmin(ws, 'Dùng: /gamerule <luật> true|false (luật số thì nhập số nguyên)'); return; }
            serverGameRules[rule] = v === 'true';
        }
        broadcast({ type: 'gamerule_set', rule, value: serverGameRules[rule] });
        if (GAME_RULES_UNSUPPORTED[rule]) replyChat(`⚠ Luật ${rule} đã đổi nhưng game chưa có hệ thống cho luật này nên chưa có tác dụng.`);
        adminLog(`${adminSender.name} đặt luật ${rule} = ${serverGameRules[rule]}`);
    } else if (cmd === 'worldtype') {
        // Vòng 17: /worldtype <loại> [seed] — admin đổi loại thế giới, reset
        // map theo loại mới cho cả phòng (terminal cũng dùng được).
        const t = (parts[1] || '').toLowerCase();
        if (!t) { replyChat(`Loại thế giới hiện tại: ${serverWorld.type} (seed "${serverWorld.seedText || serverWorld.seed.x + ',' + serverWorld.seed.z}"). Các loại: ${WORLD_TYPE_IDS.join(', ')}. Dùng: /worldtype <loại> [seed]`); return; }
        if (!WORLD_TYPE_IDS.includes(t)) { denyAdmin(ws, `Không có loại "${t}". Các loại: ${WORLD_TYPE_IDS.join(', ')}.`); return; }
        const seedText = parts.length > 2 ? parts.slice(2).join(' ') : serverWorld.seedText;
        const seed = seedFromText(seedText);
        const cfg = publicWorldConfig();
        cfg.type = t; cfg.seed = { x: seed.x, z: seed.z }; cfg.seedText = seedText;
        if (applyServerWorld(cfg, adminSender.name)) adminLog(`${adminSender.name} đổi thế giới thành ${t} (seed "${seedText || seed.x + ',' + seed.z}")`);
        else denyAdmin(ws, 'Không đổi được loại thế giới.');
    } else if (cmd === 'setworldspawn') {
        let x = Math.round(adminSender.x), y = Math.round(adminSender.y), z = Math.round(adminSender.z);
        if (parts.length >= 4 && [1, 2, 3].every(i => Number.isFinite(Number(parts[i])))) {
            x = Math.round(Number(parts[1])); y = Math.round(Number(parts[2])); z = Math.round(Number(parts[3]));
        } else if (parts.length > 1) { denyAdmin(ws, 'Dùng: /setworldspawn [x y z]'); return; }
        if (y < 0 || y > 128 || Math.abs(x) > 1000000 || Math.abs(z) > 1000000) { denyAdmin(ws, 'Tọa độ ngoài giới hạn.'); return; }
        serverWorldSpawn = { x, y, z };
        broadcast({ type: 'world_spawn_set', x, y, z });
        adminLog(`${adminSender.name} đặt điểm spawn thế giới: (${x}, ${y}, ${z})`);
    } else if (cmd === 'spawnpoint') {
        // /spawnpoint [người chơi] [x y z] — không ghi tọa độ = vị trí hiện tại của người đó.
        const ot = optionalTargets(1, (a) => a.startsWith('~') || /^-?\d/.test(a));
        if (!ot) return;
        const ci = ot.consumed ? 2 : 1;
        let x, y, z;
        if (parts.length >= ci + 3 && [ci, ci + 1, ci + 2].every(i => Number.isFinite(Number(parts[i])))) {
            x = Math.round(Number(parts[ci])); y = Math.round(Number(parts[ci + 1])); z = Math.round(Number(parts[ci + 2]));
        } else if (parts.length > ci) { denyAdmin(ws, 'Dùng: /spawnpoint [người chơi] [x y z]'); return; }
        else { const t0 = ot.players[0]; x = Math.round(t0.x); y = Math.round(t0.y); z = Math.round(t0.z); }
        if (y < 0 || y > 128 || Math.abs(x) > 1000000 || Math.abs(z) > 1000000) { denyAdmin(ws, 'Tọa độ ngoài giới hạn.'); return; }
        for (const t of ot.players) broadcast({ type: 'spawnpoint_set', id: t.id, name: t.name, x, y, z });
        adminLog(`${adminSender.name} đặt điểm hồi sinh cho ${ot.players.map(p => p.name).join(', ')}: (${x}, ${y}, ${z})`);
    } else if (cmd === 'advancement') {
        // /advancement grant|revoke <người chơi> <tiến bộ|*> (26 tiến bộ).
        const sub = (parts[1] || '').toLowerCase();
        if (sub !== 'grant' && sub !== 'revoke') { denyAdmin(ws, 'Dùng: /advancement grant|revoke <người chơi> <tiến bộ|*>'); return; }
        const who = targets(2, 'Terminal: dùng advancement ' + sub + ' <người chơi> <tiến bộ|*>.');
        if (!who) return;
        const adv = (parts[3] || '').toLowerCase();
        if (adv !== '*' && !ADVANCEMENT_IDS.includes(adv)) { denyAdmin(ws, 'Tiến bộ không có. Dùng * để cấp/thu hồi tất cả (26 tiến bộ).'); return; }
        for (const t of who) broadcast({ type: sub === 'grant' ? 'advancement_grant' : 'advancement_revoke', id: t.id, name: t.name, adv });
        adminLog(`${adminSender.name} advancement ${sub} ${who.map(p => p.name).join(', ')} ${adv}`);
    } else if (cmd === 'recipe') {
        // /recipe give|take <người chơi> <công thức|*> — máy game tự kiểm tra
        // công thức có thật không (server không giữ danh sách công thức).
        const sub = (parts[1] || '').toLowerCase();
        if (sub !== 'give' && sub !== 'take') { denyAdmin(ws, 'Dùng: /recipe give|take <người chơi> <công thức|*>'); return; }
        const who = targets(2, 'Terminal: dùng recipe ' + sub + ' <người chơi> <công thức|*>.');
        if (!who) return;
        const rec = (parts[3] || '').toLowerCase();
        if (!rec) { denyAdmin(ws, 'Dùng: /recipe give|take <người chơi> <công thức|*>'); return; }
        for (const t of who) broadcast({ type: sub === 'give' ? 'recipe_unlock' : 'recipe_lock', id: t.id, name: t.name, recipe: rec });
        adminLog(`${adminSender.name} recipe ${sub} ${who.map(p => p.name).join(', ')} ${rec}`);
    } else if (cmd === 'title') {
        // /title <người chơi> title|subtitle|actionbar|clear <chữ...>
        const ot = optionalTargets(1, (a) => ['title', 'subtitle', 'actionbar', 'clear'].includes(a.toLowerCase()));
        if (!ot) return;
        const ai = ot.consumed ? 2 : 1;
        const action = (parts[ai] || '').toLowerCase();
        if (!['title', 'subtitle', 'actionbar', 'clear'].includes(action)) { denyAdmin(ws, 'Dùng: /title <người chơi> title|subtitle|actionbar|clear <chữ>'); return; }
        const text = parts.slice(ai + 1).join(' ').slice(0, 200);
        if (action !== 'clear' && !text) { denyAdmin(ws, 'Dùng: /title <người chơi> ' + action + ' <chữ>'); return; }
        for (const t of ot.players) broadcast({ type: 'title_show', id: t.id, name: t.name, action, title: action === 'title' ? text : '', subtitle: action === 'subtitle' ? text : '', text });
        adminLog(`${adminSender.name} title ${action} cho ${ot.players.map(p => p.name).join(', ')}: ${text}`);
    } else if (cmd === 'playsound') {
        // /playsound <âm thanh> [người chơi]
        const snd = (parts[1] || '').toLowerCase();
        if (!PLAYABLE_SOUND_NAMES.includes(snd)) { denyAdmin(ws, 'Âm thanh không có: ' + PLAYABLE_SOUND_NAMES.join(', ')); return; }
        const ot = optionalTargets(2, () => false);
        if (!ot) return;
        for (const t of ot.players) broadcast({ type: 'play_sound', id: t.id, name: t.name, sound: snd });
        adminLog(`${adminSender.name} playsound ${snd} cho ${ot.players.map(p => p.name).join(', ')}`);
    } else if (cmd === 'particle') {
        // /particle <loại> <x> <y> <z> [số lượng] — không ghi tọa độ = quanh người gửi.
        // Tọa độ '~' (tương đối, vd ~ ~1 ~) như phía client — '~' = vị trí người gửi.
        const name = (parts[1] || '').toLowerCase().replace(/^minecraft:/, '');
        if (!PARTICLE_NAMES.includes(name)) { denyAdmin(ws, 'Hạt không có: ' + PARTICLE_NAMES.join(', ')); return; }
        let x = Math.round(adminSender.x), y = Math.round(adminSender.y) + 1, z = Math.round(adminSender.z);
        let count = 10;
        if (parts.length >= 5) {
            const cx = resolveCoord(parts[2], adminSender.x), cy = resolveCoord(parts[3], adminSender.y), cz = resolveCoord(parts[4], adminSender.z);
            if (cx === null || cy === null || cz === null) { denyAdmin(ws, 'Dùng: /particle <loại> [x y z] [số lượng]'); return; }
            x = Math.round(cx); y = Math.round(cy); z = Math.round(cz);
            if (parts[5] !== undefined) count = Math.max(1, Math.min(200, Math.round(Number(parts[5])) || 10));
        } else if (parts.length > 2) { denyAdmin(ws, 'Dùng: /particle <loại> [x y z] [số lượng]'); return; }
        broadcast({ type: 'particle_show', particle: name, x, y, z, count });
        adminLog(`${adminSender.name} particle ${name} tại (${x}, ${y}, ${z}) x${count}`);
    } else if (cmd === 'bossbar') {
        const sub = (parts[1] || '').toLowerCase();
        if (sub === 'add') {
            const id = parts[2];
            const name = parts.slice(3).join(' ') || id;
            if (!id) { denyAdmin(ws, 'Dùng: /bossbar add <id> <tên hiển thị>'); return; }
            broadcast({ type: 'admin_fx', fx: 'bossbar', action: 'add', id, name, color: 'red', max: 100, value: 100 });
            replyChat(`Đã tạo thanh boss "${name}" (id: ${id}).`);
            adminLog(`${adminSender.name} bossbar add ${id} "${name}"`);
        } else if (sub === 'set') {
            const id = parts[2], field = (parts[3] || '').toLowerCase();
            if (!id || !['value', 'max', 'name', 'color'].includes(field)) { denyAdmin(ws, 'Dùng: /bossbar set <id> value|max|name|color <giá trị>'); return; }
            const d = { type: 'admin_fx', fx: 'bossbar', action: 'set', id, field };
            if (field === 'value' || field === 'max') {
                d.value = Math.round(Number(parts[4]));
                if (!Number.isFinite(d.value)) { denyAdmin(ws, 'Dùng: /bossbar set <id> ' + field + ' <số>'); return; }
            } else if (field === 'name') d.name = parts.slice(4).join(' ');
            else {
                d.color = (parts[4] || '').toLowerCase();
                if (!['red', 'green', 'blue', 'yellow', 'purple', 'white', 'pink'].includes(d.color)) { denyAdmin(ws, 'Màu không có: red, green, blue, yellow, purple, white, pink.'); return; }
            }
            broadcast(d);
            replyChat(`Thanh boss "${id}": ${field} = ${field === 'name' ? d.name : field === 'color' ? d.color : d.value}.`);
            adminLog(`${adminSender.name} bossbar set ${id} ${field}`);
        } else if (sub === 'remove') {
            const id = parts[2];
            if (!id) { denyAdmin(ws, 'Dùng: /bossbar remove <id>'); return; }
            broadcast({ type: 'admin_fx', fx: 'bossbar', action: 'remove', id });
            replyChat(`Đã xóa thanh boss "${id}".`);
            adminLog(`${adminSender.name} bossbar remove ${id}`);
        } else if (sub === 'list' || sub === 'get') {
            replyChat('Danh sách thanh boss chỉ xem được trong game — gõ /bossbar list trong game.');
            return;
        } else denyAdmin(ws, 'Dùng: /bossbar add|set|remove|list|get <id> ...');
    } else if (cmd === 'attribute') {
        // /attribute [mục tiêu] <thuộc tính> [get|base set <số>|base reset]
        const ATTRS = ['max_health', 'movement_speed', 'attack_damage'];
        let ti = 1, isMob = false, mobType = null, who = null;
        const a1 = (parts[1] || '').toLowerCase();
        if (a1 === 'armor' || a1 === 'luck') { denyAdmin(ws, `Thuộc tính ${a1}: game chưa có hệ thống dùng tới nên chưa hỗ trợ — không bịa số.`); return; }
        if (a1 && !ATTRS.includes(a1)) {
            if (ADMIN_MOBS.includes(a1)) { isMob = true; mobType = a1; ti = 2; }
            else {
                const list = targets(1);
                if (!list) return;
                if (list.length > 1) { denyAdmin(ws, 'Lệnh này chỉ dùng cho 1 người — dùng tên/id thay cho @a.'); return; }
                who = list[0]; ti = 2;
            }
        }
        if (!who && !isMob) who = adminSender;
        const attr = (parts[ti] || '').toLowerCase();
        if (attr === 'armor' || attr === 'luck') { denyAdmin(ws, `Thuộc tính ${attr}: game chưa có hệ thống dùng tới nên chưa hỗ trợ — không bịa số.`); return; }
        if (!ATTRS.includes(attr)) { denyAdmin(ws, 'Thuộc tính dùng được: max_health, movement_speed, attack_damage. Dùng: /attribute [mục tiêu] <thuộc tính> [get|base set <số>|base reset]'); return; }
        const op = (parts[ti + 1] || 'get').toLowerCase();
        if (op === 'get') { denyAdmin(ws, 'Giá trị thuộc tính chỉ xem được trong game — gõ /attribute ... get trong game.'); return; }
        const opName = (parts[ti + 2] || '').toLowerCase();
        let value;
        if (op === 'base' && opName === 'set') {
            value = Number(parts[ti + 3]);
            if (!Number.isFinite(value)) { denyAdmin(ws, 'Dùng: /attribute [mục tiêu] <thuộc tính> base set <số>'); return; }
        } else if (op === 'base' && opName === 'reset') { value = undefined; }
        else { denyAdmin(ws, 'Dùng: /attribute [mục tiêu] <thuộc tính> [get|base set <số>|base reset]'); return; }
        if (isMob) {
            broadcast({ type: 'admin_fx', fx: 'attribute', targetKind: 'mob', type: mobType, x: adminSender.x, y: adminSender.y, z: adminSender.z, attr, op: opName, value });
            replyChat(`Đã ${opName === 'reset' ? 'reset' : 'đặt'} ${attr} của ${mobType} gần bạn${opName === 'set' ? ' = ' + value : ''}.`);
        } else {
            broadcast({ type: 'admin_fx', fx: 'attribute', targetKind: 'player', id: who.id, name: who.name, attr, op: opName, value });
            replyChat(`Đã ${opName === 'reset' ? 'reset' : 'đặt'} ${attr} của ${who.name}${opName === 'set' ? ' = ' + value : ''}.`);
        }
        adminLog(`${adminSender.name} attribute ${attr} ${opName} ${isMob ? mobType : who.name}`);
    } else if (cmd === 'damage') {
        // /damage <mục tiêu> <số> [loại] — người chơi: server trừ hp (đã có
        // player_hit đồng bộ); mob: phát admin_fx cho máy game xử lý.
        let tgt = null, isMob = false, mobType = null;
        const d1 = (parts[1] || '').toLowerCase();
        if (ADMIN_MOBS.includes(d1)) { isMob = true; mobType = d1; }
        else {
            const list = targets(1);
            if (!list) return;
            if (list.length > 1) { denyAdmin(ws, 'Lệnh này chỉ dùng cho 1 người — dùng tên/id thay cho @a.'); return; }
            tgt = list[0];
        }
        const amt = Math.max(0, Math.round(Number(parts[2])) || 0);
        if (!amt) { denyAdmin(ws, 'Dùng: /damage <mục tiêu> <số> [loại] (loại: fire, fall, magic, drown, lightning, void, generic...)'); return; }
        const dtype = (parts[3] || 'generic').toLowerCase();
        if (isMob) {
            broadcast({ type: 'admin_fx', fx: 'damage', targetKind: 'mob', type: mobType, x: adminSender.x, y: adminSender.y, z: adminSender.z, amount: amt, dtype });
            replyChat(`Đã gây ${amt} sát thương (${dtype}) cho ${mobType} gần bạn.`);
        } else {
            damagePlayer(tgt, amt, 0, 0, adminSender.id, adminSender.name);
            replyChat(`Đã gây ${amt} sát thương (${dtype}) cho ${tgt.name}.`);
        }
        adminLog(`${adminSender.name} damage ${isMob ? mobType : tgt.name} ${amt} (${dtype})`);
    } else if (cmd === 'data') {
        const sub = (parts[1] || '').toLowerCase();
        if (sub === 'get' && (parts[2] || '').toLowerCase() === 'block') {
            replyChat('Dữ liệu block chỉ đọc được trong game (máy game đọc thế giới tại chỗ) — gõ /data get block <x> <y> <z> trong game.');
            return;
        }
        if (sub === 'get' && (parts[2] || '').toLowerCase() === 'entity') {
            const t = parts[3] ? target(3) : adminSender;
            if (!t) return;
            replyChat(`${t.name}: máu ${t.hp}/${MAX_HEALTH} · ở (${Math.round(t.x)}, ${Math.round(t.y)}, ${Math.round(t.z)}) · chế độ ${t.gameMode}.`);
            return;
        }
        if (sub === 'set' && (parts[2] || '').toLowerCase() === 'entity') {
            const a3 = (parts[3] || '').toLowerCase();
            if ((parts[4] || '').toLowerCase() !== 'health') { denyAdmin(ws, 'Dùng: /data set entity <mục tiêu> health <số> (chỉ sửa được máu)'); return; }
            const v = Math.round(Number(parts[5]));
            if (!Number.isFinite(v) || v < 0 || v > 1024) { denyAdmin(ws, 'Dùng: /data set entity <mục tiêu> health <số 0-1024>'); return; }
            if (ADMIN_MOBS.includes(a3)) {
                broadcast({ type: 'admin_fx', fx: 'data_health', targetKind: 'mob', type: a3, x: adminSender.x, y: adminSender.y, z: adminSender.z, value: v });
                replyChat(`Đã đặt máu của ${a3} gần bạn = ${v}.`);
                adminLog(`${adminSender.name} data set ${a3} health ${v}`);
                return;
            }
            const t = parts[3] ? target(3) : adminSender;
            if (!t) return;
            t.hp = Math.max(0, Math.min(MAX_HEALTH, v));
            broadcast({ type: 'admin_fx', fx: 'data_health', targetKind: 'player', id: t.id, name: t.name, value: v });
            replyChat(`Đã đặt máu của ${t.name} = ${v}.`);
            adminLog(`${adminSender.name} data set ${t.name} health ${v}`);
            return;
        }
        denyAdmin(ws, 'Dùng: /data get block <x> <y> <z> | /data get entity [người chơi] | /data set entity <người chơi> health <số>');
    } else if (cmd === 'fillbiome') {
        // /fillbiome <x1> <z1> <x2> <z2> <biome> — server chỉ phát, máy game tự đổi biome + tải lại chunk.
        const x1 = Math.round(resolveCoord(parts[1], adminSender.x)), z1 = Math.round(resolveCoord(parts[2], adminSender.z));
        const x2 = Math.round(resolveCoord(parts[3], adminSender.x)), z2 = Math.round(resolveCoord(parts[4], adminSender.z));
        const biome = (parts[5] || '').toLowerCase().replace(/-/g, '_');
        const all = [...A10_BIOMES.overworld, ...A10_BIOMES.nether, ...A10_BIOMES.end];
        if (![x1, z1, x2, z2].every(Number.isFinite) || !all.includes(biome)) {
            denyAdmin(ws, 'Dùng: /fillbiome <x1> <z1> <x2> <z2> <biome> (biome: ' + all.join(', ') + ')');
            return;
        }
        const cols = (Math.abs(x2 - x1) + 1) * (Math.abs(z2 - z1) + 1);
        if (cols > 10000) { denyAdmin(ws, `⛔ Vùng quá lớn: ${cols} cột (tối đa 10000). Chia nhỏ vùng ra!`); return; }
        broadcast({ type: 'admin_fx', fx: 'fillbiome', biome, x1, z1, x2, z2 });
        replyChat(`Đã đổi ${cols} cột thành ${biome} (máy game đang tải lại chunk trong vùng).`);
        adminLog(`${adminSender.name} fillbiome ${cols} cột -> ${biome}`);
    } else if (cmd === 'forceload') {
        const sub = (parts[1] || '').toLowerCase();
        if (sub === 'add') {
            const x = Math.round(resolveCoord(parts[2], adminSender.x)), z = Math.round(resolveCoord(parts[3], adminSender.z));
            if (![x, z].every(Number.isFinite)) { denyAdmin(ws, 'Dùng: /forceload add <x> <z>'); return; }
            const cx = Math.floor(x / 16), cz = Math.floor(z / 16);
            if (serverForcedChunks.has(cx + ',' + cz)) { denyAdmin(ws, `Chunk (${cx}, ${cz}) đã được giữ tải rồi.`); return; }
            if (serverForcedChunks.size >= 16) { denyAdmin(ws, '⛔ Tối đa 16 chunk được giữ tải — xóa bớt bằng /forceload remove.'); return; }
            serverForcedChunks.add(cx + ',' + cz);
            broadcast({ type: 'admin_fx', fx: 'forceload', action: 'add', cx, cz });
            replyChat(`Đã giữ chunk (${cx}, ${cz}) luôn tải.`);
            adminLog(`${adminSender.name} forceload add (${cx}, ${cz})`);
        } else if (sub === 'remove') {
            if ((parts[2] || '').toLowerCase() === 'all') {
                const n = serverForcedChunks.size;
                serverForcedChunks.clear();
                broadcast({ type: 'admin_fx', fx: 'forceload', action: 'remove_all' });
                replyChat(`Đã bỏ giữ ${n} chunk.`);
                return;
            }
            const x = Math.round(resolveCoord(parts[2], adminSender.x)), z = Math.round(resolveCoord(parts[3], adminSender.z));
            if (![x, z].every(Number.isFinite)) { denyAdmin(ws, 'Dùng: /forceload remove <x> <z> | /forceload remove all'); return; }
            const cx = Math.floor(x / 16), cz = Math.floor(z / 16);
            if (!serverForcedChunks.delete(cx + ',' + cz)) { denyAdmin(ws, `Chunk (${cx}, ${cz}) không nằm trong danh sách giữ tải.`); return; }
            broadcast({ type: 'admin_fx', fx: 'forceload', action: 'remove', cx, cz });
            replyChat(`Đã bỏ giữ chunk (${cx}, ${cz}).`);
        } else if (sub === 'query') {
            const x = parts[2] !== undefined ? Math.round(Number(parts[2])) : Math.round(adminSender.x);
            const z = parts[3] !== undefined ? Math.round(Number(parts[3])) : Math.round(adminSender.z);
            if (![x, z].every(Number.isFinite)) { denyAdmin(ws, 'Dùng: /forceload query [x z]'); return; }
            const cx = Math.floor(x / 16), cz = Math.floor(z / 16);
            replyChat(serverForcedChunks.has(cx + ',' + cz) ? `Chunk (${cx}, ${cz}) đang được giữ tải.` : `Chunk (${cx}, ${cz}) KHÔNG được giữ tải.${serverForcedChunks.size ? ' Đang giữ: ' + [...serverForcedChunks].join(' · ') : ''}`);
        } else denyAdmin(ws, 'Dùng: /forceload add <x> <z> | /forceload remove <x> <z>|all | /forceload query [x z]');
    } else if (cmd === 'place') {
        denyAdmin(ws, 'Lệnh /place phải gõ trong game (máy admin tự sinh công trình rồi gửi lên server). Terminal không sinh được công trình vì server không giữ địa hình.');
        return;
    } else if (cmd === 'spreadplayers') {
        // /spreadplayers <x> <z> <khoảng cách> <tầm xa> [người chơi]
        const cx = resolveCoord(parts[1], adminSender.x), cz = resolveCoord(parts[2], adminSender.z);
        const spread = Math.max(0, Math.round(Number(parts[3])) || 0);
        const maxRange = Math.max(1, Math.round(Number(parts[4])) || 100);
        if (![cx, cz].every(Number.isFinite) || parts.length < 5) { denyAdmin(ws, 'Dùng: /spreadplayers <x> <z> <khoảng cách tối thiểu> <tầm xa tối đa> [người chơi]'); return; }
        if (spread > maxRange) { denyAdmin(ws, '⛔ Khoảng cách tối thiểu không được lớn hơn tầm xa tối đa.'); return; }
        let who;
        if (parts[5]) { const list = targets(5); if (!list) return; who = list; }
        else who = Array.from(players.values());
        if (!who.length) { denyAdmin(ws, 'Không có người chơi nào để tản.'); return; }
        const placed = [];
        for (const p of who) {
            let x = cx, z = cz, ok = false;
            for (let tries = 0; tries < 20 && !ok; tries++) {
                const ang = Math.random() * Math.PI * 2;
                const dist = spread + Math.random() * Math.max(0, maxRange - spread);
                x = Math.round(cx + Math.cos(ang) * dist);
                z = Math.round(cz + Math.sin(ang) * dist);
                ok = placed.every(q => Math.hypot(q.x - x, q.z - z) >= spread);
            }
            p.x = x; p.y = 20; p.z = z; // y=20: máy nhận tự hạ cánh an toàn xuống mặt đất
            p.acceptNextMove = true; // Vòng 18: gói move sau dịch chuyển được chấp nhận bất kể tốc độ (landSafelyAt có thể chỉnh vị trí)
            placed.push({ x, z });
            broadcast({ type: 'teleport', id: p.id, name: p.name, x, y: 20, z });
        }
        replyChat(`Đã tản ${who.length} người chơi quanh (${cx}, ${cz}) (cách nhau tối thiểu ${spread} block, xa nhất ${maxRange} block).`);
        adminLog(`${adminSender.name} spreadplayers ${who.length} người quanh (${cx}, ${cz})`);
    } else if (cmd === 'loot') {
        const sub = (parts[1] || '').toLowerCase();
        if (sub === 'list') { replyChat('Bảng loot: ' + LOOT_TABLE_NAMES.join(', ') + '.'); return; }
        if (sub === 'give' || sub === 'spawn') {
            const table = (parts[2] || '').toLowerCase();
            if (!LOOT_TABLE_NAMES.includes(table)) { denyAdmin(ws, 'Bảng loot không có: ' + LOOT_TABLE_NAMES.join(', ')); return; }
            if (sub === 'give') {
                const who = parts[3] ? targets(3) : [adminSender];
                if (!who) return;
                for (const t of who) broadcast({ type: 'admin_fx', fx: 'loot', mode: 'give', table, id: t.id, name: t.name });
                replyChat(`Đã cho ${who.map(p => p.name).join(', ')} loot từ bảng "${table}" (mỗi máy tự quay bảng).`);
                adminLog(`${adminSender.name} loot give ${table} cho ${who.map(p => p.name).join(', ')}`);
            } else {
                let x = Math.round(adminSender.x), y = Math.round(adminSender.y), z = Math.round(adminSender.z);
                if (parts.length >= 6 && [3, 4, 5].every(i => Number.isFinite(Number(parts[i])))) { x = Math.round(Number(parts[3])); y = Math.round(Number(parts[4])); z = Math.round(Number(parts[5])); }
                else if (parts.length > 3) { denyAdmin(ws, 'Dùng: /loot spawn <bảng> [x y z]'); return; }
                broadcast({ type: 'admin_fx', fx: 'loot', mode: 'spawn', table, x, y, z });
                replyChat(`Đã thả loot bảng "${table}" tại (${x}, ${y}, ${z}).`);
                adminLog(`${adminSender.name} loot spawn ${table} tại (${x}, ${y}, ${z})`);
            }
            return;
        }
        denyAdmin(ws, 'Dùng: /loot give <bảng> [người chơi] | /loot spawn <bảng> [x y z] | /loot list');
    } else if (cmd === 'schedule') {
        const sub = (parts[1] || '').toLowerCase();
        if (sub === 'clear') {
            if (parts[2] !== undefined) {
                const id = Math.round(Number(parts[2]));
                const to = serverSchedules.get(id);
                if (!to) { denyAdmin(ws, 'Không có lịch #' + id + ' — đang chờ: ' + ([...serverSchedules.keys()].join(', ') || 'không có')); return; }
                clearTimeout(to); serverSchedules.delete(id);
                replyChat(`Đã hủy lịch #${id}.`);
                return;
            }
            const n = serverSchedules.size;
            for (const to of serverSchedules.values()) clearTimeout(to);
            serverSchedules.clear();
            replyChat(`Đã hủy ${n} lệnh đang chờ.`);
            return;
        }
        const secs = Number(parts[1]);
        if (!Number.isFinite(secs) || secs < 0 || secs > 3600 || parts.length < 3) { denyAdmin(ws, 'Dùng: /schedule <giây 0-3600> <lệnh...> | /schedule clear [id]'); return; }
        const cmdText = parts.slice(2).join(' ');
        if (!cmdText.startsWith('/')) { denyAdmin(ws, 'Lệnh lên lịch phải bắt đầu bằng / (vd: /schedule 10 /say Hello).'); return; }
        const id = ++serverScheduleSeq;
        const senderId = adminSender.id;
        const to = setTimeout(() => {
            serverSchedules.delete(id);
            try {
                if (senderId && !players.get(senderId) && !isTerminal) { console.log(`[schedule] #${id}: người lên lịch đã rời phòng, bỏ qua.`); return; }
                const stillThere = senderId ? players.get(senderId) : null;
                handleAdminCommand(ws, stillThere || adminSender, cmdText);
            } catch (e) { console.log(`[schedule] #${id} lỗi: ${e.message}`); }
        }, Math.max(0, secs) * 1000);
        serverSchedules.set(id, to);
        replyChat(`Đã lên lịch #${id}: sau ${secs} giây chạy "${cmdText}". Hủy bằng /schedule clear ${id}.`);
        adminLog(`${adminSender.name} schedule #${id} sau ${secs}s: ${cmdText}`);
    } else if (cmd === 'trigger') {
        const name = (parts[1] || '').toLowerCase();
        if (name === 'list') { replyChat('Trigger của từng người chỉ xem được trong game — gõ /trigger list trong game.'); return; }
        if (!name) { denyAdmin(ws, 'Dùng: /trigger <tên> [add|set <số>] | /trigger list'); return; }
        if (isTerminal) { denyAdmin(ws, 'Terminal không có trigger — gõ /trigger trong game.'); return; }
        const op = (parts[2] || 'add').toLowerCase();
        if (!['add', 'set', 'get'].includes(op)) { denyAdmin(ws, 'Dùng: /trigger <tên> add|set <số>'); return; }
        const value = Math.round(Number(parts[3])) || 1;
        broadcast({ type: 'admin_fx', fx: 'trigger', id: adminSender.id, name: adminSender.name, triggerName: name, op, value });
        replyChat(`Đã kích hoạt trigger "${name}" cho bạn = ${op === 'get' ? '(xem trong game)' : value}.`);
        adminLog(`${adminSender.name} trigger ${name} ${op} ${value}`);
    } else if (cmd === 'tag') {
        // /tag <mục tiêu> add|remove|list [tag]
        const action = (parts[2] || '').toLowerCase();
        if (!['add', 'remove', 'list'].includes(action)) { denyAdmin(ws, 'Dùng: /tag <mục tiêu> add|remove|list [tag]'); return; }
        const tag = parts[3];
        if (action !== 'list' && !tag) { denyAdmin(ws, 'Dùng: /tag <mục tiêu> ' + action + ' <tag>'); return; }
        const t1 = (parts[1] || '').toLowerCase();
        if (ADMIN_MOBS.includes(t1)) {
            broadcast({ type: 'admin_fx', fx: 'tag', targetKind: 'mob', type: t1, x: adminSender.x, y: adminSender.y, z: adminSender.z, action, tag });
            replyChat(`Đã ${action === 'add' ? 'gắn' : action === 'remove' ? 'gỡ' : 'xem'} tag${tag ? ' "' + tag + '"' : ''} cho ${t1} gần bạn.`);
        } else {
            const list = targets(1);
            if (!list) return;
            if (list.length > 1) { denyAdmin(ws, 'Lệnh này chỉ dùng cho 1 người — dùng tên/id thay cho @a.'); return; }
            const t = list[0];
            broadcast({ type: 'admin_fx', fx: 'tag', targetKind: 'player', id: t.id, name: t.name, action, tag });
            replyChat(`Đã ${action === 'add' ? 'gắn' : action === 'remove' ? 'gỡ' : 'xem'} tag${tag ? ' "' + tag + '"' : ''} cho ${t.name}.`);
        }
        adminLog(`${adminSender.name} tag ${t1} ${action} ${tag || ''}`);
    } else if (cmd === 'item') {
        // /item replace entity <mục tiêu> <ô> with <vật phẩm> [số lượng]
        if ((parts[1] || '').toLowerCase() !== 'replace' || (parts[2] || '').toLowerCase() !== 'entity') { denyAdmin(ws, 'Dùng: /item replace entity <mục tiêu> <ô> with <vật phẩm> [số lượng]'); return; }
        const list = targets(3);
        if (!list) return;
        if (list.length > 1) { denyAdmin(ws, 'Lệnh này chỉ dùng cho 1 người — dùng tên/id thay cho @a.'); return; }
        const t = list[0];
        const slot = (parts[4] || '').toLowerCase();
        if ((parts[5] || '').toLowerCase() !== 'with' || !parts[6]) { denyAdmin(ws, 'Dùng: /item replace entity <mục tiêu> <ô> with <vật phẩm> [số lượng]'); return; }
        if (!/^(hotbar\.[0-8]|offhand|armor\.(helmet|chestplate|leggings|boots)|weapon)$/.test(slot)) { denyAdmin(ws, 'Ô không hợp lệ: hotbar.0-8, offhand, armor.helmet/chestplate/leggings/boots, weapon.'); return; }
        const item = parts[6].toLowerCase().replace(/-/g, '_');
        if (!/^[a-z][a-z0-9_]{0,49}$/.test(item) && !/^\d+$/.test(item)) { denyAdmin(ws, 'Vật phẩm không hợp lệ.'); return; }
        const count = parts[7] !== undefined ? Math.max(1, Math.min(64, Math.round(Number(parts[7])) || 1)) : undefined;
        broadcast({ type: 'admin_fx', fx: 'item', id: t.id, name: t.name, slot, item, count });
        replyChat(`Đã đặt ${item}${count ? ' x' + count : ''} vào ô ${slot} của ${t.name}.`);
        adminLog(`${adminSender.name} item ${t.name} ${slot} ${item}`);
    } else if (cmd === 'ride') {
        const sub = (parts[1] || '').toLowerCase();
        if (sub === 'dismount') {
            const t = parts[2] ? target(2) : adminSender;
            if (!t) return;
            broadcast({ type: 'admin_fx', fx: 'ride', id: t.id, name: t.name, action: 'dismount' });
            replyChat(`Đã cho ${t.name} xuống.`);
            return;
        }
        if (sub === 'mount') {
            const mob = (parts[2] || '').toLowerCase();
            const t = parts[3] ? target(3) : adminSender;
            if (!t) return;
            if (mob && mob !== 'boat' && !ADMIN_MOBS.includes(mob)) { denyAdmin(ws, 'Mob không có: ' + mob); return; }
            broadcast({ type: 'admin_fx', fx: 'ride', id: t.id, name: t.name, action: 'mount', mob: mob || undefined });
            replyChat(`Đã cho ${t.name} cưỡi ${mob || 'con vật gần nhất'}.`);
            adminLog(`${adminSender.name} ride mount ${mob || 'nearest'} cho ${t.name}`);
            return;
        }
        denyAdmin(ws, 'Dùng: /ride mount [mob|boat] [người chơi] | /ride dismount [người chơi]');
    } else if (cmd === 'rotate') {
        // /rotate <yaw> [pitch] | /rotate <người chơi> <yaw> [pitch]
        let yi = 1, t = adminSender;
        if (parts[1] && !/^-?\d/.test(parts[1])) {
            const list = targets(1);
            if (!list) return;
            if (list.length > 1) { denyAdmin(ws, 'Lệnh này chỉ dùng cho 1 người.'); return; }
            t = list[0]; yi = 2;
        }
        const yaw = Number(parts[yi]);
        const pitch = parts[yi + 1] !== undefined ? Number(parts[yi + 1]) : 0;
        if (!Number.isFinite(yaw) || !Number.isFinite(pitch) || Math.abs(pitch) > 90) { denyAdmin(ws, 'Dùng: /rotate <yaw -180..180> [pitch -90..90]'); return; }
        broadcast({ type: 'admin_fx', fx: 'rotate', id: t.id, name: t.name, yaw: ((yaw + 180) % 360 + 360) % 360 - 180, pitch });
        replyChat(`Đã xoay hướng nhìn của ${t.name}: yaw ${yaw}°, pitch ${pitch}°.`);
        adminLog(`${adminSender.name} rotate ${t.name} yaw ${yaw} pitch ${pitch}`);
    } else if (cmd === 'tick') {
        const sub = (parts[1] || '').toLowerCase();
        if (sub === 'query') { replyChat('Tick: đang chạy · tốc độ do từng máy game giữ (mặc định 20 tick/giây) — gõ /tick query trong game để xem máy mình.'); return; }
        if (sub === 'freeze') { broadcast({ type: 'admin_fx', fx: 'tick', action: 'freeze' }); replyChat('Đã đóng băng tick cho cả phòng (quái, ngày/đêm, đói đều đứng yên).'); adminLog(`${adminSender.name} tick freeze`); return; }
        if (sub === 'unfreeze') { broadcast({ type: 'admin_fx', fx: 'tick', action: 'unfreeze' }); replyChat('Tick đã chạy lại cho cả phòng.'); adminLog(`${adminSender.name} tick unfreeze`); return; }
        if (sub === 'rate') {
            const v = Math.round(Number(parts[2]));
            if (!Number.isFinite(v) || v < 1 || v > 100) { denyAdmin(ws, 'Dùng: /tick rate <1-100> (vanilla: 20)'); return; }
            broadcast({ type: 'admin_fx', fx: 'tick', action: 'rate', value: v });
            replyChat(`Tốc độ tick cả phòng: ${v}/giây.`);
            adminLog(`${adminSender.name} tick rate ${v}`);
            return;
        }
        if (sub === 'step') { denyAdmin(ws, '/tick step chỉ dùng trong game khi đã freeze — gõ /tick step trong game.'); return; }
        denyAdmin(ws, 'Dùng: /tick query|freeze|unfreeze|rate <1-100>|step <số tick>');
    } else if (cmd === 'dialog') {
        const sub = (parts[1] || '').toLowerCase();
        if (sub === 'close') {
            const t = parts[2] ? target(2) : adminSender;
            if (!t) return;
            broadcast({ type: 'admin_fx', fx: 'dialog', id: t.id, name: t.name, action: 'close' });
            replyChat(`Đã đóng hộp thoại của ${t.name}.`);
            return;
        }
        if (sub === 'show') {
            // /dialog show [người chơi] <tiêu đề> <nội dung...>
            let ti = 2, t = adminSender;
            const tt = tryTargets(2);
            if (tt && tt.length === 1) { t = tt[0]; ti = 3; }
            const title = parts[ti];
            const text = parts.slice(ti + 1).join(' ');
            if (!title || !text) { denyAdmin(ws, 'Dùng: /dialog show [người chơi] <tiêu đề> <nội dung...> | /dialog close [người chơi]'); return; }
            broadcast({ type: 'admin_fx', fx: 'dialog', id: t.id, name: t.name, action: 'show', title, text });
            replyChat(`Đã hiện hộp thoại "${title}" cho ${t.name}.`);
            adminLog(`${adminSender.name} dialog show cho ${t.name}: ${title}`);
            return;
        }
        denyAdmin(ws, 'Dùng: /dialog show [người chơi] <tiêu đề> <nội dung...> | /dialog close [người chơi]');
    } else if (cmd === 'test') {
        replyChat('Kiểm tra điều kiện chỉ chạy được trong game (máy game đọc thế giới tại chỗ) — gõ /test trong game.');
    } else if (cmd === 'version') {
        replyChat('Minecraft Web Clone v5.0 (Vòng 17) — game web JavaScript/WebGL (Three.js), chơi đơn + chơi mạng local.');
    } else if (cmd === 'reload') {
        replyChat('Tải lại dữ liệu chỉ chạy được trong game — gõ /reload trong game (tải lại cài đặt, luật chơi, công thức).');
    } else if (cmd === 'publish') {
        replyChat('Phòng đã mở chơi mạng — người khác vào cùng địa chỉ server này (cùng WiFi/mạng LAN).');
    } else if (cmd === 'setidletimeout') {
        const m = Math.round(Number(parts[1]));
        if (!Number.isFinite(m) || m < 0 || m > 60) { denyAdmin(ws, 'Dùng: /setidletimeout <phút 0-60> (0 = tắt). AFK theo dõi tại máy từng người — gõ trong game để đặt cho máy mình.'); return; }
        replyChat(`Thời gian chờ AFK là cài đặt tại máy từng người — gõ /setidletimeout ${m} trong game để đặt cho máy mình.`);
    } else if (cmd === 'perf') {
        replyChat('Hiệu năng (FPS/tick/RAM) đo tại máy từng người — gõ /perf trong game.');
    } else if (cmd === 'debug') {
        const v = (parts[1] || '').toLowerCase();
        if (v !== 'on' && v !== 'off' && v !== '') { denyAdmin(ws, 'Dùng: /debug [on|off]'); return; }
        replyChat('Màn hình debug (F3) bật/tắt tại máy từng người — gõ /debug trong game (hoặc bấm F3).');
    } else if (cmd === 'jfr') {
        replyChat('/jfr không áp dụng cho game web — JFR là profiler của Java, game này chạy bằng JavaScript nên không có JFR. Dùng /perf trong game để xem FPS/tick/RAM.');
    } else if (cmd === 'transfer') {
        replyChat('/transfer không áp dụng — game chỉ có 1 server local, không có server khác để chuyển người chơi sang.');
    } else if (cmd === 'return') {
        const code = Math.round(Number(parts[1]));
        if (!Number.isFinite(code)) { denyAdmin(ws, 'Dùng: /return <mã số>'); return; }
        const n = serverSchedules.size;
        for (const to of serverSchedules.values()) clearTimeout(to);
        serverSchedules.clear();
        replyChat(`Đã trả về mã ${code} — dừng chuỗi lệnh hiện tại${n ? ` (đã hủy ${n} lệnh đang lên lịch)` : ''}.`);
    } else if (cmd === 'random') {
        const min = parts[1] !== undefined ? Math.round(Number(parts[1])) : 1;
        const max = parts[2] !== undefined ? Math.round(Number(parts[2])) : 100;
        if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) { denyAdmin(ws, 'Dùng: /random [min] [max]'); return; }
        const v = min + Math.floor(Math.random() * (max - min + 1));
        replyChat(`Số ngẫu nhiên ${min}-${max}: ${v}. (Số này chỉ hiện ở đây — muốn dùng {random} trong lệnh sau thì gõ /random trong game.)`);
    } else if (cmd === 'stop') {
        // /stop trong game (chỉ admin) — tắt server như lệnh stop ở terminal.
        stopServer(`${adminSender.name} (lệnh /stop trong game)`);
    } else if (cmd === 'reset') {
        resetMap(adminSender.name);
    } else {
        denyAdmin(ws, 'Lệnh không rõ: /' + cmd);
    }
}

// Reset map: xóa worldDeltas, báo cho mọi client vẽ lại. Dùng chung cho
// nút RESET trong game, lệnh /reset và lệnh terminal `reset`.
function resetMap(byName) {
    const now = Date.now();
    if (now - lastResetAt < 2000) {
        console.log('[!] Reset quá nhanh, thử lại sau 2 giây.');
        return false;
    }
    lastResetAt = now;
    worldDeltas.clear();
    serverMobs.clear(); // mob theo map — reset thì xóa hết
    commandBlockData.clear(); // lệnh khối lệnh đi theo block — reset map thì xóa hết
    sleepers.clear();
    console.log(`[!] Bản đồ đã được reset bởi ${byName}`);
    broadcast({ type: 'map_reset', byName });
    return true;
}

// Tắt server sạch sẽ (dùng chung cho lệnh terminal `stop` và /stop trong game).
function stopServer(reason) {
    console.log(`[terminal] Đang tắt server (${reason})...`);
    broadcastChat('Server đang tắt. Tạm biệt!');
    for (const c of wss.clients) { try { c.close(); } catch (e) {} }
    wss.close(() => {
        server.close(() => {
            console.log('[terminal] Server đã tắt.');
            process.exit(0);
        });
    });
    setTimeout(() => process.exit(0), 1000);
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
    // Vòng 17 (hardcore): chết là hết — server KHÔNG hồi sinh lại.
    if (serverWorld.hardcore) {
        console.log(`[hardcore] ${targetPlayer.name} đã chết — không hồi sinh (hardcore).`);
        return;
    }
    setTimeout(() => {
        const current = players.get(targetPlayer.id);
        if (!current || current.hp > 0) return;

        current.hp = MAX_HEALTH;
        // Vòng 17: hồi sinh ở điểm spawn của thế giới nếu admin đã đặt (/setworldspawn),
        // không thì mặc định (0, 20, 0).
        current.x = serverWorldSpawn ? serverWorldSpawn.x : 0;
        current.y = serverWorldSpawn ? serverWorldSpawn.y : 20;
        current.z = serverWorldSpawn ? serverWorldSpawn.z : 0;

        broadcast({
            type: 'player_respawn',
            id: current.id,
            name: current.name,
            hp: MAX_HEALTH,
            x: current.x,
            y: current.y,
            z: current.z
        });
    }, 2500);
}

// Vòng 21: giảm sát thương theo giáp — công thức vanilla giống client
// (getArmorReductionFor + enchantProtectionFactor). Trước đây server trừ
// thẳng sát thương gốc khi nổ / PvP nên mặc giáp kim cương vẫn mất máu
// như không mặc. kind 'blast' = vụ nổ (Bảo vệ khỏi nổ), 'generic' = PvP.
function serverArmorReduction(p, damage) {
    const pts = Number(p.armorPts) || 0, tough = Number(p.armorTough) || 0;
    if (pts <= 0) return 0;
    const eff = Math.max(pts / 5, pts - damage / (2 + tough / 4));
    return Math.min(20, eff) / 25;
}
function serverEpfReduction(p, kind) {
    const epf = kind === 'blast' ? (Number(p.epfBlast) || 0) : (Number(p.epfGen) || 0);
    return Math.min(20, epf) * 0.04;
}
function reduceDamageByArmor(p, damage, kind) {
    let d = Math.max(0, Math.round(damage * (1 - serverArmorReduction(p, damage))));
    d = Math.max(0, Math.round(d * (1 - serverEpfReduction(p, kind))));
    return d;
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
        gameMode: p.gameMode || 'survival',
        model: p.model || 'steve', // Vòng 17 (r17-final): Steve/Alex
        skin: p.skin || null // Vòng 17 (r17-final): skin tùy chỉnh (dataURL PNG 64x64, <= ~30KB)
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
        // Mọi người vào đều Sinh tồn như Minecraft thật (kể cả người đầu
        // tiên); admin đổi chế độ bằng /gamemode. Quyền admin vẫn thuộc
        // về người vào đầu tiên.
        isAdmin: isFirstPlayer,
        adminLevel: isFirstPlayer ? 1 : 0,
        gameMode: serverDefaultGameMode,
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
        animals: Array.from(serverMobs.values()),
        timePhase: serverTimePhase,
        dayCount: serverDayCount,
        weather: serverWeatherRaining ? 'rain' : 'clear',
        seed: WORLD_SEED,
        world: publicWorldConfig(), // Vòng 17: cấu hình thế giới của phòng
        worldChecksum: computeWorldChecksum(),
        deltaCount: worldDeltas.size,
        difficulty: serverDifficulty,
        // Vòng 17: luật chơi + chế độ mặc định + điểm spawn + lệnh khối lệnh
        // (để máy mới vào biết đúng luật và đúng lệnh đã lưu).
        gameRules: { ...serverGameRules },
        defaultGameMode: serverDefaultGameMode,
        worldSpawn: serverWorldSpawn,
        commandBlocks: Array.from(commandBlockData.entries()).map(([key, v]) => {
            const [dim, pos] = key.split('|');
            const [x, y, z] = pos.split(',').map(Number);
            return { x, y, z, dimension: dim, command: v.command };
        })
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
                // Tên phải DUY NHẤT: hai HUNG không được tồn tại. Tên trùng
                // thì tự đổi thành HUNG_2, HUNG_3... và báo lại cho client
                // biết tên thật của mình (để HUD/vương miện không nhầm).
                let finalName = raw;
                if (Array.from(players.values()).some(p => p.id !== playerId && p.name.toLowerCase() === finalName.toLowerCase())) {
                    let n = 2;
                    while (Array.from(players.values()).some(p => p.id !== playerId && p.name.toLowerCase() === `${raw}_${n}`.toLowerCase())) n++;
                    finalName = `${raw}_${n}`;
                    ws.send(JSON.stringify({ type: 'name_assigned', name: finalName, requested: raw }));
                    console.log(`[admin] Tên "${raw}" đã có người dùng — ${playerId} đổi thành "${finalName}".`);
                }
                player.name = finalName;
                // Mất kết nối rồi vào lại: trả lại đúng chế độ + admin đã có
                // (bản cũ: id mới, mất admin, ép về Sinh tồn).
                const mem = playerMemory.get(finalName.toLowerCase());
                if (mem) {
                    if (mem.gameMode === 'creative' || mem.gameMode === 'survival' || mem.gameMode === 'spectator') {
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
            // Vòng 17 (r17-final): model Steve/Alex + skin tùy chỉnh (chỉ chuyển tiếp, giới hạn kích thước).
            if (data.model === 'steve' || data.model === 'alex') player.model = data.model;
            if (typeof data.skin === 'string' && data.skin.startsWith('data:image/png;base64,') && data.skin.length <= 30000) player.skin = data.skin;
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
            // Vòng 21: lưu số liệu giáp client gửi kèm (để trừ sát thương nổ/PvP).
            if (Number.isFinite(Number(data.armorPts))) player.armorPts = Math.max(0, Math.min(30, Number(data.armorPts)));
            if (Number.isFinite(Number(data.armorTough))) player.armorTough = Math.max(0, Math.min(30, Number(data.armorTough)));
            if (Number.isFinite(Number(data.epfGen))) player.epfGen = Math.max(0, Math.min(25, Number(data.epfGen)));
            if (Number.isFinite(Number(data.epfBlast))) player.epfBlast = Math.max(0, Math.min(25, Number(data.epfBlast)));

            // Chống speed-hack/dịch chuyển: tốc độ trung bình giữa 2 gói
            // move không được vượt MAX_MOVE_SPEED; nhảy xa > 60 block 1
            // lần thì coi là dịch chuyển qua cổng (chấp nhận), còn nhảy
            // vừa (2-60 block trong 1 gói) mà quá nhanh thì bỏ gói đó.
            // Vị trí theo từng chiều: block đặt ở chiều nào phải được kiểm
            // tầm với theo vị trí người chơi Ở CHIỀU ĐÓ — không thì block
            // đặt xong rồi mới qua cổng (update tới muộn vì hàng đợi 160ms)
            // bị từ chối oan vì server đã lưu vị trí ở chiều mới.
            const moveDim = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : (player.dimension || 'overworld');
            if (!player.posByDim) player.posByDim = {};
            const lastPos = player.posByDim[moveDim] || player;
            const nowMove = Date.now();
            const dtMove = (nowMove - (player.lastMoveAt || nowMove)) / 1000;
            const distMove = Math.hypot(x - lastPos.x, y - lastPos.y, z - lastPos.z);
            // Vòng 18 (T5): gói move đầu tiên sau /tp /spectate /spreadplayers
            // (cờ acceptNextMove) hoặc sau khi đổi chiều được chấp nhận bất kể
            // tốc độ — client có thể chỉnh lại vị trí do landSafelyAt (vd: /tp
            // vào trong núi thì bị đẩy lên mặt đất, lệch hàng chục block). Nếu
            // không chấp nhận, server giữ vị trí cũ (trong núi) và từ chối oan
            // mọi block người chơi đặt gần vị trí thật của mình.
            const teleported = player.acceptNextMove || moveDim !== player.dimension;
            if (teleported) player.acceptNextMove = false;
            if (!teleported && dtMove > 0 && distMove > 60) {
                // Dịch chuyển qua cổng / /tp: chấp nhận vị trí mới.
            } else if (!teleported && dtMove > 0.02 && distMove / dtMove > MAX_MOVE_SPEED) {
                return; // quá nhanh: bỏ gói, giữ vị trí cũ
            }
            player.lastMoveAt = nowMove;
            player.dimension = moveDim;
            player.x = x;
            player.y = y;
            player.z = z;
            player.yaw = yaw;
            player.pitch = pitch;
            player.posByDim[moveDim] = { x, y, z };

            // Server nhẹ: chỉ broadcast vị trí tối đa 10 lần/giây/người,
            // hoặc khi đã di chuyển > 0.5 block (client gửi tới 20Hz).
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
            // Vòng 17: pvp=false thì người chơi không đánh được nhau (server
            // chặn — client có bypass cũng không gây sát thương).
            if (serverGameRules.pvp === false) return;
            const attacker = players.get(playerId);
            const targetPlayer = players.get(Number(data.targetId));
            if (!attacker || !targetPlayer) return;
            if (attacker.hp <= 0 || targetPlayer.hp <= 0) return;
            if (targetPlayer.id === attacker.id) return;
            // Vòng 21: Sáng tạo / Khán giả bất tử với PvP (vanilla) — trước đây
            // đánh người Sáng tạo vẫn trừ máu.
            if (targetPlayer.gameMode === 'creative' || targetPlayer.gameMode === 'spectator') return;

            const now = Date.now();
            if (now - attacker.lastAttackAt < 250) return;

            const dx = targetPlayer.x - attacker.x;
            const dy = targetPlayer.y - attacker.y;
            const dz = targetPlayer.z - attacker.z;
            // PvP vanilla: tầm đánh 3 block, không phải 8 block như bản cũ.
            if (dx * dx + dy * dy + dz * dz > PVP_MAX_RANGE_SQ) return;

            attacker.lastAttackAt = now;

            const knockbackX = Math.max(-1, Math.min(1, Number(data.knockbackX) || 0));
            const knockbackZ = Math.max(-1, Math.min(1, Number(data.knockbackZ) || 0));
            // Sát thương client gửi lên, chặn 1..8 (kiếm netherite ~8).
            // Vòng 21: giáp + Bảo vệ của mục tiêu giảm sát thương PvP (vanilla)
            // — trước đây server trừ thẳng sát thương gốc.
            let damage = Math.max(1, Math.min(PVP_MAX_DAMAGE, Math.round(Number(data.damage)) || 4));
            damage = reduceDamageByArmor(targetPlayer, damage, 'generic');
            damagePlayer(targetPlayer, damage, knockbackX, knockbackZ, attacker.id, attacker.name);
        } else if (data.type === 'block_update') {
            const x = Math.round(Number(data.x));
            const y = Math.round(Number(data.y));
            const z = Math.round(Number(data.z));

            if (![x, y, z].every(Number.isFinite)) return;
            if (x < -1000000 || x > 1000000 || z < -1000000 || z > 1000000 || y < 0 || y > 128) return;

            if (data.action !== 'break' && data.action !== 'place') return;

            const dimension = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : 'overworld';
            // Kiểm tầm với theo vị trí người chơi Ở CHIỀU CỦA BLOCK (xem
            // move handler: posByDim) — update đặt trước khi qua cổng có
            // thể tới muộn, lúc đó vị trí hiện tại đã ở chiều khác.
            const reachPos = (player.posByDim && player.posByDim[dimension]) || player;
            // Báo lại cho client biết block nào bị từ chối để nó chỉ hoàn tác
            // đúng ô đó (trước đây server lặng lẽ bỏ qua nên checksum lệch rồi
            // resync xóa cả công trình).
            const denyBlock = (reason) => { if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'block_reject', x, y, z, dimension, action: data.action, reason })); };
            // Anti-grief: giới hạn tốc độ phá (tối đa 1 lần / 300ms) + tầm với + block không phá được.
            if (data.action === 'break') {
                const now = Date.now();
                if (now - (player.lastBreakAt || 0) < 300) return denyBlock('Phá quá nhanh (tối đa 1 lần / 300ms).');
                const brokenType = Math.round(Number(data.blockType));
                if (UNBREAKABLE_TYPES.includes(brokenType)) return denyBlock('Block này không phá được.');
                // Vòng 17: khối kỹ thuật (barrier/khối lệnh/khối ánh sáng/
                // khối cấu trúc/jigsaw) chỉ phá được ở Sáng tạo.
                if (SURVIVAL_UNBREAKABLE_TYPES.includes(brokenType) && player.gameMode !== 'creative') return denyBlock('Block kỹ thuật chỉ phá được ở Sáng tạo.');
                // Vòng 17: khán giả không phá/đặt block được.
                if (player.gameMode === 'spectator') return denyBlock('Khán giả không phá/đặt block được.');
                if (y < 1) return denyBlock('Tầng bedrock không phá được.'); // tầng bedrock không phá được
                const dx = x - reachPos.x, dy = y - reachPos.y, dz = z - reachPos.z;
                if (dx * dx + dy * dy + dz * dz > PLACE_REACH_SQ) return denyBlock('Ngoài tầm với (6 ô).'); // quá tầm với (6 ô)
                player.lastBreakAt = now;
            }

            let blockType = 0;
            if (data.action === 'place') {
                const now = Date.now();
                if (now - (player.lastPlaceAt || 0) < 150) return denyBlock('Đặt quá nhanh (tối đa ~6 lần/giây).'); // đặt tối đa ~6 lần/giây
                const dx = x - reachPos.x, dy = y - reachPos.y, dz = z - reachPos.z;
                if (dx * dx + dy * dy + dz * dz > PLACE_REACH_SQ) return denyBlock('Ngoài tầm với (6 ô).'); // quá tầm với (6 ô)
                player.lastPlaceAt = now;
                blockType = Math.round(Number(data.blockType));
                // Block không hợp lệ thì TỪ CHỐI, không lặng lẽ biến thành đất như bản cũ.
                if (!Number.isFinite(blockType) || blockType < 1 || blockType > MAX_BLOCK_TYPE) {
                    denyAdmin(ws, `Block không hợp lệ (ID 1-${MAX_BLOCK_TYPE}).`);
                    return denyBlock('Block không hợp lệ.');
                }
                // Chỉ admin được đặt block cổng (tránh client giả tạo cổng bừa bãi).
                if ([1001, 1002, 1003].includes(blockType) && player && !player.isAdmin) {
                    denyAdmin(ws, 'Chỉ admin mới được đặt block cổng.');
                    return denyBlock('Chỉ admin mới được đặt block cổng.');
                }
                // Vòng 17: khối kỹ thuật chỉ lấy bằng lệnh (barrier/khối lệnh/
                // khối ánh sáng/khối cấu trúc/jigsaw) — chỉ admin mới được đặt.
                if (blockType >= 994 && blockType <= 1000 && player && !player.isAdmin) {
                    denyAdmin(ws, 'Chỉ admin mới được đặt khối kỹ thuật (barrier, khối lệnh...).');
                    return denyBlock('Chỉ admin mới được đặt khối kỹ thuật.');
                }
                // Vòng 17: khán giả không phá/đặt block được.
                if (player.gameMode === 'spectator') return denyBlock('Khán giả không phá/đặt block được.');
            }
            player.dimension = dimension; // nhớ chiều hiện tại của người chơi (để TNT chỉ nổ trúng người cùng chiều)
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
            // TNT chỉ nổ đúng chiều của nó (bản cũ hard-code Overworld nên
            // nổ ở Nether/End lại xóa block Overworld). Chiều lấy từ client,
            // kiểm tra hợp lệ; mặc định overworld.
            const tntDim = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : 'overworld';

            // Vòng 17: loại nổ quyết định power — server TỰ tra power từ
            // kind (không tin power client gửi) để tính đúng sát thương
            // vanilla và phát đúng hiệu ứng cho các máy khác.
            // Vòng 17: mobGriefing=false — vụ nổ do QUÁI gây ra (creeper,
            // cầu lửa ghast) KHÔNG phá block (vẫn gây sát thương). TNT/
            // giường/tinh thể do người chơi gây ra vẫn phá block.
            const kind = ['tnt', 'creeper', 'bed', 'crystal', 'ghast'].includes(data.kind) ? data.kind : 'tnt';
            const power = { tnt: 4, creeper: 3, bed: 5, crystal: 6, ghast: 4 }[kind];
            const kindName = { tnt: 'TNT', creeper: 'Creeper', bed: 'Giường', crystal: 'Tinh thể End', ghast: 'Cầu lửa Ghast' }[kind];
            const griefBlocked = !serverGameRules.mobGriefing && (kind === 'creeper' || kind === 'ghast');

            const cleaned = [];
            const seen = new Set();
            if (!griefBlocked && Array.isArray(data.blocks)) {
                for (const block of data.blocks.slice(0, 512)) {
                    if (!Array.isArray(block) || block.length < 3) continue;
                    const bx = Math.round(Number(block[0]));
                    const by = Math.round(Number(block[1]));
                    const bz = Math.round(Number(block[2]));
                    if (![bx, by, bz].every(Number.isFinite)) continue;
                    if (bx < -1000000 || bx > 1000000 || bz < -1000000 || bz > 1000000) continue;
                    if (by < 0 || by > 128) continue;
                    // 1) Chỉ phá block trong bán kính nổ quanh tâm TNT (~6 ô):
                    //    client không được gửi cả danh sách block xa tùy ý.
                    const ddx = bx - x, ddy = by - y, ddz = bz - z;
                    if (ddx * ddx + ddy * ddy + ddz * ddz > 42) continue;
                    // 2) Không phá được block không phá được (bedrock/cổng,
                    //    tầng y<1).
                    //    Vòng 17: TNT cũng không phá được khối kỹ thuật
                    //    (barrier/khối lệnh/khối ánh sáng/khối cấu trúc/jigsaw).
                    const btype = Math.round(Number(block[3]));
                    if (BLAST_IMMUNE_TYPES.includes(btype)) continue;
                    if (by < 1) continue;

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
                kind,
                power,
                by: playerId
            });

            for (const targetPlayer of players.values()) {
                if (targetPlayer.hp <= 0) continue;
                if ((targetPlayer.dimension || 'overworld') !== tntDim) continue; // TNT chỉ nổ trúng người cùng chiều
                // Vòng 21: Sáng tạo / Khán giả bất tử với vụ nổ (vanilla) —
                // trước đây nổ TNT cạnh người Sáng tạo vẫn trừ máu.
                if (targetPlayer.gameMode === 'creative' || targetPlayer.gameMode === 'spectator') continue;
                const dx = targetPlayer.x - x;
                // Vòng 17: client gửi y = MẮT, sát thương vanilla đo từ
                // CHÂN (mắt - 1.7) tới tâm nổ.
                const dy = (targetPlayer.y - 1.7) - y;
                const dz = targetPlayer.z - z;
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                if (dist > power) continue;

                // Công thức vanilla: damage = floor(((impact^2+impact)/2)*7*power+1).
                const impact = Math.max(0, 1 - dist / power);
                let damage = Math.floor(((impact * impact + impact) / 2) * 7 * power + 1);
                // Vòng 21: giáp + Bảo vệ khỏi nổ của mục tiêu giảm sát thương
                // (vanilla) — trước đây server trừ thẳng sát thương gốc.
                damage = reduceDamageByArmor(targetPlayer, damage, 'blast');
                const len = Math.hypot(dx, dz) || 1;
                damagePlayer(targetPlayer, damage, dx / len, dz / len, 0, kindName);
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
        } else if (data.type === 'set_world') {
            // Vòng 17: cấu hình thế giới từ panel tạo map của client.
            // - Phòng chưa có ai khác (chỉ mình): người vào đầu tiên là chủ
            //   phòng, cấu hình của họ thành map chung.
            // - Đã có người: chỉ admin mới đổi được (kèm force) — người vào
            //   sau chơi cùng map hiện tại, cấu hình của họ bị bỏ qua.
            const w = data.world;
            if (!w || typeof w !== 'object') return;
            const alone = players.size <= 1;
            const force = !!data.force;
            if (!alone && !(player.isAdmin && force)) {
                // Không phải chủ phòng: gửi lại cấu hình hiện tại để máy đó
                // chơi đúng map chung (tránh lệch seed/loại).
                ws.send(JSON.stringify({ type: 'world_changed', world: publicWorldConfig(), difficulty: serverDifficulty, byName: 'server' }));
                return;
            }
            if (!applyServerWorld(w, player ? player.name : `Player ${playerId}`)) {
                denyAdmin(ws, 'Cấu hình thế giới không hợp lệ.');
            }
        } else if (data.type === 'admin_command') {
            // Vòng 17: lệnh do KHỐI LỆNH chạy thì gửi kèm vị trí khối (fromBlock)
            // để @p tính người gần khối nhất, không phải gần người gửi.
            handleAdminCommand(ws, player, data.command, data.fromBlock || null);
        } else if (data.type === 'admin_fill') {
            // Vòng 17: /fill từ máy admin — máy đó đã lấp ở local trước rồi;
            // server kiểm tra lại rồi ghi delta + phát cho các máy còn lại.
            if (!player.isAdmin) { denyAdmin(ws, 'Chỉ admin mới được /fill.'); return; }
            const x1 = Math.round(Number(data.x1)), y1 = Math.round(Number(data.y1)), z1 = Math.round(Number(data.z1));
            const x2 = Math.round(Number(data.x2)), y2 = Math.round(Number(data.y2)), z2 = Math.round(Number(data.z2));
            const blockType = Math.round(Number(data.blockType));
            const dim = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : 'overworld';
            if (![x1, y1, z1, x2, y2, z2, blockType].every(Number.isFinite) || blockType < 1 || blockType > MAX_BLOCK_TYPE) return;
            if ([y1, y2].some(y => y < 0 || y > 128)) return;
            const count = (Math.abs(x2 - x1) + 1) * (Math.abs(y2 - y1) + 1) * (Math.abs(z2 - z1) + 1);
            if (count > 32768) { denyAdmin(ws, `⛔ Vùng /fill quá lớn: ${count} block (tối đa 32768).`); return; }
            for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) for (let z = Math.min(z1, z2); z <= Math.max(z1, z2); z++) {
                worldDeltas.set(`${dim}|${x},${y},${z}`, { action: 'place', x, y, z, blockType, dimension: dim });
            }
            broadcast({ type: 'fill', x1, y1, z1, x2, y2, z2, blockType, lightLevel: data.lightLevel, dimension: dim }, ws);
            console.log(`[admin] ${player.name} fill ${count} block ${blockType} ở ${dim}`);
        } else if (data.type === 'admin_region') {
            // Vòng 17: /clone hoặc nạp cấu trúc từ máy admin — máy đó đã đặt
            // ở local trước rồi; server kiểm tra lại rồi phát cho các máy còn lại.
            if (!player.isAdmin) { denyAdmin(ws, 'Chỉ admin mới được /clone hoặc nạp cấu trúc.'); return; }
            if (!Array.isArray(data.blocks) || data.blocks.length > 32768) { denyAdmin(ws, 'Vùng quá lớn (tối đa 32768 block).'); return; }
            const dim = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : 'overworld';
            const cleaned = [];
            for (const b of data.blocks) {
                if (!Array.isArray(b) || b.length < 4) continue;
                const x = Math.round(Number(b[0])), y = Math.round(Number(b[1])), z = Math.round(Number(b[2]));
                const t = Math.round(Number(b[3]));
                if (![x, y, z, t].every(Number.isFinite) || t < 0 || t > MAX_BLOCK_TYPE) continue;
                if (y < 0 || y > 128 || Math.abs(x) > 1000000 || Math.abs(z) > 1000000) continue;
                worldDeltas.set(`${dim}|${x},${y},${z}`, { action: t === 0 ? 'break' : 'place', x, y, z, blockType: t, dimension: dim });
                cleaned.push([x, y, z, t]);
            }
            broadcast({ type: 'region_set', dimension: dim, blocks: cleaned }, ws);
            console.log(`[admin] ${player.name} đặt vùng ${cleaned.length} block ở ${dim}`);
        } else if (data.type === 'command_block_set') {
            // Vòng 17: lưu lệnh khối lệnh — server giữ bản chuẩn, phát cho cả phòng.
            if (!player.isAdmin) { denyAdmin(ws, 'Chỉ admin mới được sửa lệnh trong khối lệnh.'); return; }
            const x = Math.round(Number(data.x)), y = Math.round(Number(data.y)), z = Math.round(Number(data.z));
            const dim = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : 'overworld';
            const cmd = String(data.command || '').slice(0, 200);
            if (![x, y, z].every(Number.isFinite) || y < 0 || y > 128) return;
            commandBlockData.set(`${dim}|${x},${y},${z}`, { command: cmd });
            broadcast({ type: 'command_block_set', x, y, z, dimension: dim, command: cmd }, ws);
            console.log(`[admin] ${player.name} lưu lệnh khối lệnh tại (${x}, ${y}, ${z}) ${dim}: ${cmd}`);
        } else if (data.type === 'structure_save') {
            // Vòng 17: lưu cấu trúc theo tên — server giữ, máy nào cũng nạp được.
            if (!player.isAdmin) { denyAdmin(ws, 'Chỉ admin mới được lưu cấu trúc.'); return; }
            const name = String(data.name || '').trim();
            if (!/^[A-Za-z0-9_-]{1,32}$/.test(name)) return;
            if (!Array.isArray(data.size) || data.size.length !== 3 || data.size.some(v => !Number.isFinite(Number(v)) || Number(v) < 1 || Number(v) > 48)) return;
            if (!Array.isArray(data.blocks) || data.blocks.length > 32768) return;
            const size = data.size.map(v => Math.round(Number(v)));
            const blocks = [];
            for (const b of data.blocks) {
                if (!Array.isArray(b) || b.length < 4) continue;
                const dx = Math.round(Number(b[0])), dy = Math.round(Number(b[1])), dz = Math.round(Number(b[2]));
                const t = Math.round(Number(b[3]));
                if (![dx, dy, dz, t].every(Number.isFinite) || t < 1 || t > MAX_BLOCK_TYPE) continue;
                if (dx < 0 || dy < 0 || dz < 0 || dx >= size[0] || dy >= size[1] || dz >= size[2]) continue;
                blocks.push([dx, dy, dz, t]);
            }
            structures.set(name, { size, blocks });
            console.log(`[admin] ${player.name} lưu cấu trúc "${name}" (${size.join('x')}, ${blocks.length} block)`);
        } else if (data.type === 'structure_request') {
            // Vòng 17: xin cấu trúc theo tên — server trả riêng cho người hỏi.
            const name = String(data.name || '').trim();
            const s = structures.get(name);
            if (!s) { denyAdmin(ws, `Chưa có cấu trúc tên "${name}" trên server.`); return; }
            ws.send(JSON.stringify({ type: 'structure_data', name, size: s.size, blocks: s.blocks }));
        } else if (data.type === 'sleep_request') {
            // Ngủ qua đêm: chỉ được khi trời đang tối; cần ĐA SỐ người đang
            // online cùng ngủ (vanilla: mọi người phải ngủ) mới nhảy tới
            // sáng — không phải 1 người ngủ là cả phòng sáng như bản cũ.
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
            if (nowChat - (player.lastChatAt || 0) < 700) return; // chống spam chat
            player.lastChatAt = nowChat;
            broadcast({ type: 'chat', from: player ? player.name : 'Player', text });
        } else if (data.type === 'player_died') {
            // Vòng 17 (r17-final-2): relay tin chết kiểu vanilla cho cả phòng (trừ người gửi — máy họ đã hiện).
            broadcast({ type: 'player_died', id: player.id, name: player.name, reason: String(data.reason || '').slice(0, 100) }, ws);
        } else if (data.type === 'advancement') {
            // Vòng 17 (r17-final-2): relay tin thành tựu cho cả phòng (trừ người gửi).
            broadcast({ type: 'advancement', id: player.id, name: player.name, advId: String(data.advId || '').slice(0, 100), advName: String(data.advName || '').slice(0, 100) }, ws);
        } else if (data.type === 'resync_request') {
            // Client thấy checksum lệch: gửi lại toàn bộ delta để hội tụ.
            const nowRs = Date.now();
            if (nowRs - (player.lastResyncAt || 0) < 10000) return;
            player.lastResyncAt = nowRs;
            ws.send(JSON.stringify({
                type: 'world_state',
                worldDeltas: Array.from(worldDeltas.values()),
                animals: Array.from(serverMobs.values()),
                worldChecksum: computeWorldChecksum(),
                deltaCount: worldDeltas.size,
                // Vòng 17: resync cũng gửi kèm luật + lệnh khối lệnh (để máy
                // mới resync không mất luật/lệnh đã lưu).
                gameRules: { ...serverGameRules },
                commandBlocks: Array.from(commandBlockData.entries()).map(([key, v]) => {
                    const [dim, pos] = key.split('|');
                    const [x, y, z] = pos.split(',').map(Number);
                    return { x, y, z, dimension: dim, command: v.command };
                })
            }));
            console.log(`[sync] Resync cho ${player.name} (#${playerId}): ${worldDeltas.size} delta.`);
        } else if (data.type === 'animal_spawn' || data.type === 'animal_damage' || data.type === 'animal_remove') {
            // Đồng bộ mob: CHỈ client admin (host) mới được mô phỏng mob
            // (spawn/AI) và phát sự kiện; các client khác áp dụng theo.
            // Server chỉ chuyển tiếp (không tự mô phỏng mob — nhẹ).
            if (!player.isAdmin) return;
            const id = Math.round(Number(data.id));
            if (!Number.isFinite(id) || id < 0) return;
            if (data.type === 'animal_spawn') {
                const mob = String(data.mob || '').toLowerCase();
                if (!ADMIN_MOBS.includes(mob)) return;
                const sx = Number(data.x), sy = Number(data.y), sz = Number(data.z);
                if (![sx, sy, sz].every(Number.isFinite)) return;
                if (Math.abs(sx) > 1000000 || Math.abs(sz) > 1000000 || sy < -128 || sy > 512) return;
                // Vòng 18: nhớ mob để máy mới vào thấy mob cũ (init/resync gửi kèm);
                // đồng bộ cả chiều + nghề dân làng + cỡ slime (bản cũ làm rơi 3 trường này).
                const dim = ['overworld', 'nether', 'end'].includes(data.dimension) ? data.dimension : (player.dimension || 'overworld');
                const prof = typeof data.profession === 'string' ? data.profession.slice(0, 40) : undefined;
                const slimeSize = Number.isFinite(Number(data.slimeSize)) ? Number(data.slimeSize) : undefined;
                serverMobs.set(id, { id, mob, x: sx, y: sy, z: sz, dimension: dim, profession: prof, slimeSize });
                broadcast({ type: 'animal_spawn', id, mob, x: sx, y: sy, z: sz, dimension: dim, profession: prof, slimeSize, by: playerId }, ws);
            } else if (data.type === 'animal_damage') {
                const dmg = Math.max(0, Math.min(20, Math.round(Number(data.amount)) || 0));
                broadcast({ type: 'animal_damage', id, amount: dmg, by: playerId }, ws);
            } else {
                serverMobs.delete(id);
                broadcast({ type: 'animal_remove', id, by: playerId }, ws);
            }
        } else if (data.type === 'animal_profession') {
            // Vòng 18: nghề dân làng đổi sau khi spawn — cập nhật sổ mob + báo các máy khác.
            if (!player.isAdmin) return;
            const pid = Math.round(Number(data.id));
            const prof = typeof data.profession === 'string' ? data.profession.slice(0, 40) : undefined;
            if (!Number.isFinite(pid) || pid < 0) return;
            const rec = serverMobs.get(pid);
            if (rec) rec.profession = prof;
            broadcast({ type: 'animal_profession', id: pid, profession: prof, by: playerId }, ws);
        } else if (data.type === 'ping') {
            ws.send(JSON.stringify({ type: 'pong', t: data.t }));
        }
    });

    ws.on('close', () => {
        const wasAdmin = playerState.isAdmin;
        // Ghi nhớ để vào lại vẫn là admin / đúng chế độ cũ.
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
            // Báo cho MỌI client biết ai là admin mới để vương miện 👑 chỉ
            // hiện đúng 1 người (kể cả khi có 2 người trùng tên).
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

// 3. Lệnh gõ trong terminal (chỉ người mở server gõ được, không cần vào game).
//    Chạy qua đúng hàm handleAdminCommand như lệnh /... trong game, nên mọi
//    kiểm tra quyền / tham số / tên trùng đều giống hệt nhau. Người chơi
//    phân giải theo id trước, rồi tên duy nhất; tên trùng -> liệt kê và từ chối.
//    Map chỉ lưu trong RAM (worldDeltas) nên reset = xóa worldDeltas rồi báo
//    cho mọi client vẽ lại map mới, giống hệt nút RESET trong game.
const readline = require('readline');
const TERMINAL_HELP = [
    '[terminal] Lệnh server:',
    '  help                              - xem danh sách lệnh này',
    '  list                              - liệt kê ai đang online (id + tên + admin + chế độ)',
    '  say <tin nhắn>                    - gửi tin nhắn chat tới cả phòng',
    '  msg <người chơi> <tin nhắn>       - nhắn riêng 1 người',
    '  gamemode <creative|survival|adventure|spectator> <người chơi> - đổi chế độ chơi',
    '  give <người chơi> <blockId|vật phẩm> [số lượng] - cho block (ID 1-1519) hoặc vật phẩm (spawn_egg_pig, potion_strength...)',
    '  tp <người chơi> <x> <y> <z>       - dịch chuyển người chơi tới tọa độ',
    '  tp <người chơi> <người chơi>      - dịch chuyển người chơi tới chỗ người khác',
    '  kick <người chơi> [lý do]         - đuổi người chơi khỏi phòng',
    '  ban <người chơi>                  - ban tên người chơi (không cho vào lại)',
    '  pardon <tên>                      - gỡ ban cho tên đó',
    '  time <set|day|noon|night|midnight> - đổi thời gian',
    '  weather <clear|rain|thunder>      - đổi thời tiết',
    '  spawn <quái> | summon <quái> [x y z] - spawn quái',
    '  clearmobs                         - xóa hết quái/vật',
    '  heal <người chơi>                 - hồi đầy máu',
    '  kill <người chơi>                 - giết người chơi',
    '  fill <x1> <y1> <z1> <x2> <y2> <z2> <blockId> - lấp đầy hình hộp (tối đa 32768)',
    '  setblock <x> <y> <z> <blockId>    - đặt 1 block',
    '  clear <người chơi> [vật phẩm] [số lượng] - xóa đồ trong kho',
    '  xp add|set <người chơi> <số>[L]   - cộng/đặt XP (L = cấp)',
    '  effect give <người chơi> <hiệu ứng> [giây] [cấp] - cho hiệu ứng',
    '  effect clear <người chơi> [hiệu ứng] - xóa hiệu ứng',
    '  enchant <người chơi> <phù phép> [cấp] - phù phép đồ đang cầm',
    '  difficulty <peaceful|easy|normal|hard> - đổi độ khó',
    '  defaultgamemode <creative|survival|adventure|spectator> - chế độ mặc định người mới vào',
    '  bossbar / attribute / damage / data / fillbiome / forceload / place (gõ trong game) / spreadplayers / loot / schedule / trigger / tag / item / ride / rotate / tick / random / return / dialog / test / version / reload / publish / setidletimeout / perf / debug / jfr / transfer - lệnh mới Vòng 17 (gõ /help trong game để xem cú pháp)',
    '  gamerule [luật] [true|false|số]  - xem/đổi luật (29 luật: keepInventory, doDaylightCycle, doMobSpawning, mobGriefing, doFireTick, naturalRegeneration, pvp, spawnRadius, randomTickSpeed...; luật số nhập số nguyên)',
    '  worldtype <loại> [seed]           - đổi loại thế giới (default, superflat, water, large_biomes, amplified, caves) + reset map',
    '  setworldspawn [x y z]             - đặt điểm spawn của thế giới',
    '  spawnpoint <người chơi> [x y z]   - đặt điểm hồi sinh riêng',
    '  advancement grant|revoke <người chơi> <tiến bộ|*> - cấp/thu hồi tiến bộ',
    '  recipe give|take <người chơi> <công thức|*> - mở/khóa công thức',
    '  title <người chơi> title|subtitle|actionbar|clear <chữ> - hiện chữ lớn',
    '  playsound <âm thanh> [người chơi] - phát âm thanh',
    '  particle <loại> [x y z] [số lượng] - tạo hạt hiệu ứng',
    '  spectate [người chơi]             - vào chế độ khán giả',
    '  op <người chơi>                   - [CHỈ TERMINAL] cấp quyền admin trong game',
    '  deop <người chơi>                 - [CHỈ TERMINAL] thu hồi quyền admin trong game',
    '  mute <người chơi>                 - cấm chat người chơi',
    '  unmute <người chơi>               - bỏ cấm chat',
    '  reset                             - reset map cho cả phòng',
    '  stop                              - tắt server sạch sẽ',
    '  (người chơi = id #số, hoặc tên — tên trùng 2+ người thì phải dùng id; @s = mình, @p = gần nhất, @a = tất cả)',
    '  (lệnh /clone phải gõ trong game — terminal không tính được vùng nguồn)'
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
        stopServer('Terminal');
    } else if (cmd === 'reset') {
        resetMap('Terminal');
    } else if (['gamemode', 'give', 'tp', 'kick', 'ban', 'pardon', 'time', 'weather',
        'spawn', 'summon', 'clearmobs', 'heal', 'kill', 'op', 'deop', 'difficulty', 'mute', 'unmute',
        'fill', 'setblock', 'clear', 'xp', 'effect', 'enchant', 'defaultgamemode', 'gamerule',
        'worldtype', 'setworldspawn', 'spawnpoint', 'advancement', 'recipe', 'title', 'playsound', 'particle',
        'spectate', 'msg', 'tell', 'w', 'me', 'say', 'list', 'seed', 'help', 'locate', 'clone',
        'bossbar', 'attribute', 'damage', 'data', 'fillbiome', 'forceload', 'place', 'spreadplayers',
        'loot', 'schedule', 'trigger', 'tag', 'item', 'ride', 'rotate', 'tick', 'random', 'return',
        'dialog', 'test', 'version', 'reload', 'publish', 'setidletimeout', 'perf', 'debug', 'jfr', 'transfer'].includes(cmd)) {
        // Cùng hàm xử lý lệnh admin trong game (sender = null = terminal).
        handleAdminCommand(null, null, raw);
    } else {
        console.log(`[terminal] Không hiểu lệnh "${cmd}". Gõ help để xem lệnh.`);
    }
});
