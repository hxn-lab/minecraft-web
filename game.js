




const BLOCK_SIZE = 1;
const CHUNK_SIZE = 16;
const TRAVEL_LIMIT = 2000; 
let RENDER_DISTANCE = 2; 
const MAX_WORLD_HEIGHT = 128; 
const WATER_LEVEL = 44; 
const GRAVITY = 28;
const JUMP_FORCE = 8.4; 
const WALK_SPEED = 4.3; 
const SPRINT_SPEED = 5.6; 
const FLY_SPEED = 14;
const PLAYER_HEIGHT = 1.7;
const MAX_HEALTH = 20;
const BLOCK_REACH = 4.5; 
const PLAYER_REACH = 3.0; 
const TNT_FUSE_MS = 4000; 
const TNT_RADIUS = 3.2;
const TNT_DAMAGE_RADIUS = 5;
const DAY_CYCLE_SECONDS = 1200; 
const DAY_START_PHASE = 0.22;
let dayPhase = DAY_START_PHASE;

const BLOCK_TYPES = {
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    WOOD: 4,
    LEAVES: 5,
    BRICK: 6,
    SAND: 7,
    GLASS: 8,
    TNT: 9,
    COBBLESTONE: 10,
    PLANKS: 11,
    OBSIDIAN: 12,
    COAL_ORE: 13,
    IRON_ORE: 14,
    GOLD_ORE: 15,
    DIAMOND_ORE: 16,
    SNOW: 17,
    ICE: 18,
    GLOWSTONE: 19,
    CRAFTING_TABLE: 20,
    TORCH: 21,
    LANTERN: 22,
    PUMPKIN: 23,
    MELON: 24,
    HAY: 25,
    BOOKSHELF: 26,
    WOOL: 27,
    MOSSY_COBBLESTONE: 28,
    CAMPFIRE: 29,
    BED: 30,
    WATER: 31,
    LAVA: 32,
    CACTUS: 33,
    NETHERRACK: 34,
    SOUL_SAND: 35,
    SOUL_SOIL: 36,
    NETHER_BRICKS: 37,
    NETHER_QUARTZ_ORE: 38,
    BASALT: 39,
    BLACKSTONE: 40,
    CRIMSON_STEM: 41,
    WARPED_STEM: 42,
    CRIMSON_NYLIUM: 43,
    WARPED_NYLIUM: 44,
    MAGMA_BLOCK: 45,
    END_STONE: 46,
    END_STONE_BRICKS: 47,
    PURPUR_BLOCK: 48,
    PURPUR_PILLAR: 49,
    CHORUS_PLANT: 50,
    CHORUS_FLOWER: 51,
    DRAGON_EGG: 52,
    BEDROCK: 53,
    GRAVEL: 54,
    CLAY: 55,
    COARSE_DIRT: 56,
    PODZOL: 57,
    MYCELIUM: 58,
    BIRCH_LOG: 59,
    SPRUCE_LOG: 60,
    JUNGLE_LOG: 61,
    ACACIA_LOG: 62,
    DARK_OAK_LOG: 63,
    STONE_BRICKS: 64,
    MOSSY_STONE_BRICKS: 65,
    CRACKED_STONE_BRICKS: 66,
    ANDESITE: 67,
    DIORITE: 68,
    GRANITE: 69,
    SANDSTONE: 70,
    RED_SANDSTONE: 71,
    RED_SAND: 72,
    RED_WOOL: 73,
    BLUE_WOOL: 74,
    GREEN_WOOL: 75,
    YELLOW_WOOL: 76,
    BLACK_WOOL: 77,
    LAPIS_ORE: 78,
    EMERALD_ORE: 79,
    REDSTONE_ORE: 80,
    ANCIENT_DEBRIS: 81,
    NETHERITE_BLOCK: 82,
    GOLD_BLOCK: 83,
    IRON_BLOCK: 84,
    DIAMOND_BLOCK: 85,
    EMERALD_BLOCK: 86,
    LAPIS_BLOCK: 87,
    COAL_BLOCK: 88,
    REDSTONE_BLOCK: 89,
    SLIME_BLOCK: 90,
    HONEY_BLOCK: 91,
    SPONGE: 92,
    SEA_LANTERN: 93,
    PRISMARINE: 94,
    DARK_PRISMARINE: 95,
    QUARTZ_BLOCK: 96,
    AMETHYST_BLOCK: 97,
    DEEPSLATE: 98,
    TUFF: 99,
    CALCITE: 100,
    NETHER_PORTAL: 1001,
    END_PORTAL: 1002,
    END_PORTAL_FRAME: 1003,
    END_CRYSTAL: 1004 
};

const BLOCK_DEFS = {
    [BLOCK_TYPES.GRASS]: { name: 'Cỏ', color: '#55a13c' },
    [BLOCK_TYPES.DIRT]: { name: 'Đất', color: '#694323' },
    [BLOCK_TYPES.STONE]: { name: 'Đá', color: '#7a7a7a' },
    [BLOCK_TYPES.WOOD]: { name: 'Gỗ', color: '#8d6e63' },
    [BLOCK_TYPES.LEAVES]: { name: 'Lá cây', color: '#2e7d32', transparent: true, opacity: 0.85 },
    [BLOCK_TYPES.BRICK]: { name: 'Gạch', color: '#b71c1c' },
    [BLOCK_TYPES.SAND]: { name: 'Cát', color: '#d2b48c' },
    [BLOCK_TYPES.GLASS]: { name: 'Kính', color: '#a0c4ff', transparent: true, opacity: 0.4 },
    [BLOCK_TYPES.TNT]: { name: 'TNT', color: '#c0392b', icon: 'TNT' },
    [BLOCK_TYPES.COBBLESTONE]: { name: 'Đá cuội', color: '#8a8a8a', icon: 'COB' },
    [BLOCK_TYPES.PLANKS]: { name: 'Ván gỗ', color: '#b98a4e', icon: 'PLK' },
    [BLOCK_TYPES.OBSIDIAN]: { name: 'Hắc diện thạch', color: '#2b1b3d', icon: 'OBS' },
    [BLOCK_TYPES.COAL_ORE]: { name: 'Quặng than', color: '#4a4a4a', icon: 'C' },
    [BLOCK_TYPES.IRON_ORE]: { name: 'Quặng sắt', color: '#b08d6a', icon: 'Fe' },
    [BLOCK_TYPES.GOLD_ORE]: { name: 'Quặng vàng', color: '#d4af37', icon: 'Au' },
    [BLOCK_TYPES.DIAMOND_ORE]: { name: 'Quặng kim cương', color: '#4dd0e1', icon: 'D' },
    [BLOCK_TYPES.SNOW]: { name: 'Tuyết', color: '#e9eff2', icon: 'SN' },
    [BLOCK_TYPES.ICE]: { name: 'Băng', color: '#a5e5ff', icon: 'ICE', transparent: true, opacity: 0.6 },
    [BLOCK_TYPES.GLOWSTONE]: { name: 'Đá phát sáng', color: '#ffd54f', icon: 'GL' },
    [BLOCK_TYPES.CRAFTING_TABLE]: { name: 'Bàn chế tạo', color: '#a1763f', icon: 'CT' },
    [BLOCK_TYPES.TORCH]: { name: 'Đuốc', color: '#ffb74d', icon: 'T' },
    [BLOCK_TYPES.LANTERN]: { name: 'Đèn lồng', color: '#ffe082', icon: 'LA' },
    [BLOCK_TYPES.PUMPKIN]: { name: 'Bí ngô', color: '#e67e22', icon: 'PB' },
    [BLOCK_TYPES.MELON]: { name: 'Dưa hấu', color: '#4caf50', icon: 'ML' },
    [BLOCK_TYPES.HAY]: { name: 'Bó rơm', color: '#e6c34a', icon: 'HY' },
    [BLOCK_TYPES.BOOKSHELF]: { name: 'Giá sách', color: '#8d6e63', icon: 'BS' },
    [BLOCK_TYPES.WOOL]: { name: 'Len', color: '#f5f5f5', icon: 'WO' },
    [BLOCK_TYPES.MOSSY_COBBLESTONE]: { name: 'Đá cuội rêu', color: '#6f8a58', icon: 'MC' },
    [BLOCK_TYPES.CAMPFIRE]: { name: 'Lửa trại', color: '#ff8a3d', icon: 'CF' },
    [BLOCK_TYPES.BED]: { name: 'Giường', color: '#c62828', icon: 'BD' },
    [BLOCK_TYPES.WATER]: { name: 'Nước', color: '#2f66c8', icon: '~', transparent: true, opacity: 0.72, liquid: true },
    [BLOCK_TYPES.LAVA]: { name: 'Dung nham', color: '#ff6d00', icon: 'LV', liquid: true },
    [BLOCK_TYPES.CACTUS]: { name: 'Xương rồng', color: '#2e7d32', icon: 'CA' },
    [34]: { name: 'Địa ngục thạch', color: '#5d4037', icon: 'NR' },
    [35]: { name: 'Cát linh hồn', color: '#4e342e', icon: 'SS' },
    [36]: { name: 'Đất linh hồn', color: '#3e2723', icon: 'SL' },
    [37]: { name: 'Gạch địa ngục', color: '#5d4037', icon: 'NB' },
    [38]: { name: 'Quặng thạch anh', color: '#e8e0d0', icon: 'Q' },
    [39]: { name: 'Đá bazan', color: '#4a4a4a', icon: 'BA' },
    [40]: { name: 'Đá đen', color: '#2e2e2e', icon: 'BS' },
    [41]: { name: 'Thân đỏ thẫm', color: '#7b1f2b', icon: 'CS' },
    [42]: { name: 'Thân méo', color: '#2e7d6b', icon: 'WS' },
    [43]: { name: 'Nylium đỏ', color: '#c62828', icon: 'CN' },
    [44]: { name: 'Nylium méo', color: '#00897b', icon: 'WN' },
    [45]: { name: 'Khối magma', color: '#bf360c', icon: 'MG' },
    [46]: { name: 'Đá End', color: '#d7d7a0', icon: 'ES' },
    [47]: { name: 'Gạch đá End', color: '#cfcf9a', icon: 'EB' },
    [48]: { name: 'Khối purpur', color: '#b39ddb', icon: 'PP' },
    [49]: { name: 'Cột purpur', color: '#b39ddb', icon: 'PL' },
    [50]: { name: 'Cây chorus', color: '#8e7cc3', icon: 'CP' },
    [51]: { name: 'Hoa chorus', color: '#ce93d8', icon: 'CF2' },
    [52]: { name: 'Trứng rồng', color: '#212121', icon: 'DE' },
    [53]: { name: 'Đá nền', color: '#212121', icon: 'BD' },
    [54]: { name: 'Sỏi', color: '#9e9e9e', icon: 'GV' },
    [55]: { name: 'Đất sét', color: '#a1887f', icon: 'CL' },
    [56]: { name: 'Đất thô', color: '#6d4c41', icon: 'CD' },
    [57]: { name: 'Đất podzol', color: '#5d4037', icon: 'PZ' },
    [58]: { name: 'Đất nấm', color: '#7b6d8a', icon: 'MY' },
    [59]: { name: 'Thân bạch dương', color: '#d7ccc8', icon: 'BL' },
    [60]: { name: 'Thân vân sam', color: '#5d4037', icon: 'SL2' },
    [61]: { name: 'Thân rừng nhiệt đới', color: '#795548', icon: 'JL' },
    [62]: { name: 'Thân keo', color: '#a1887f', icon: 'AL' },
    [63]: { name: 'Thân sồi đậm', color: '#4e342e', icon: 'DO' },
    [64]: { name: 'Gạch đá', color: '#7a7a7a', icon: 'SB' },
    [65]: { name: 'Gạch đá rêu', color: '#6f8a58', icon: 'MS' },
    [66]: { name: 'Gạch đá nứt', color: '#757575', icon: 'CB' },
    [67]: { name: 'Đá andesit', color: '#8a8a8a', icon: 'AN' },
    [68]: { name: 'Đá diorit', color: '#cfcfcf', icon: 'DI' },
    [69]: { name: 'Đá hoa cương', color: '#9c7a6a', icon: 'GR' },
    [70]: { name: 'Đá sa thạch', color: '#e0c279', icon: 'SA' },
    [71]: { name: 'Đá sa thạch đỏ', color: '#b5651d', icon: 'RS' },
    [72]: { name: 'Cát đỏ', color: '#c97b4a', icon: 'RD' },
    [73]: { name: 'Len đỏ', color: '#d32f2f', icon: 'RW' },
    [74]: { name: 'Len xanh dương', color: '#1e88e5', icon: 'BW' },
    [75]: { name: 'Len xanh lá', color: '#2e7d32', icon: 'GW' },
    [76]: { name: 'Len vàng', color: '#fdd835', icon: 'YW' },
    [77]: { name: 'Len đen', color: '#212121', icon: 'KW' },
    [78]: { name: 'Quặng lưu ly', color: '#1e88e5', icon: 'LP' },
    [79]: { name: 'Quặng ngọc lục bảo', color: '#2ecc71', icon: 'EM' },
    [80]: { name: 'Quặng đá đỏ', color: '#e53935', icon: 'RS2' },
    [81]: { name: 'Mảnh vỡ cổ đại', color: '#5d4037', icon: 'AD' },
    [82]: { name: 'Khối netherite', color: '#4a4a4a', icon: 'NT' },
    [83]: { name: 'Khối vàng', color: '#ffd54f', icon: 'AU' },
    [84]: { name: 'Khối sắt', color: '#d8d8d8', icon: 'FE' },
    [85]: { name: 'Khối kim cương', color: '#4dd0e1', icon: 'DM' },
    [86]: { name: 'Khối ngọc lục bảo', color: '#2ecc71', icon: 'EB2' },
    [87]: { name: 'Khối lưu ly', color: '#1e88e5', icon: 'LB' },
    [88]: { name: 'Khối than', color: '#1a1a1a', icon: 'CB2' },
    [89]: { name: 'Khối đá đỏ', color: '#e53935', icon: 'RB' },
    [90]: { name: 'Khối slime', color: '#7cb342', icon: 'SL3' },
    [91]: { name: 'Khối mật ong', color: '#ffb300', icon: 'HB' },
    [92]: { name: 'Bọt biển', color: '#c9a227', icon: 'SP' },
    [93]: { name: 'Đèn biển', color: '#4dd0e1', icon: 'SL4' },
    [94]: { name: 'Đá lăng kính', color: '#4db6ac', icon: 'PR' },
    [95]: { name: 'Đá lăng kính đậm', color: '#00695c', icon: 'DP' },
    [96]: { name: 'Khối thạch anh', color: '#e8e0d0', icon: 'QB' },
    [97]: { name: 'Khối thạch anh tím', color: '#ce93d8', icon: 'AB' },
    [98]: { name: 'Đá sâu', color: '#4a4a4a', icon: 'DS' },
    [99]: { name: 'Đá tuff', color: '#8a8a8a', icon: 'TF' },
    [100]: { name: 'Đá calcite', color: '#e8e0d0', icon: 'CA' },
    [1001]: { name: 'Cổng địa ngục', color: '#7b1fa2', icon: 'NP', transparent: true, opacity: 0.55 },
    [1002]: { name: 'Cổng End', color: '#212121', icon: 'EP', transparent: true, opacity: 0.55 },
    [1003]: { name: 'Khung cổng End', color: '#7cb342', icon: 'EF' },
    [1004]: { name: 'Tinh thể End', color: '#ff5a8a', icon: 'EC', transparent: true, opacity: 0.85 },
};

const SPECIAL_ITEMS = {
    lighter: {
        id: 'lighter',
        name: 'Bật lửa',
        color: '#f39c12',
        icon: 'L'
    },
    
    
    
    wood_sword: { id: 'wood_sword', name: 'Kiếm gỗ', color: '#a1887f', icon: 'WS', damage: 4, kind: 'sword', tier: 0 },
    stone_sword: { id: 'stone_sword', name: 'Kiếm đá', color: '#9e9e9e', icon: 'SS', damage: 5, kind: 'sword', tier: 1 },
    sword: { id: 'sword', name: 'Kiếm sắt', color: '#b0bec5', icon: 'SW', damage: 6, kind: 'sword', tier: 2 },
    diamond_sword: { id: 'diamond_sword', name: 'Kiếm kim cương', color: '#4dd0e1', icon: 'DS', damage: 7, kind: 'sword', tier: 3 },
    netherite_sword: { id: 'netherite_sword', name: 'Kiếm netherite', color: '#5d4037', icon: 'NS', damage: 8, kind: 'sword', tier: 4 },
    wood_pickaxe: { id: 'wood_pickaxe', name: 'Cúp gỗ', color: '#a1887f', icon: 'WP', damage: 2, kind: 'pickaxe', tier: 0, speed: 2 },
    pickaxe: { id: 'pickaxe', name: 'Cúp đá', color: '#90a4ae', icon: 'PK', damage: 4, kind: 'pickaxe', tier: 1, speed: 4 },
    iron_pickaxe: { id: 'iron_pickaxe', name: 'Cúp sắt', color: '#cfd8dc', icon: 'IP', damage: 5, kind: 'pickaxe', tier: 2, speed: 6 },
    diamond_pickaxe: { id: 'diamond_pickaxe', name: 'Cúp kim cương', color: '#4dd0e1', icon: 'DP', damage: 5, kind: 'pickaxe', tier: 3, speed: 8 },
    netherite_pickaxe: { id: 'netherite_pickaxe', name: 'Cúp netherite', color: '#5d4037', icon: 'NP', damage: 6, kind: 'pickaxe', tier: 4, speed: 9 },
    wood_axe: { id: 'wood_axe', name: 'Rìu gỗ', color: '#a1887f', icon: 'WA', damage: 7, kind: 'axe', tier: 0, speed: 2 },
    axe: { id: 'axe', name: 'Rìu đá', color: '#a1887f', icon: 'AX', damage: 9, kind: 'axe', tier: 1, speed: 4 },
    iron_axe: { id: 'iron_axe', name: 'Rìu sắt', color: '#cfd8dc', icon: 'IA', damage: 9, kind: 'axe', tier: 2, speed: 6 },
    diamond_axe: { id: 'diamond_axe', name: 'Rìu kim cương', color: '#4dd0e1', icon: 'DA', damage: 9, kind: 'axe', tier: 3, speed: 8 },
    netherite_axe: { id: 'netherite_axe', name: 'Rìu netherite', color: '#5d4037', icon: 'NA', damage: 10, kind: 'axe', tier: 4, speed: 9 },
    wood_shovel: { id: 'wood_shovel', name: 'Xẻng gỗ', color: '#a1887f', icon: 'WV', damage: 2.5, kind: 'shovel', tier: 0, speed: 2 },
    stone_shovel: { id: 'stone_shovel', name: 'Xẻng đá', color: '#9e9e9e', icon: 'SV', damage: 3.5, kind: 'shovel', tier: 1, speed: 4 },
    iron_shovel: { id: 'iron_shovel', name: 'Xẻng sắt', color: '#cfd8dc', icon: 'IV', damage: 4.5, kind: 'shovel', tier: 2, speed: 6 },
    diamond_shovel: { id: 'diamond_shovel', name: 'Xẻng kim cương', color: '#4dd0e1', icon: 'DV', damage: 5.5, kind: 'shovel', tier: 3, speed: 8 },
    wood_hoe: { id: 'wood_hoe', name: 'Cuốc gỗ', color: '#a1887f', icon: 'WH', damage: 1, kind: 'hoe', tier: 0, speed: 2 },
    stone_hoe: { id: 'stone_hoe', name: 'Cuốc đá', color: '#9e9e9e', icon: 'SH', damage: 1, kind: 'hoe', tier: 1, speed: 4 },
    iron_hoe: { id: 'iron_hoe', name: 'Cuốc sắt', color: '#cfd8dc', icon: 'IH', damage: 1, kind: 'hoe', tier: 2, speed: 6 },
    diamond_hoe: { id: 'diamond_hoe', name: 'Cuốc kim cương', color: '#4dd0e1', icon: 'DH', damage: 1, kind: 'hoe', tier: 3, speed: 8 },
    bow: { id: 'bow', name: 'Cung', color: '#8d6e63', icon: 'BO', damage: 6, kind: 'bow' },
    eye_of_ender: { id: 'eye_of_ender', name: 'Mắt Ender', color: '#7b1fa2', icon: 'EE' },
    
    shears: { id: 'shears', name: 'Kéo', color: '#cfd8dc', icon: 'KE', kind: 'shears' },
    bucket: { id: 'bucket', name: 'Xô', color: '#b0bec5', icon: 'BU', kind: 'bucket' },
    water_bucket: { id: 'water_bucket', name: 'Xô nước', color: '#29b6f6', icon: 'WB', kind: 'bucket' },
    lava_bucket: { id: 'lava_bucket', name: 'Xô dung nham', color: '#ff6d00', icon: 'LB', kind: 'bucket' },
    milk_bucket: { id: 'milk_bucket', name: 'Xô sữa', color: '#f5f5f5', icon: 'MB', kind: 'bucket' },
    fishing_rod: { id: 'fishing_rod', name: 'Cần câu', color: '#8d6e63', icon: 'CA', kind: 'fishing_rod' },
    boat: { id: 'boat', name: 'Thuyền', color: '#8d6e63', icon: 'TH', kind: 'boat' },
    saddle: { id: 'saddle', name: 'Yên ngựa', color: '#6d4c41', icon: 'YA', kind: 'saddle' },
    compass: { id: 'compass', name: 'La bàn', color: '#ef5350', icon: 'LA', kind: 'compass' },
    clock: { id: 'clock', name: 'Đồng hồ', color: '#ffd54f', icon: 'DH', kind: 'clock' },
    spyglass: { id: 'spyglass', name: 'Kính viễn vọng', color: '#b0bec5', icon: 'KI', kind: 'spyglass' },
    lead: { id: 'lead', name: 'Dây dắt', color: '#a1887f', icon: 'DA', kind: 'lead' },
    name_tag: { id: 'name_tag', name: 'Thẻ tên', color: '#fff59d', icon: 'TH', kind: 'name_tag' },
    totem: { id: 'totem', name: 'Totem bất tử', color: '#ffd54f', icon: 'TO', kind: 'totem' },
    shield: { id: 'shield', name: 'Khiên', color: '#5d4037', icon: 'KH', kind: 'shield' },
    elytra: { id: 'elytra', name: 'Elytra', color: '#b39ddb', icon: 'EL', kind: 'armor', armor: 0, armorSlot: 'chestplate', toughness: 0, durability: 432 }, 
    iron_helmet: { id: 'iron_helmet', name: 'Mũ sắt', color: '#e0e0e0', icon: 'MH', kind: 'armor', armor: 2, armorSlot: 'helmet', toughness: 0, durability: 165 },
    iron_chestplate: { id: 'iron_chestplate', name: 'Áo giáp sắt', color: '#e0e0e0', icon: 'AG', kind: 'armor', armor: 6, armorSlot: 'chestplate', toughness: 0, durability: 240 },
    iron_leggings: { id: 'iron_leggings', name: 'Quần sắt', color: '#e0e0e0', icon: 'QU', kind: 'armor', armor: 5, armorSlot: 'leggings', toughness: 0, durability: 225 },
    iron_boots: { id: 'iron_boots', name: 'Giày sắt', color: '#e0e0e0', icon: 'GI', kind: 'armor', armor: 2, armorSlot: 'boots', toughness: 0, durability: 195 },
    diamond_helmet: { id: 'diamond_helmet', name: 'Mũ kim cương', color: '#4dd0e1', icon: 'MK', kind: 'armor', armor: 3, armorSlot: 'helmet', toughness: 2, durability: 363 },
    diamond_chestplate: { id: 'diamond_chestplate', name: 'Áo giáp kim cương', color: '#4dd0e1', icon: 'AK', kind: 'armor', armor: 8, armorSlot: 'chestplate', toughness: 2, durability: 528 },
    diamond_leggings: { id: 'diamond_leggings', name: 'Quần kim cương', color: '#4dd0e1', icon: 'QK', kind: 'armor', armor: 6, armorSlot: 'leggings', toughness: 2, durability: 495 },
    diamond_boots: { id: 'diamond_boots', name: 'Giày kim cương', color: '#4dd0e1', icon: 'GK', kind: 'armor', armor: 3, armorSlot: 'boots', toughness: 2, durability: 429 },
    
    leather_helmet: { id: 'leather_helmet', name: 'Mũ da', color: '#8d6e63', icon: 'MD', kind: 'armor', armor: 1, armorSlot: 'helmet', toughness: 0, durability: 55 },
    leather_chestplate: { id: 'leather_chestplate', name: 'Áo da', color: '#8d6e63', icon: 'AD', kind: 'armor', armor: 3, armorSlot: 'chestplate', toughness: 0, durability: 80 },
    leather_leggings: { id: 'leather_leggings', name: 'Quần da', color: '#8d6e63', icon: 'QD', kind: 'armor', armor: 2, armorSlot: 'leggings', toughness: 0, durability: 75 },
    leather_boots: { id: 'leather_boots', name: 'Giày da', color: '#8d6e63', icon: 'GD', kind: 'armor', armor: 1, armorSlot: 'boots', toughness: 0, durability: 65 },
    gold_helmet: { id: 'gold_helmet', name: 'Mũ vàng', color: '#ffd54f', icon: 'MV', kind: 'armor', armor: 2, armorSlot: 'helmet', toughness: 0, durability: 77 },
    gold_chestplate: { id: 'gold_chestplate', name: 'Áo vàng', color: '#ffd54f', icon: 'AV', kind: 'armor', armor: 5, armorSlot: 'chestplate', toughness: 0, durability: 112 },
    gold_leggings: { id: 'gold_leggings', name: 'Quần vàng', color: '#ffd54f', icon: 'QV', kind: 'armor', armor: 3, armorSlot: 'leggings', toughness: 0, durability: 105 },
    gold_boots: { id: 'gold_boots', name: 'Giày vàng', color: '#ffd54f', icon: 'GV', kind: 'armor', armor: 1, armorSlot: 'boots', toughness: 0, durability: 91 },
    netherite_helmet: { id: 'netherite_helmet', name: 'Mũ netherite', color: '#5d4037', icon: 'MN', kind: 'armor', armor: 3, armorSlot: 'helmet', toughness: 3, durability: 407 },
    netherite_chestplate: { id: 'netherite_chestplate', name: 'Áo netherite', color: '#5d4037', icon: 'AN', kind: 'armor', armor: 8, armorSlot: 'chestplate', toughness: 3, durability: 592 },
    netherite_leggings: { id: 'netherite_leggings', name: 'Quần netherite', color: '#5d4037', icon: 'QN', kind: 'armor', armor: 6, armorSlot: 'leggings', toughness: 3, durability: 555 },
    netherite_boots: { id: 'netherite_boots', name: 'Giày netherite', color: '#5d4037', icon: 'GN', kind: 'armor', armor: 3, armorSlot: 'boots', toughness: 3, durability: 481 },
    
    gold_sword: { id: 'gold_sword', name: 'Kiếm vàng', color: '#ffd54f', icon: 'GS', damage: 4, kind: 'sword', tier: 0 },
    gold_pickaxe: { id: 'gold_pickaxe', name: 'Cúp vàng', color: '#ffd54f', icon: 'GP', damage: 2, kind: 'pickaxe', tier: 0, speed: 12 },
    gold_axe: { id: 'gold_axe', name: 'Rìu vàng', color: '#ffd54f', icon: 'GA', damage: 7, kind: 'axe', tier: 0, speed: 12 },
    gold_shovel: { id: 'gold_shovel', name: 'Xẻng vàng', color: '#ffd54f', icon: 'GX', damage: 2.5, kind: 'shovel', tier: 0, speed: 12 },
    gold_hoe: { id: 'gold_hoe', name: 'Cuốc vàng', color: '#ffd54f', icon: 'GO', damage: 1, kind: 'hoe', tier: 0, speed: 12 },
    netherite_shovel: { id: 'netherite_shovel', name: 'Xẻng netherite', color: '#5d4037', icon: 'NV', damage: 6.5, kind: 'shovel', tier: 4, speed: 9 },
    netherite_hoe: { id: 'netherite_hoe', name: 'Cuốc netherite', color: '#5d4037', icon: 'NH', damage: 1, kind: 'hoe', tier: 4, speed: 9 }
};

const LIGHTER_ITEM = SPECIAL_ITEMS.lighter;

const ITEM_ORDER = [
    BLOCK_TYPES.GRASS,
    BLOCK_TYPES.DIRT,
    BLOCK_TYPES.STONE,
    BLOCK_TYPES.WOOD,
    BLOCK_TYPES.LEAVES,
    BLOCK_TYPES.BRICK,
    BLOCK_TYPES.SAND,
    BLOCK_TYPES.GLASS,
    BLOCK_TYPES.TNT,
    LIGHTER_ITEM.id,
    BLOCK_TYPES.COBBLESTONE,
    BLOCK_TYPES.PLANKS,
    BLOCK_TYPES.OBSIDIAN,
    BLOCK_TYPES.COAL_ORE,
    BLOCK_TYPES.IRON_ORE,
    BLOCK_TYPES.GOLD_ORE,
    BLOCK_TYPES.DIAMOND_ORE,
    BLOCK_TYPES.SNOW,
    BLOCK_TYPES.ICE,
    BLOCK_TYPES.GLOWSTONE,
    BLOCK_TYPES.CRAFTING_TABLE,
    BLOCK_TYPES.PUMPKIN,
    BLOCK_TYPES.MELON,
    BLOCK_TYPES.HAY,
    BLOCK_TYPES.BOOKSHELF,
    BLOCK_TYPES.WOOL,
    BLOCK_TYPES.MOSSY_COBBLESTONE,
    BLOCK_TYPES.CAMPFIRE,
    BLOCK_TYPES.BED,
    
    
    
    
    BLOCK_TYPES.TORCH,
    BLOCK_TYPES.LANTERN,
    SPECIAL_ITEMS.sword.id,
    SPECIAL_ITEMS.pickaxe.id,
    SPECIAL_ITEMS.axe.id,
    BLOCK_TYPES.WATER,
    BLOCK_TYPES.LAVA,
    BLOCK_TYPES.CACTUS,
    BLOCK_TYPES.NETHERRACK, BLOCK_TYPES.SOUL_SAND, BLOCK_TYPES.SOUL_SOIL, BLOCK_TYPES.NETHER_BRICKS,
    BLOCK_TYPES.NETHER_QUARTZ_ORE, BLOCK_TYPES.BASALT, BLOCK_TYPES.BLACKSTONE, BLOCK_TYPES.CRIMSON_STEM,
    BLOCK_TYPES.WARPED_STEM, BLOCK_TYPES.CRIMSON_NYLIUM, BLOCK_TYPES.WARPED_NYLIUM, BLOCK_TYPES.MAGMA_BLOCK,
    BLOCK_TYPES.END_STONE, BLOCK_TYPES.END_STONE_BRICKS, BLOCK_TYPES.PURPUR_BLOCK, BLOCK_TYPES.PURPUR_PILLAR,
    BLOCK_TYPES.CHORUS_PLANT, BLOCK_TYPES.CHORUS_FLOWER, BLOCK_TYPES.DRAGON_EGG, BLOCK_TYPES.BEDROCK,
    BLOCK_TYPES.GRAVEL, BLOCK_TYPES.CLAY, BLOCK_TYPES.COARSE_DIRT, BLOCK_TYPES.PODZOL, BLOCK_TYPES.MYCELIUM,
    BLOCK_TYPES.BIRCH_LOG, BLOCK_TYPES.SPRUCE_LOG, BLOCK_TYPES.JUNGLE_LOG, BLOCK_TYPES.ACACIA_LOG,
    BLOCK_TYPES.DARK_OAK_LOG, BLOCK_TYPES.STONE_BRICKS, BLOCK_TYPES.MOSSY_STONE_BRICKS,
    BLOCK_TYPES.CRACKED_STONE_BRICKS, BLOCK_TYPES.ANDESITE, BLOCK_TYPES.DIORITE, BLOCK_TYPES.GRANITE,
    BLOCK_TYPES.SANDSTONE, BLOCK_TYPES.RED_SANDSTONE, BLOCK_TYPES.RED_SAND, BLOCK_TYPES.RED_WOOL,
    BLOCK_TYPES.BLUE_WOOL, BLOCK_TYPES.GREEN_WOOL, BLOCK_TYPES.YELLOW_WOOL, BLOCK_TYPES.BLACK_WOOL,
    BLOCK_TYPES.LAPIS_ORE, BLOCK_TYPES.EMERALD_ORE, BLOCK_TYPES.REDSTONE_ORE, BLOCK_TYPES.ANCIENT_DEBRIS,
    BLOCK_TYPES.NETHERITE_BLOCK, BLOCK_TYPES.GOLD_BLOCK, BLOCK_TYPES.IRON_BLOCK, BLOCK_TYPES.DIAMOND_BLOCK,
    BLOCK_TYPES.EMERALD_BLOCK, BLOCK_TYPES.LAPIS_BLOCK, BLOCK_TYPES.COAL_BLOCK, BLOCK_TYPES.REDSTONE_BLOCK,
    BLOCK_TYPES.SLIME_BLOCK, BLOCK_TYPES.HONEY_BLOCK, BLOCK_TYPES.SPONGE, BLOCK_TYPES.SEA_LANTERN,
    BLOCK_TYPES.PRISMARINE, BLOCK_TYPES.DARK_PRISMARINE, BLOCK_TYPES.QUARTZ_BLOCK, BLOCK_TYPES.AMETHYST_BLOCK,
    BLOCK_TYPES.DEEPSLATE, BLOCK_TYPES.TUFF, BLOCK_TYPES.CALCITE, BLOCK_TYPES.END_PORTAL_FRAME,
    SPECIAL_ITEMS.bow.id,
    
    
    SPECIAL_ITEMS.eye_of_ender.id
];

ITEM_ORDER.push(
    'leather_helmet', 'leather_chestplate', 'leather_leggings', 'leather_boots',
    'gold_helmet', 'gold_chestplate', 'gold_leggings', 'gold_boots',
    'iron_helmet', 'iron_chestplate', 'iron_leggings', 'iron_boots',
    'diamond_helmet', 'diamond_chestplate', 'diamond_leggings', 'diamond_boots',
    'netherite_helmet', 'netherite_chestplate', 'netherite_leggings', 'netherite_boots',
    'elytra', 
    'wood_pickaxe', 'iron_pickaxe', 'gold_pickaxe', 'diamond_pickaxe', 'netherite_pickaxe',
    'wood_axe', 'iron_axe', 'gold_axe', 'diamond_axe', 'netherite_axe',
    'wood_shovel', 'stone_shovel', 'iron_shovel', 'gold_shovel', 'diamond_shovel', 'netherite_shovel',
    'wood_hoe', 'stone_hoe', 'iron_hoe', 'gold_hoe', 'diamond_hoe', 'netherite_hoe',
    'wood_sword', 'stone_sword', 'gold_sword', 'diamond_sword', 'netherite_sword',
    'shield', 'totem'
);

const BLOCK_HARDNESS = {
    [BLOCK_TYPES.GRASS]: 0.6, [BLOCK_TYPES.DIRT]: 0.5, [BLOCK_TYPES.SAND]: 0.5,
    [BLOCK_TYPES.STONE]: 1.5, [BLOCK_TYPES.COBBLESTONE]: 2.0, [BLOCK_TYPES.MOSSY_COBBLESTONE]: 2.0,
    [BLOCK_TYPES.WOOD]: 2.0, [BLOCK_TYPES.PLANKS]: 2.0, [BLOCK_TYPES.LEAVES]: 0.2,
    [BLOCK_TYPES.BRICK]: 2.0, [BLOCK_TYPES.GLASS]: 0.3, [BLOCK_TYPES.TNT]: 0.0,
    [BLOCK_TYPES.OBSIDIAN]: 50.0, [BLOCK_TYPES.COAL_ORE]: 3.0, [BLOCK_TYPES.IRON_ORE]: 3.0,
    [BLOCK_TYPES.GOLD_ORE]: 3.0, [BLOCK_TYPES.DIAMOND_ORE]: 3.0, [BLOCK_TYPES.SNOW]: 0.1,
    [BLOCK_TYPES.ICE]: 0.5, [BLOCK_TYPES.GLOWSTONE]: 0.3, [BLOCK_TYPES.CRAFTING_TABLE]: 2.5,
    [BLOCK_TYPES.TORCH]: 0.0, [BLOCK_TYPES.LANTERN]: 0.5, [BLOCK_TYPES.PUMPKIN]: 1.0,
    [BLOCK_TYPES.MELON]: 1.0, [BLOCK_TYPES.HAY]: 0.5, [BLOCK_TYPES.BOOKSHELF]: 1.5,
    [BLOCK_TYPES.WOOL]: 0.8, [BLOCK_TYPES.CAMPFIRE]: 2.0, [BLOCK_TYPES.BED]: 0.2,
    [BLOCK_TYPES.CACTUS]: 0.4,
    [34]: 1.4, [35]: 0.6, [36]: 0.6, [37]: 1.6, [38]: 1.6, [39]: 1.5, [40]: 1.5, [41]: 1.1, [42]: 1.1, [43]: 0.6, [44]: 0.6, [45]: 1.4, [46]: 1.6, [47]: 1.6, [48]: 1.5, [49]: 1.5, [50]: 0.5, [51]: 0.5, [52]: 1.0, [54]: 0.6, [55]: 0.6, [56]: 0.55, [57]: 0.6, [58]: 0.6, [59]: 1.1, [60]: 1.1, [61]: 1.1, [62]: 1.1, [63]: 1.1, [64]: 1.5, [65]: 1.5, [66]: 1.5, [67]: 1.4, [68]: 1.4, [69]: 1.4, [70]: 1.4, [71]: 1.4, [72]: 0.55, [73]: 0.6, [74]: 0.6, [75]: 0.6, [76]: 0.6, [77]: 0.6, [78]: 1.6, [79]: 1.8, [80]: 1.6, [81]: 5.0, [82]: 5.0, [83]: 1.8, [84]: 1.8, [85]: 1.8, [86]: 1.8, [87]: 1.8, [88]: 1.8, [89]: 1.2, [90]: 0.4, [91]: 0.4, [92]: 0.8, [93]: 0.8, [94]: 1.5, [95]: 1.5, [96]: 1.5, [97]: 1.5, [98]: 1.6, [99]: 1.5, [100]: 1.4, [1003]: 5.0, [1004]: 5.0, [31]: 0.2, [32]: 0.2
};
function isLiquidBlock(type) {
    return type === BLOCK_TYPES.WATER || type === BLOCK_TYPES.LAVA;
}

function isSolidBlock(type) {
    if (!type || isLiquidBlock(type)) return false;
    if (type === BLOCK_TYPES.NETHER_PORTAL || type === BLOCK_TYPES.END_PORTAL) return false;
    return true;
}
const UNBREAKABLE_TYPES = new Set([53, 1001, 1002, 1003]);
function isSolidAt(x, y, z) {
    const t = worldBlocks.get(getPosKey(x, y, z));
    if (!t) return false;
    if (doorState.get(getPosKey(x, y, z))) return false; 
    return isSolidBlock(t);
}
const PICKAXE_TYPES = [3, 10, 28, 13, 14, 15, 16, 12, 18, 19, 6, 34, 37, 38, 39, 40, 45, 46, 47, 48, 49,
    64, 65, 66, 67, 68, 69, 70, 71, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 94, 95, 96, 97, 98, 99, 100, 1003];
const AXE_TYPES = [4, 11, 5, 26, 25, 20, 30, 41, 42, 59, 60, 61, 62, 63];



const BREAK_TIME_OVERRIDES = {
    1: 0.8, 2: 0.8, 7: 0.8, 72: 0.8, 54: 0.8, 55: 0.8, 56: 0.8, 57: 0.8, 58: 0.8,
    35: 0.8, 36: 0.8, 43: 0.8, 44: 0.8,
    4: 1.5, 11: 1.5, 41: 1.5, 42: 1.5, 59: 1.5, 60: 1.5, 61: 1.5, 62: 1.5, 63: 1.5,
    25: 1.0, 26: 1.5, 20: 1.5, 30: 1.0, 23: 1.0, 24: 1.0, 27: 0.8, 73: 0.8, 74: 0.8, 75: 0.8, 76: 0.8, 77: 0.8,
    5: 0.4, 17: 0.4, 8: 0.5, 9: 0.5, 21: 0.2, 33: 0.6, 50: 0.6, 51: 0.6,
    3: 2.5, 10: 2.5, 28: 2.5, 6: 2.5, 64: 2.5, 65: 2.5, 66: 2.5, 67: 2.5, 68: 2.5, 69: 2.5,
    70: 2.5, 71: 2.5, 99: 2.5, 100: 2.5, 37: 2.5, 39: 2.5, 40: 2.5, 45: 2.5, 46: 2.5, 47: 2.5,
    48: 2.5, 49: 2.5, 94: 2.5, 95: 2.5, 96: 2.5, 98: 3.0, 34: 1.2,
    13: 3.0, 14: 3.0, 15: 3.0, 16: 3.0, 78: 3.0, 79: 3.0, 80: 3.0, 38: 3.0,
    12: 10, 81: 10, 82: 3.0, 83: 3.0, 84: 3.0, 85: 3.0, 86: 3.0, 87: 3.0, 88: 3.0, 89: 2.5,
    18: 0.8, 19: 1.0, 93: 1.5, 22: 1.0, 29: 1.5, 90: 0.5, 91: 0.5, 92: 1.0, 97: 2.0, 52: 1.5
};
function getBreakTime(type) {
    if (UNBREAKABLE_TYPES.has(type)) return Infinity;
    
    
    
    
    
    const hardness = BLOCK_HARDNESS[type] !== undefined ? BLOCK_HARDNESS[type] : 1.0;
    const pickaxeLike = PICKAXE_TYPES.includes(type) || blockFam(type) === 'ore' || blockFam(type) === 'metal' || blockFam(type) === 'stone';
    let t = pickaxeLike ? hardness * 5 : hardness * 1.5;
    if (gameMode === 'creative') t *= 0.5;
    const tier = getToolTierInfo(selectedTool);
    if (tier.kind === 'pickaxe' && pickaxeLike) {
        
        
        if (tier.tier < getRequiredTier(type)) t = hardness * 5;
        else t = hardness * 1.5 / tier.speed;
    }
    else if (tier.kind === 'axe' && (AXE_TYPES.includes(type) || blockFam(type) === 'wood' || blockFam(type) === 'planks')) t = hardness * 1.5 / tier.speed;
    else if (tier.kind === 'shovel' && (SHOVEL_TYPES.includes(type) || blockFam(type) === 'sand')) t = hardness * 1.5 / tier.speed;
    else if (tier.kind === 'hoe' && blockFam(type) === 'plant') t = hardness * 1.5 / tier.speed;
    if (blockFam(type) === 'leaves' || blockFam(type) === 'plant' || blockFam(type) === 'carpet') t = Math.min(t, 0.35);
    const ench = toolEnchants.get(selectedTool);
    if (ench && ench.efficiency) t /= (1 + ench.efficiency * 0.3);
    return t;
}




function getRequiredTier(type) {
    
    
    
    
    if (type === BLOCK_TYPES.OBSIDIAN || type === BLOCK_TYPES.ANCIENT_DEBRIS) return 3;
    if (type === BLOCK_TYPES.DIAMOND_ORE || type === BLOCK_TYPES.GOLD_ORE || type === BLOCK_TYPES.EMERALD_ORE || type === BLOCK_TYPES.REDSTONE_ORE) return 2;
    if (type === BLOCK_TYPES.IRON_ORE || type === BLOCK_TYPES.COPPER_ORE || type === BLOCK_TYPES.LAPIS_ORE) return 1;
    if (type === BLOCK_TYPES.COAL_ORE || type === BLOCK_TYPES.NETHER_QUARTZ_ORE) return 0;
    return 0;
}
let lastWrongToolNotice = 0, lastWrongToolKey = '';
function warnWrongTool(target) {
    
    
    if (gameMode !== 'survival' || !target || target.type !== 'block') return;
    const type = worldBlocks.get(getPosKey(target.x, target.y, target.z));
    if (!type) return;
    const info = getToolTierInfo(selectedTool);
    const need = getRequiredTier(type);
    
    
    const isOre = blockFam(type) === 'ore';
    if (isOre && info.kind !== 'pickaxe') {
        const key = getPosKey(target.x, target.y, target.z);
        const now = performance.now();
        if (key === lastWrongToolKey && now - lastWrongToolNotice < 5000) return;
        lastWrongToolKey = key; lastWrongToolNotice = now;
        showNotice(`⛏️ Cần cúp để đào ${BLOCK_DEFS[type].name}! (Đang dùng ${selectedTool ? getItemDef(selectedTool).name : 'tay không'} — đào rất chậm và không rơi đồ)`);
        return;
    }
    if (need <= 0 || info.tier >= need) return;
    const key = getPosKey(target.x, target.y, target.z);
    const now = performance.now();
    if (key === lastWrongToolKey && now - lastWrongToolNotice < 5000) return;
    lastWrongToolKey = key; lastWrongToolNotice = now;
    const toolName = need >= 3 ? 'cúp kim cương' : need === 2 ? 'cúp sắt trở lên' : 'cúp đá trở lên';
    showNotice(`⛏️ Cần ${toolName} để đào ${BLOCK_DEFS[type].name}! (Đang dùng ${selectedTool ? getItemDef(selectedTool).name : 'tay không'} — đào rất chậm và không rơi đồ)`);
}

let isAdmin = false;          
let adminOpen = false;
let chatOpen = false;
let breakCooldownUntil = 0;   
const SPAWN_PROTECT_RADIUS = 16;
const PASSIVE_ANIMAL_TYPES = ['pig', 'cow', 'chicken', 'sheep', 'rabbit', 'fox', 'villager', 'fish', 'squid', 'glow_squid', 'pufferfish', 'tropical_fish', 'axolotl', 'wolf', 'horse', 'cat', 'bee', 'frog', 'panda', 'polar_bear', 'mooshroom', 'ocelot', 'allay', 'armadillo'];


function isInSpawnProtection(x, z, y = 60, dim = currentDimension) {
    return dim === 'overworld' && y >= 40 && Math.hypot(x, z) <= SPAWN_PROTECT_RADIUS;
}
function spawnProtectedNotice() { showNotice('🛡 Khu vực spawn được bảo vệ! Chỉ admin mới được phá/đặt block ở đây.'); }
function applyGameMode(mode, announce = true) {
    if (mode !== 'creative' && mode !== 'survival') return;
    if (mode === 'survival' && gameMode !== 'survival') {
        
        
        
        
        
        for (let i = 0; i < hotbarSlots.length; i++) {
            const it = hotbarSlots[i];
            if (it === null || it === undefined) continue;
            if (!obtainedItems.has(it)) hotbarSlots[i] = null;
        }
        
        
        
        for (const [k, v] of craftingMaterials) {
            const cap = survivalSnapshot ? (survivalSnapshot.materials.get(k) || 0) : (obtainedItems.has(k) ? v : 0);
            if (v > cap) craftingMaterials.set(k, cap);
        }
        for (const k of [...foodInventory.keys()]) {
            const v = getFoodCount(k);
            const cap = survivalSnapshot ? (survivalSnapshot.food.get(k) || 0) : (obtainedItems.has(k) ? v : 0);
            if (v > cap) foodInventory.set(k, cap);
        }
        
        
        for (let i = 0; i < hotbarSlots.length; i++) {
            const it = hotbarSlots[i];
            if (typeof it === 'number' && getBlockCount(it) <= 0) hotbarSlots[i] = null;
        }
        updateHotbarUI();
    } else if (mode === 'creative' && gameMode !== 'creative') {
        
        
        survivalSnapshot = { materials: new Map(craftingMaterials), food: new Map(foodInventory) };
        
        for (let i = 0; i < hotbarSlots.length; i++) if (hotbarSlots[i] === null || hotbarSlots[i] === undefined) hotbarSlots[i] = HOTBAR_DEFAULT[i];
        updateHotbarUI();
    }
    gameMode = mode;
    if (gameMode === 'survival' && isFlying) { isFlying = false; flyBadge.style.display = 'none'; }
    updateGameModeBadge();
    updateHotbarUI();
    if (announce) showNotice(gameMode === 'survival'
        ? '🌍 Chế độ SINH TỒN: đào được bao nhiêu thì đặt được bấy nhiêu.'
        : '🎨 Chế độ SÁNG TẠO: vô hạn block, bay thoải mái.');
    updateGamemodeButton();
}


function toggleGamemode() {
    if (isDead) return;
    if (playMode === 'multiplayer' && !isAdmin) {
        showNoticeThrottled('⛔ Chỉ admin mới được đổi chế độ chơi.', 'g-deny', 2000);
        return;
    }
    if (playMode === 'multiplayer') {
        sendAdminCommand('/gamemode ' + (gameMode === 'creative' ? 'survival' : 'creative'));
    } else {
        applyGameMode(gameMode === 'creative' ? 'survival' : 'creative');
    }
}
function updateGamemodeButton() {
    const creative = gameMode === 'creative';
    const b = document.getElementById('btn-gamemode');
    if (b) {
        b.innerText = creative ? '🎨' : '⚒️';
        b.title = creative ? 'Sáng tạo — bấm để đổi sang Sinh tồn' : 'Sinh tồn — bấm để đổi sang Sáng tạo';
    }
    const pg = document.getElementById('btn-pause-gamemode');
    if (pg) pg.innerText = creative ? '🎨 Chế độ: Sáng tạo (bấm để đổi sang Sinh tồn)' : '⚒️ Chế độ: Sinh tồn (bấm để đổi sang Sáng tạo)';
}
function requestWakeLock() {
    try {
        if (navigator.wakeLock && isTouchMode) navigator.wakeLock.request('screen').catch(() => {});
    } catch (e) {}
}
function updateAdminUI() {
    const ab = document.getElementById('btn-admin');
    if (ab) ab.style.display = isAdmin ? 'block' : 'none';
    if (btnResetMap) btnResetMap.style.display = 'none'; 
}
function blockFam(type) { return BLOCK_FAM[type] || 'stone'; }





const REPLACEABLE_FAMS = new Set(['plant', 'crop', 'sapling', 'carpet', 'candle', 'button', 'lever', 'plate', 'rail', 'sign']);
function isReplaceableBlock(type) {
    if (REPLACEABLE_FAMS.has(blockFam(type))) return true;
    
    
    
    
    return type === BLOCK_TYPES.TORCH || type === BLOCK_TYPES.LANTERN ||
        type === BLOCK_TYPES.SNOW_LAYER || type === BLOCK_TYPES.REDSTONE_DUST ||
        type === BLOCK_TYPES.REDSTONE_REPEATER || type === BLOCK_TYPES.COMPARATOR;
}






const GENERATED_BLOCK_DATA = [["concrete_white", "Bê tông Trắng", "#f5f5f5", 1.8, "concrete", "noise"], ["concrete_powder_white", "Bột bê tông Trắng", "#f5f5f5", 0.6, "powder", "noise"], ["terracotta_white", "Đất nung Trắng", "#f5f5f5", 1.5, "terracotta", "brick"], ["glazed_terracotta_white", "Gạch men Trắng", "#f5f5f5", 1.5, "glazed", "noise"], ["stained_glass_white", "Kính nhuộm Trắng", "#f5f5f5", 0.4, "glass", "noise"], ["carpet_white", "Thảm Trắng", "#f5f5f5", 0.2, "carpet", "wool"], ["candle_white", "Nến Trắng", "#f5f5f5", 0.2, "candle", "noise"], ["banner_white", "Cờ Trắng", "#f5f5f5", 0.6, "banner", "noise"], ["concrete_orange", "Bê tông Cam", "#e67e22", 1.8, "concrete", "noise"], ["concrete_powder_orange", "Bột bê tông Cam", "#e67e22", 0.6, "powder", "noise"], ["terracotta_orange", "Đất nung Cam", "#e67e22", 1.5, "terracotta", "brick"], ["glazed_terracotta_orange", "Gạch men Cam", "#e67e22", 1.5, "glazed", "noise"], ["stained_glass_orange", "Kính nhuộm Cam", "#e67e22", 0.4, "glass", "noise"], ["carpet_orange", "Thảm Cam", "#e67e22", 0.2, "carpet", "wool"], ["candle_orange", "Nến Cam", "#e67e22", 0.2, "candle", "noise"], ["banner_orange", "Cờ Cam", "#e67e22", 0.6, "banner", "noise"], ["concrete_magenta", "Bê tông Đỏ tươi", "#c2185b", 1.8, "concrete", "noise"], ["concrete_powder_magenta", "Bột bê tông Đỏ tươi", "#c2185b", 0.6, "powder", "noise"], ["terracotta_magenta", "Đất nung Đỏ tươi", "#c2185b", 1.5, "terracotta", "brick"], ["glazed_terracotta_magenta", "Gạch men Đỏ tươi", "#c2185b", 1.5, "glazed", "noise"], ["stained_glass_magenta", "Kính nhuộm Đỏ tươi", "#c2185b", 0.4, "glass", "noise"], ["carpet_magenta", "Thảm Đỏ tươi", "#c2185b", 0.2, "carpet", "wool"], ["candle_magenta", "Nến Đỏ tươi", "#c2185b", 0.2, "candle", "noise"], ["banner_magenta", "Cờ Đỏ tươi", "#c2185b", 0.6, "banner", "noise"], ["concrete_light_blue", "Bê tông Xanh lơ", "#4fc3f7", 1.8, "concrete", "noise"], ["concrete_powder_light_blue", "Bột bê tông Xanh lơ", "#4fc3f7", 0.6, "powder", "noise"], ["terracotta_light_blue", "Đất nung Xanh lơ", "#4fc3f7", 1.5, "terracotta", "brick"], ["glazed_terracotta_light_blue", "Gạch men Xanh lơ", "#4fc3f7", 1.5, "glazed", "noise"], ["stained_glass_light_blue", "Kính nhuộm Xanh lơ", "#4fc3f7", 0.4, "glass", "noise"], ["carpet_light_blue", "Thảm Xanh lơ", "#4fc3f7", 0.2, "carpet", "wool"], ["candle_light_blue", "Nến Xanh lơ", "#4fc3f7", 0.2, "candle", "noise"], ["banner_light_blue", "Cờ Xanh lơ", "#4fc3f7", 0.6, "banner", "noise"], ["concrete_yellow", "Bê tông Vàng", "#fdd835", 1.8, "concrete", "noise"], ["concrete_powder_yellow", "Bột bê tông Vàng", "#fdd835", 0.6, "powder", "noise"], ["terracotta_yellow", "Đất nung Vàng", "#fdd835", 1.5, "terracotta", "brick"], ["glazed_terracotta_yellow", "Gạch men Vàng", "#fdd835", 1.5, "glazed", "noise"], ["stained_glass_yellow", "Kính nhuộm Vàng", "#fdd835", 0.4, "glass", "noise"], ["carpet_yellow", "Thảm Vàng", "#fdd835", 0.2, "carpet", "wool"], ["candle_yellow", "Nến Vàng", "#fdd835", 0.2, "candle", "noise"], ["banner_yellow", "Cờ Vàng", "#fdd835", 0.6, "banner", "noise"], ["concrete_lime", "Bê tông Xanh lá sáng", "#8bc34a", 1.8, "concrete", "noise"], ["concrete_powder_lime", "Bột bê tông Xanh lá sáng", "#8bc34a", 0.6, "powder", "noise"], ["terracotta_lime", "Đất nung Xanh lá sáng", "#8bc34a", 1.5, "terracotta", "brick"], ["glazed_terracotta_lime", "Gạch men Xanh lá sáng", "#8bc34a", 1.5, "glazed", "noise"], ["stained_glass_lime", "Kính nhuộm Xanh lá sáng", "#8bc34a", 0.4, "glass", "noise"], ["carpet_lime", "Thảm Xanh lá sáng", "#8bc34a", 0.2, "carpet", "wool"], ["candle_lime", "Nến Xanh lá sáng", "#8bc34a", 0.2, "candle", "noise"], ["banner_lime", "Cờ Xanh lá sáng", "#8bc34a", 0.6, "banner", "noise"], ["concrete_pink", "Bê tông Hồng", "#f48fb1", 1.8, "concrete", "noise"], ["concrete_powder_pink", "Bột bê tông Hồng", "#f48fb1", 0.6, "powder", "noise"], ["terracotta_pink", "Đất nung Hồng", "#f48fb1", 1.5, "terracotta", "brick"], ["glazed_terracotta_pink", "Gạch men Hồng", "#f48fb1", 1.5, "glazed", "noise"], ["stained_glass_pink", "Kính nhuộm Hồng", "#f48fb1", 0.4, "glass", "noise"], ["carpet_pink", "Thảm Hồng", "#f48fb1", 0.2, "carpet", "wool"], ["candle_pink", "Nến Hồng", "#f48fb1", 0.2, "candle", "noise"], ["banner_pink", "Cờ Hồng", "#f48fb1", 0.6, "banner", "noise"], ["concrete_gray", "Bê tông Xám", "#757575", 1.8, "concrete", "noise"], ["concrete_powder_gray", "Bột bê tông Xám", "#757575", 0.6, "powder", "noise"], ["terracotta_gray", "Đất nung Xám", "#757575", 1.5, "terracotta", "brick"], ["glazed_terracotta_gray", "Gạch men Xám", "#757575", 1.5, "glazed", "noise"], ["stained_glass_gray", "Kính nhuộm Xám", "#757575", 0.4, "glass", "noise"], ["carpet_gray", "Thảm Xám", "#757575", 0.2, "carpet", "wool"], ["candle_gray", "Nến Xám", "#757575", 0.2, "candle", "noise"], ["banner_gray", "Cờ Xám", "#757575", 0.6, "banner", "noise"], ["concrete_light_gray", "Bê tông Xám nhạt", "#bdbdbd", 1.8, "concrete", "noise"], ["concrete_powder_light_gray", "Bột bê tông Xám nhạt", "#bdbdbd", 0.6, "powder", "noise"], ["terracotta_light_gray", "Đất nung Xám nhạt", "#bdbdbd", 1.5, "terracotta", "brick"], ["glazed_terracotta_light_gray", "Gạch men Xám nhạt", "#bdbdbd", 1.5, "glazed", "noise"], ["stained_glass_light_gray", "Kính nhuộm Xám nhạt", "#bdbdbd", 0.4, "glass", "noise"], ["carpet_light_gray", "Thảm Xám nhạt", "#bdbdbd", 0.2, "carpet", "wool"], ["candle_light_gray", "Nến Xám nhạt", "#bdbdbd", 0.2, "candle", "noise"], ["banner_light_gray", "Cờ Xám nhạt", "#bdbdbd", 0.6, "banner", "noise"], ["concrete_cyan", "Bê tông Xanh ngọc", "#00acc1", 1.8, "concrete", "noise"], ["concrete_powder_cyan", "Bột bê tông Xanh ngọc", "#00acc1", 0.6, "powder", "noise"], ["terracotta_cyan", "Đất nung Xanh ngọc", "#00acc1", 1.5, "terracotta", "brick"], ["glazed_terracotta_cyan", "Gạch men Xanh ngọc", "#00acc1", 1.5, "glazed", "noise"], ["stained_glass_cyan", "Kính nhuộm Xanh ngọc", "#00acc1", 0.4, "glass", "noise"], ["carpet_cyan", "Thảm Xanh ngọc", "#00acc1", 0.2, "carpet", "wool"], ["candle_cyan", "Nến Xanh ngọc", "#00acc1", 0.2, "candle", "noise"], ["banner_cyan", "Cờ Xanh ngọc", "#00acc1", 0.6, "banner", "noise"], ["concrete_purple", "Bê tông Tím", "#7b1fa2", 1.8, "concrete", "noise"], ["concrete_powder_purple", "Bột bê tông Tím", "#7b1fa2", 0.6, "powder", "noise"], ["terracotta_purple", "Đất nung Tím", "#7b1fa2", 1.5, "terracotta", "brick"], ["glazed_terracotta_purple", "Gạch men Tím", "#7b1fa2", 1.5, "glazed", "noise"], ["stained_glass_purple", "Kính nhuộm Tím", "#7b1fa2", 0.4, "glass", "noise"], ["carpet_purple", "Thảm Tím", "#7b1fa2", 0.2, "carpet", "wool"], ["candle_purple", "Nến Tím", "#7b1fa2", 0.2, "candle", "noise"], ["banner_purple", "Cờ Tím", "#7b1fa2", 0.6, "banner", "noise"], ["concrete_blue", "Bê tông Xanh dương", "#1e88e5", 1.8, "concrete", "noise"], ["concrete_powder_blue", "Bột bê tông Xanh dương", "#1e88e5", 0.6, "powder", "noise"], ["terracotta_blue", "Đất nung Xanh dương", "#1e88e5", 1.5, "terracotta", "brick"], ["glazed_terracotta_blue", "Gạch men Xanh dương", "#1e88e5", 1.5, "glazed", "noise"], ["stained_glass_blue", "Kính nhuộm Xanh dương", "#1e88e5", 0.4, "glass", "noise"], ["carpet_blue", "Thảm Xanh dương", "#1e88e5", 0.2, "carpet", "wool"], ["candle_blue", "Nến Xanh dương", "#1e88e5", 0.2, "candle", "noise"], ["banner_blue", "Cờ Xanh dương", "#1e88e5", 0.6, "banner", "noise"], ["concrete_brown", "Bê tông Nâu", "#6d4c41", 1.8, "concrete", "noise"], ["concrete_powder_brown", "Bột bê tông Nâu", "#6d4c41", 0.6, "powder", "noise"], ["terracotta_brown", "Đất nung Nâu", "#6d4c41", 1.5, "terracotta", "brick"], ["glazed_terracotta_brown", "Gạch men Nâu", "#6d4c41", 1.5, "glazed", "noise"], ["stained_glass_brown", "Kính nhuộm Nâu", "#6d4c41", 0.4, "glass", "noise"], ["carpet_brown", "Thảm Nâu", "#6d4c41", 0.2, "carpet", "wool"], ["candle_brown", "Nến Nâu", "#6d4c41", 0.2, "candle", "noise"], ["banner_brown", "Cờ Nâu", "#6d4c41", 0.6, "banner", "noise"], ["concrete_green", "Bê tông Xanh lá đậm", "#2e7d32", 1.8, "concrete", "noise"], ["concrete_powder_green", "Bột bê tông Xanh lá đậm", "#2e7d32", 0.6, "powder", "noise"], ["terracotta_green", "Đất nung Xanh lá đậm", "#2e7d32", 1.5, "terracotta", "brick"], ["glazed_terracotta_green", "Gạch men Xanh lá đậm", "#2e7d32", 1.5, "glazed", "noise"], ["stained_glass_green", "Kính nhuộm Xanh lá đậm", "#2e7d32", 0.4, "glass", "noise"], ["carpet_green", "Thảm Xanh lá đậm", "#2e7d32", 0.2, "carpet", "wool"], ["candle_green", "Nến Xanh lá đậm", "#2e7d32", 0.2, "candle", "noise"], ["banner_green", "Cờ Xanh lá đậm", "#2e7d32", 0.6, "banner", "noise"], ["concrete_red", "Bê tông Đỏ", "#d32f2f", 1.8, "concrete", "noise"], ["concrete_powder_red", "Bột bê tông Đỏ", "#d32f2f", 0.6, "powder", "noise"], ["terracotta_red", "Đất nung Đỏ", "#d32f2f", 1.5, "terracotta", "brick"], ["glazed_terracotta_red", "Gạch men Đỏ", "#d32f2f", 1.5, "glazed", "noise"], ["stained_glass_red", "Kính nhuộm Đỏ", "#d32f2f", 0.4, "glass", "noise"], ["carpet_red", "Thảm Đỏ", "#d32f2f", 0.2, "carpet", "wool"], ["candle_red", "Nến Đỏ", "#d32f2f", 0.2, "candle", "noise"], ["banner_red", "Cờ Đỏ", "#d32f2f", 0.6, "banner", "noise"], ["concrete_black", "Bê tông Đen", "#212121", 1.8, "concrete", "noise"], ["concrete_powder_black", "Bột bê tông Đen", "#212121", 0.6, "powder", "noise"], ["terracotta_black", "Đất nung Đen", "#212121", 1.5, "terracotta", "brick"], ["glazed_terracotta_black", "Gạch men Đen", "#212121", 1.5, "glazed", "noise"], ["stained_glass_black", "Kính nhuộm Đen", "#212121", 0.4, "glass", "noise"], ["carpet_black", "Thảm Đen", "#212121", 0.2, "carpet", "wool"], ["candle_black", "Nến Đen", "#212121", 0.2, "candle", "noise"], ["banner_black", "Cờ Đen", "#212121", 0.6, "banner", "noise"], ["oak_log", "Thân Sồi", "#8d6e63", 1.1, "wood", "noise"], ["oak_planks", "Ván Sồi", "#8d6e63", 1.1, "wood", "planks"], ["oak_leaves", "Lá Sồi", "#2e7d32", 0.3, "leaves", "noise"], ["oak_slab", "Tấm Sồi", "#8d6e63", 1.1, "slab", "planks"], ["oak_stairs", "Cầu thang Sồi", "#8d6e63", 1.1, "stairs", "planks"], ["oak_fence", "Hàng rào Sồi", "#8d6e63", 1.1, "fence", "planks"], ["oak_fence_gate", "Cổng rào Sồi", "#8d6e63", 1.1, "door", "planks"], ["oak_door", "Cửa Sồi", "#8d6e63", 1.1, "door", "planks"], ["oak_trapdoor", "Cửa sập Sồi", "#8d6e63", 1.1, "door", "planks"], ["oak_sapling", "Cây non Sồi", "#4caf50", 0.2, "sapling", "noise"], ["stripped_oak_log", "Thân Sồi đã bóc vỏ", "#c9a227", 1.1, "wood", "noise"], ["birch_planks", "Ván Bạch dương", "#d7ccc8", 1.1, "wood", "planks"], ["birch_leaves", "Lá Bạch dương", "#2e7d32", 0.3, "leaves", "noise"], ["birch_slab", "Tấm Bạch dương", "#d7ccc8", 1.1, "slab", "planks"], ["birch_stairs", "Cầu thang Bạch dương", "#d7ccc8", 1.1, "stairs", "planks"], ["birch_fence", "Hàng rào Bạch dương", "#d7ccc8", 1.1, "fence", "planks"], ["birch_fence_gate", "Cổng rào Bạch dương", "#d7ccc8", 1.1, "door", "planks"], ["birch_door", "Cửa Bạch dương", "#d7ccc8", 1.1, "door", "planks"], ["birch_trapdoor", "Cửa sập Bạch dương", "#d7ccc8", 1.1, "door", "planks"], ["birch_sapling", "Cây non Bạch dương", "#4caf50", 0.2, "sapling", "noise"], ["stripped_birch_log", "Thân Bạch dương đã bóc vỏ", "#c9a227", 1.1, "wood", "noise"], ["spruce_planks", "Ván Vân sam", "#5d4037", 1.1, "wood", "planks"], ["spruce_leaves", "Lá Vân sam", "#2e7d32", 0.3, "leaves", "noise"], ["spruce_slab", "Tấm Vân sam", "#5d4037", 1.1, "slab", "planks"], ["spruce_stairs", "Cầu thang Vân sam", "#5d4037", 1.1, "stairs", "planks"], ["spruce_fence", "Hàng rào Vân sam", "#5d4037", 1.1, "fence", "planks"], ["spruce_fence_gate", "Cổng rào Vân sam", "#5d4037", 1.1, "door", "planks"], ["spruce_door", "Cửa Vân sam", "#5d4037", 1.1, "door", "planks"], ["spruce_trapdoor", "Cửa sập Vân sam", "#5d4037", 1.1, "door", "planks"], ["spruce_sapling", "Cây non Vân sam", "#4caf50", 0.2, "sapling", "noise"], ["stripped_spruce_log", "Thân Vân sam đã bóc vỏ", "#c9a227", 1.1, "wood", "noise"], ["jungle_planks", "Ván Rừng nhiệt đới", "#795548", 1.1, "wood", "planks"], ["jungle_leaves", "Lá Rừng nhiệt đới", "#2e7d32", 0.3, "leaves", "noise"], ["jungle_slab", "Tấm Rừng nhiệt đới", "#795548", 1.1, "slab", "planks"], ["jungle_stairs", "Cầu thang Rừng nhiệt đới", "#795548", 1.1, "stairs", "planks"], ["jungle_fence", "Hàng rào Rừng nhiệt đới", "#795548", 1.1, "fence", "planks"], ["jungle_fence_gate", "Cổng rào Rừng nhiệt đới", "#795548", 1.1, "door", "planks"], ["jungle_door", "Cửa Rừng nhiệt đới", "#795548", 1.1, "door", "planks"], ["jungle_trapdoor", "Cửa sập Rừng nhiệt đới", "#795548", 1.1, "door", "planks"], ["jungle_sapling", "Cây non Rừng nhiệt đới", "#4caf50", 0.2, "sapling", "noise"], ["stripped_jungle_log", "Thân Rừng nhiệt đới đã bóc vỏ", "#c9a227", 1.1, "wood", "noise"], ["acacia_planks", "Ván Keo", "#a1887f", 1.1, "wood", "planks"], ["acacia_leaves", "Lá Keo", "#2e7d32", 0.3, "leaves", "noise"], ["acacia_slab", "Tấm Keo", "#a1887f", 1.1, "slab", "planks"], ["acacia_stairs", "Cầu thang Keo", "#a1887f", 1.1, "stairs", "planks"], ["acacia_fence", "Hàng rào Keo", "#a1887f", 1.1, "fence", "planks"], ["acacia_fence_gate", "Cổng rào Keo", "#a1887f", 1.1, "door", "planks"], ["acacia_door", "Cửa Keo", "#a1887f", 1.1, "door", "planks"], ["acacia_trapdoor", "Cửa sập Keo", "#a1887f", 1.1, "door", "planks"], ["acacia_sapling", "Cây non Keo", "#4caf50", 0.2, "sapling", "noise"], ["stripped_acacia_log", "Thân Keo đã bóc vỏ", "#c9a227", 1.1, "wood", "noise"], ["dark_oak_planks", "Ván Sồi đậm", "#4e342e", 1.1, "wood", "planks"], ["dark_oak_leaves", "Lá Sồi đậm", "#2e7d32", 0.3, "leaves", "noise"], ["dark_oak_slab", "Tấm Sồi đậm", "#4e342e", 1.1, "slab", "planks"], ["dark_oak_stairs", "Cầu thang Sồi đậm", "#4e342e", 1.1, "stairs", "planks"], ["dark_oak_fence", "Hàng rào Sồi đậm", "#4e342e", 1.1, "fence", "planks"], ["dark_oak_fence_gate", "Cổng rào Sồi đậm", "#4e342e", 1.1, "door", "planks"], ["dark_oak_door", "Cửa Sồi đậm", "#4e342e", 1.1, "door", "planks"], ["dark_oak_trapdoor", "Cửa sập Sồi đậm", "#4e342e", 1.1, "door", "planks"], ["dark_oak_sapling", "Cây non Sồi đậm", "#4caf50", 0.2, "sapling", "noise"], ["stripped_dark_oak_log", "Thân Sồi đậm đã bóc vỏ", "#c9a227", 1.1, "wood", "noise"], ["mangrove_log", "Thân Đước", "#6d4c41", 1.1, "wood", "noise"], ["mangrove_planks", "Ván Đước", "#6d4c41", 1.1, "wood", "planks"], ["mangrove_leaves", "Lá Đước", "#2e7d32", 0.3, "leaves", "noise"], ["mangrove_slab", "Tấm Đước", "#6d4c41", 1.1, "slab", "planks"], ["mangrove_stairs", "Cầu thang Đước", "#6d4c41", 1.1, "stairs", "planks"], ["mangrove_fence", "Hàng rào Đước", "#6d4c41", 1.1, "fence", "planks"], ["mangrove_fence_gate", "Cổng rào Đước", "#6d4c41", 1.1, "door", "planks"], ["mangrove_door", "Cửa Đước", "#6d4c41", 1.1, "door", "planks"], ["mangrove_trapdoor", "Cửa sập Đước", "#6d4c41", 1.1, "door", "planks"], ["mangrove_sapling", "Cây non Đước", "#4caf50", 0.2, "sapling", "noise"], ["stripped_mangrove_log", "Thân Đước đã bóc vỏ", "#c9a227", 1.1, "wood", "noise"], ["cherry_log", "Thân Anh đào", "#f48fb1", 1.1, "wood", "noise"], ["cherry_planks", "Ván Anh đào", "#f48fb1", 1.1, "wood", "planks"], ["cherry_leaves", "Lá Anh đào", "#2e7d32", 0.3, "leaves", "noise"], ["cherry_slab", "Tấm Anh đào", "#f48fb1", 1.1, "slab", "planks"], ["cherry_stairs", "Cầu thang Anh đào", "#f48fb1", 1.1, "stairs", "planks"], ["cherry_fence", "Hàng rào Anh đào", "#f48fb1", 1.1, "fence", "planks"], ["cherry_fence_gate", "Cổng rào Anh đào", "#f48fb1", 1.1, "door", "planks"], ["cherry_door", "Cửa Anh đào", "#f48fb1", 1.1, "door", "planks"], ["cherry_trapdoor", "Cửa sập Anh đào", "#f48fb1", 1.1, "door", "planks"], ["cherry_sapling", "Cây non Anh đào", "#4caf50", 0.2, "sapling", "noise"], ["stripped_cherry_log", "Thân Anh đào đã bóc vỏ", "#c9a227", 1.1, "wood", "noise"], ["polished_stone", "Đá đánh bóng", "#808080", 1.5, "stone", "noise"], ["cut_stone", "Đá cắt", "#808080", 1.5, "stone", "noise"], ["chiseled_stone", "Đá chạm khắc", "#808080", 1.5, "stone", "noise"], ["stone_slab", "Tấm Đá", "#808080", 1.5, "slab", "noise"], ["stone_stairs", "Cầu thang Đá", "#808080", 1.5, "stairs", "noise"], ["stone_wall", "Tường Đá", "#808080", 1.5, "wall", "noise"], ["polished_cobblestone", "Đá cuội đánh bóng", "#8a8a8a", 1.5, "stone", "noise"], ["cut_cobblestone", "Đá cuội cắt", "#8a8a8a", 1.5, "stone", "noise"], ["chiseled_cobblestone", "Đá cuội chạm khắc", "#8a8a8a", 1.5, "stone", "noise"], ["cobblestone_slab", "Tấm Đá cuội", "#8a8a8a", 1.5, "slab", "noise"], ["cobblestone_stairs", "Cầu thang Đá cuội", "#8a8a8a", 1.5, "stairs", "noise"], ["cobblestone_wall", "Tường Đá cuội", "#8a8a8a", 1.5, "wall", "noise"], ["polished_stone_bricks", "Gạch đá đánh bóng", "#7a7a7a", 1.5, "stone", "noise"], ["cut_stone_bricks", "Gạch đá cắt", "#7a7a7a", 1.5, "stone", "noise"], ["chiseled_stone_bricks", "Gạch đá chạm khắc", "#7a7a7a", 1.5, "stone", "noise"], ["stone_bricks_slab", "Tấm Gạch đá", "#7a7a7a", 1.5, "slab", "noise"], ["stone_bricks_stairs", "Cầu thang Gạch đá", "#7a7a7a", 1.5, "stairs", "noise"], ["stone_bricks_wall", "Tường Gạch đá", "#7a7a7a", 1.5, "wall", "noise"], ["polished_mossy_stone_bricks", "Gạch đá rêu đánh bóng", "#6f8a58", 1.5, "stone", "noise"], ["cut_mossy_stone_bricks", "Gạch đá rêu cắt", "#6f8a58", 1.5, "stone", "noise"], ["chiseled_mossy_stone_bricks", "Gạch đá rêu chạm khắc", "#6f8a58", 1.5, "stone", "noise"], ["mossy_stone_bricks_slab", "Tấm Gạch đá rêu", "#6f8a58", 1.5, "slab", "noise"], ["mossy_stone_bricks_stairs", "Cầu thang Gạch đá rêu", "#6f8a58", 1.5, "stairs", "noise"], ["mossy_stone_bricks_wall", "Tường Gạch đá rêu", "#6f8a58", 1.5, "wall", "noise"], ["polished_granite", "Đá hoa cương đánh bóng", "#9c7a6a", 1.5, "stone", "noise"], ["cut_granite", "Đá hoa cương cắt", "#9c7a6a", 1.5, "stone", "noise"], ["chiseled_granite", "Đá hoa cương chạm khắc", "#9c7a6a", 1.5, "stone", "noise"], ["granite_slab", "Tấm Đá hoa cương", "#9c7a6a", 1.5, "slab", "noise"], ["granite_stairs", "Cầu thang Đá hoa cương", "#9c7a6a", 1.5, "stairs", "noise"], ["granite_wall", "Tường Đá hoa cương", "#9c7a6a", 1.5, "wall", "noise"], ["polished_diorite", "Đá diorit đánh bóng", "#cfcfcf", 1.5, "stone", "noise"], ["cut_diorite", "Đá diorit cắt", "#cfcfcf", 1.5, "stone", "noise"], ["chiseled_diorite", "Đá diorit chạm khắc", "#cfcfcf", 1.5, "stone", "noise"], ["diorite_slab", "Tấm Đá diorit", "#cfcfcf", 1.5, "slab", "noise"], ["diorite_stairs", "Cầu thang Đá diorit", "#cfcfcf", 1.5, "stairs", "noise"], ["diorite_wall", "Tường Đá diorit", "#cfcfcf", 1.5, "wall", "noise"], ["polished_andesite", "Đá andesit đánh bóng", "#8a8a8a", 1.5, "stone", "noise"], ["cut_andesite", "Đá andesit cắt", "#8a8a8a", 1.5, "stone", "noise"], ["chiseled_andesite", "Đá andesit chạm khắc", "#8a8a8a", 1.5, "stone", "noise"], ["andesite_slab", "Tấm Đá andesit", "#8a8a8a", 1.5, "slab", "noise"], ["andesite_stairs", "Cầu thang Đá andesit", "#8a8a8a", 1.5, "stairs", "noise"], ["andesite_wall", "Tường Đá andesit", "#8a8a8a", 1.5, "wall", "noise"], ["polished_deepslate", "Đá sâu đánh bóng", "#4a4a4a", 1.5, "stone", "noise"], ["cut_deepslate", "Đá sâu cắt", "#4a4a4a", 1.5, "stone", "noise"], ["chiseled_deepslate", "Đá sâu chạm khắc", "#4a4a4a", 1.5, "stone", "noise"], ["deepslate_slab", "Tấm Đá sâu", "#4a4a4a", 1.5, "slab", "noise"], ["deepslate_stairs", "Cầu thang Đá sâu", "#4a4a4a", 1.5, "stairs", "noise"], ["deepslate_wall", "Tường Đá sâu", "#4a4a4a", 1.5, "wall", "noise"], ["polished_blackstone", "Đá đen đánh bóng", "#2e2e2e", 1.5, "stone", "noise"], ["cut_blackstone", "Đá đen cắt", "#2e2e2e", 1.5, "stone", "noise"], ["chiseled_blackstone", "Đá đen chạm khắc", "#2e2e2e", 1.5, "stone", "noise"], ["blackstone_slab", "Tấm Đá đen", "#2e2e2e", 1.5, "slab", "noise"], ["blackstone_stairs", "Cầu thang Đá đen", "#2e2e2e", 1.5, "stairs", "noise"], ["blackstone_wall", "Tường Đá đen", "#2e2e2e", 1.5, "wall", "noise"], ["polished_sandstone", "Đá sa thạch đánh bóng", "#e0c279", 1.5, "stone", "noise"], ["cut_sandstone", "Đá sa thạch cắt", "#e0c279", 1.5, "stone", "noise"], ["chiseled_sandstone", "Đá sa thạch chạm khắc", "#e0c279", 1.5, "stone", "noise"], ["sandstone_slab", "Tấm Đá sa thạch", "#e0c279", 1.5, "slab", "noise"], ["sandstone_stairs", "Cầu thang Đá sa thạch", "#e0c279", 1.5, "stairs", "noise"], ["sandstone_wall", "Tường Đá sa thạch", "#e0c279", 1.5, "wall", "noise"], ["polished_red_sandstone", "Đá sa thạch đỏ đánh bóng", "#b5651d", 1.5, "stone", "noise"], ["cut_red_sandstone", "Đá sa thạch đỏ cắt", "#b5651d", 1.5, "stone", "noise"], ["chiseled_red_sandstone", "Đá sa thạch đỏ chạm khắc", "#b5651d", 1.5, "stone", "noise"], ["red_sandstone_slab", "Tấm Đá sa thạch đỏ", "#b5651d", 1.5, "slab", "noise"], ["red_sandstone_stairs", "Cầu thang Đá sa thạch đỏ", "#b5651d", 1.5, "stairs", "noise"], ["red_sandstone_wall", "Tường Đá sa thạch đỏ", "#b5651d", 1.5, "wall", "noise"], ["polished_quartz", "Thạch anh đánh bóng", "#e8e0d0", 1.5, "stone", "noise"], ["cut_quartz", "Thạch anh cắt", "#e8e0d0", 1.5, "stone", "noise"], ["chiseled_quartz", "Thạch anh chạm khắc", "#e8e0d0", 1.5, "stone", "noise"], ["quartz_slab", "Tấm Thạch anh", "#e8e0d0", 1.5, "slab", "noise"], ["quartz_stairs", "Cầu thang Thạch anh", "#e8e0d0", 1.5, "stairs", "noise"], ["quartz_wall", "Tường Thạch anh", "#e8e0d0", 1.5, "wall", "noise"], ["polished_prismarine", "Đá lăng kính đánh bóng", "#4db6ac", 1.5, "stone", "noise"], ["cut_prismarine", "Đá lăng kính cắt", "#4db6ac", 1.5, "stone", "noise"], ["chiseled_prismarine", "Đá lăng kính chạm khắc", "#4db6ac", 1.5, "stone", "noise"], ["prismarine_slab", "Tấm Đá lăng kính", "#4db6ac", 1.5, "slab", "noise"], ["prismarine_stairs", "Cầu thang Đá lăng kính", "#4db6ac", 1.5, "stairs", "noise"], ["prismarine_wall", "Tường Đá lăng kính", "#4db6ac", 1.5, "wall", "noise"], ["polished_purpur", "Đá purpur đánh bóng", "#b39ddb", 1.5, "stone", "noise"], ["cut_purpur", "Đá purpur cắt", "#b39ddb", 1.5, "stone", "noise"], ["chiseled_purpur", "Đá purpur chạm khắc", "#b39ddb", 1.5, "stone", "noise"], ["purpur_slab", "Tấm Đá purpur", "#b39ddb", 1.5, "slab", "noise"], ["purpur_stairs", "Cầu thang Đá purpur", "#b39ddb", 1.5, "stairs", "noise"], ["purpur_wall", "Tường Đá purpur", "#b39ddb", 1.5, "wall", "noise"], ["polished_nether_bricks", "Gạch địa ngục đánh bóng", "#5d4037", 1.5, "stone", "noise"], ["cut_nether_bricks", "Gạch địa ngục cắt", "#5d4037", 1.5, "stone", "noise"], ["chiseled_nether_bricks", "Gạch địa ngục chạm khắc", "#5d4037", 1.5, "stone", "noise"], ["nether_bricks_slab", "Tấm Gạch địa ngục", "#5d4037", 1.5, "slab", "noise"], ["nether_bricks_stairs", "Cầu thang Gạch địa ngục", "#5d4037", 1.5, "stairs", "noise"], ["nether_bricks_wall", "Tường Gạch địa ngục", "#5d4037", 1.5, "wall", "noise"], ["polished_end_stone_bricks", "Gạch đá End đánh bóng", "#d7d7a0", 1.5, "stone", "noise"], ["cut_end_stone_bricks", "Gạch đá End cắt", "#d7d7a0", 1.5, "stone", "noise"], ["chiseled_end_stone_bricks", "Gạch đá End chạm khắc", "#d7d7a0", 1.5, "stone", "noise"], ["end_stone_bricks_slab", "Tấm Gạch đá End", "#d7d7a0", 1.5, "slab", "noise"], ["end_stone_bricks_stairs", "Cầu thang Gạch đá End", "#d7d7a0", 1.5, "stairs", "noise"], ["end_stone_bricks_wall", "Tường Gạch đá End", "#d7d7a0", 1.5, "wall", "noise"], ["bed_white", "Giường Trắng", "#f5f5f5", 0.5, "bed", "noise"], ["shulker_box_white", "Hộp shulker Trắng", "#f5f5f5", 1.2, "chest", "noise"], ["glass_pane_white", "Tấm kính Trắng", "#f5f5f5", 0.4, "glass", "noise"], ["bed_orange", "Giường Cam", "#e67e22", 0.5, "bed", "noise"], ["shulker_box_orange", "Hộp shulker Cam", "#e67e22", 1.2, "chest", "noise"], ["glass_pane_orange", "Tấm kính Cam", "#e67e22", 0.4, "glass", "noise"], ["bed_magenta", "Giường Đỏ tươi", "#c2185b", 0.5, "bed", "noise"], ["shulker_box_magenta", "Hộp shulker Đỏ tươi", "#c2185b", 1.2, "chest", "noise"], ["glass_pane_magenta", "Tấm kính Đỏ tươi", "#c2185b", 0.4, "glass", "noise"], ["bed_light_blue", "Giường Xanh lơ", "#4fc3f7", 0.5, "bed", "noise"], ["shulker_box_light_blue", "Hộp shulker Xanh lơ", "#4fc3f7", 1.2, "chest", "noise"], ["glass_pane_light_blue", "Tấm kính Xanh lơ", "#4fc3f7", 0.4, "glass", "noise"], ["bed_yellow", "Giường Vàng", "#fdd835", 0.5, "bed", "noise"], ["shulker_box_yellow", "Hộp shulker Vàng", "#fdd835", 1.2, "chest", "noise"], ["glass_pane_yellow", "Tấm kính Vàng", "#fdd835", 0.4, "glass", "noise"], ["bed_lime", "Giường Xanh lá sáng", "#8bc34a", 0.5, "bed", "noise"], ["shulker_box_lime", "Hộp shulker Xanh lá sáng", "#8bc34a", 1.2, "chest", "noise"], ["glass_pane_lime", "Tấm kính Xanh lá sáng", "#8bc34a", 0.4, "glass", "noise"], ["bed_pink", "Giường Hồng", "#f48fb1", 0.5, "bed", "noise"], ["shulker_box_pink", "Hộp shulker Hồng", "#f48fb1", 1.2, "chest", "noise"], ["glass_pane_pink", "Tấm kính Hồng", "#f48fb1", 0.4, "glass", "noise"], ["bed_gray", "Giường Xám", "#757575", 0.5, "bed", "noise"], ["shulker_box_gray", "Hộp shulker Xám", "#757575", 1.2, "chest", "noise"], ["glass_pane_gray", "Tấm kính Xám", "#757575", 0.4, "glass", "noise"], ["bed_light_gray", "Giường Xám nhạt", "#bdbdbd", 0.5, "bed", "noise"], ["shulker_box_light_gray", "Hộp shulker Xám nhạt", "#bdbdbd", 1.2, "chest", "noise"], ["glass_pane_light_gray", "Tấm kính Xám nhạt", "#bdbdbd", 0.4, "glass", "noise"], ["bed_cyan", "Giường Xanh ngọc", "#00acc1", 0.5, "bed", "noise"], ["shulker_box_cyan", "Hộp shulker Xanh ngọc", "#00acc1", 1.2, "chest", "noise"], ["glass_pane_cyan", "Tấm kính Xanh ngọc", "#00acc1", 0.4, "glass", "noise"], ["bed_purple", "Giường Tím", "#7b1fa2", 0.5, "bed", "noise"], ["shulker_box_purple", "Hộp shulker Tím", "#7b1fa2", 1.2, "chest", "noise"], ["glass_pane_purple", "Tấm kính Tím", "#7b1fa2", 0.4, "glass", "noise"], ["bed_blue", "Giường Xanh dương", "#1e88e5", 0.5, "bed", "noise"], ["shulker_box_blue", "Hộp shulker Xanh dương", "#1e88e5", 1.2, "chest", "noise"], ["glass_pane_blue", "Tấm kính Xanh dương", "#1e88e5", 0.4, "glass", "noise"], ["bed_brown", "Giường Nâu", "#6d4c41", 0.5, "bed", "noise"], ["shulker_box_brown", "Hộp shulker Nâu", "#6d4c41", 1.2, "chest", "noise"], ["glass_pane_brown", "Tấm kính Nâu", "#6d4c41", 0.4, "glass", "noise"], ["bed_green", "Giường Xanh lá đậm", "#2e7d32", 0.5, "bed", "noise"], ["shulker_box_green", "Hộp shulker Xanh lá đậm", "#2e7d32", 1.2, "chest", "noise"], ["glass_pane_green", "Tấm kính Xanh lá đậm", "#2e7d32", 0.4, "glass", "noise"], ["bed_red", "Giường Đỏ", "#d32f2f", 0.5, "bed", "noise"], ["shulker_box_red", "Hộp shulker Đỏ", "#d32f2f", 1.2, "chest", "noise"], ["glass_pane_red", "Tấm kính Đỏ", "#d32f2f", 0.4, "glass", "noise"], ["bed_black", "Giường Đen", "#212121", 0.5, "bed", "noise"], ["shulker_box_black", "Hộp shulker Đen", "#212121", 1.2, "chest", "noise"], ["glass_pane_black", "Tấm kính Đen", "#212121", 0.4, "glass", "noise"], ["deepslate_coal_ore", "Quặng Than đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["deepslate_iron_ore", "Quặng Sắt đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["deepslate_copper_ore", "Quặng Đồng đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["deepslate_gold_ore", "Quặng Vàng đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["deepslate_diamond_ore", "Quặng Kim cương đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["deepslate_emerald_ore", "Quặng Ngọc lục bảo đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["deepslate_lapis_ore", "Quặng Lưu ly đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["deepslate_redstone_ore", "Quặng Đá đỏ đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["deepslate_quartz_ore", "Quặng Thạch anh đá sâu", "#4a4a4a", 1.8, "ore", "noise"], ["raw_iron_block", "Khối sắt thô", "#d8b98a", 1.6, "metal", "noise"], ["raw_gold_block", "Khối vàng thô", "#ffd54f", 1.6, "metal", "noise"], ["raw_copper_block", "Khối đồng thô", "#b87333", 1.6, "metal", "noise"], ["copper_block", "Khối đồng", "#b87333", 1.6, "metal", "noise"], ["cut_copper", "Đồng cắt", "#b87333", 1.6, "metal", "noise"], ["cut_copper_slab", "Tấm đồng cắt", "#b87333", 1.6, "metal", "noise"], ["cut_copper_stairs", "Cầu thang đồng cắt", "#b87333", 1.6, "metal", "noise"], ["exposed_copper", "Đồng phơi", "#a67c52", 1.6, "metal", "noise"], ["weathered_copper", "Đồng phong hóa", "#7ba05b", 1.6, "metal", "noise"], ["oxidized_copper", "Đồng oxy hóa", "#4f8a6b", 1.6, "metal", "noise"], ["waxed_copper_block", "Khối đồng sáp", "#b87333", 1.6, "metal", "noise"], ["waxed_cut_copper", "Đồng cắt sáp", "#b87333", 1.6, "metal", "noise"], ["copper_grate", "Lưới đồng", "#b87333", 1.6, "metal", "noise"], ["copper_bulb", "Bóng đèn đồng", "#ffd54f", 1.6, "metal", "noise"], ["chiseled_copper", "Đồng chạm khắc", "#b87333", 1.6, "metal", "noise"], ["tube_coral_block", "Khối san hô Ống", "#5c6bc0", 1.2, "coral", "noise"], ["dead_tube_coral_block", "Khối san hô chết Ống", "#8a8a8a", 1.2, "coral", "noise"], ["tube_coral", "San hô Ống", "#5c6bc0", 0.3, "plant", "noise"], ["dead_tube_coral", "San hô chết Ống", "#8a8a8a", 0.3, "plant", "noise"], ["tube_coral_fan", "Quạt san hô Ống", "#5c6bc0", 0.3, "plant", "noise"], ["brain_coral_block", "Khối san hô Não", "#f48fb1", 1.2, "coral", "noise"], ["dead_brain_coral_block", "Khối san hô chết Não", "#8a8a8a", 1.2, "coral", "noise"], ["brain_coral", "San hô Não", "#f48fb1", 0.3, "plant", "noise"], ["dead_brain_coral", "San hô chết Não", "#8a8a8a", 0.3, "plant", "noise"], ["brain_coral_fan", "Quạt san hô Não", "#f48fb1", 0.3, "plant", "noise"], ["bubble_coral_block", "Khối san hô Bong bóng", "#ce93d8", 1.2, "coral", "noise"], ["dead_bubble_coral_block", "Khối san hô chết Bong bóng", "#8a8a8a", 1.2, "coral", "noise"], ["bubble_coral", "San hô Bong bóng", "#ce93d8", 0.3, "plant", "noise"], ["dead_bubble_coral", "San hô chết Bong bóng", "#8a8a8a", 0.3, "plant", "noise"], ["bubble_coral_fan", "Quạt san hô Bong bóng", "#ce93d8", 0.3, "plant", "noise"], ["fire_coral_block", "Khối san hô Lửa", "#e53935", 1.2, "coral", "noise"], ["dead_fire_coral_block", "Khối san hô chết Lửa", "#8a8a8a", 1.2, "coral", "noise"], ["fire_coral", "San hô Lửa", "#e53935", 0.3, "plant", "noise"], ["dead_fire_coral", "San hô chết Lửa", "#8a8a8a", 0.3, "plant", "noise"], ["fire_coral_fan", "Quạt san hô Lửa", "#e53935", 0.3, "plant", "noise"], ["horn_coral_block", "Khối san hô Sừng", "#fdd835", 1.2, "coral", "noise"], ["dead_horn_coral_block", "Khối san hô chết Sừng", "#8a8a8a", 1.2, "coral", "noise"], ["horn_coral", "San hô Sừng", "#fdd835", 0.3, "plant", "noise"], ["dead_horn_coral", "San hô chết Sừng", "#8a8a8a", 0.3, "plant", "noise"], ["horn_coral_fan", "Quạt san hô Sừng", "#fdd835", 0.3, "plant", "noise"], ["poppy", "Hoa anh túc", "#e53935", 0.2, "plant", "noise"], ["dandelion", "Bồ công anh", "#fdd835", 0.2, "plant", "noise"], ["blue_orchid", "Lan xanh", "#4fc3f7", 0.2, "plant", "noise"], ["allium", "Hoa allium", "#ce93d8", 0.2, "plant", "noise"], ["azure_bluet", "Hoa azure", "#e8e8e8", 0.2, "plant", "noise"], ["red_tulip", "Tulip đỏ", "#e53935", 0.2, "plant", "noise"], ["orange_tulip", "Tulip cam", "#e67e22", 0.2, "plant", "noise"], ["white_tulip", "Tulip trắng", "#f5f5f5", 0.2, "plant", "noise"], ["pink_tulip", "Tulip hồng", "#f48fb1", 0.2, "plant", "noise"], ["oxeye_daisy", "Cúc oxeye", "#f5f5f5", 0.2, "plant", "noise"], ["cornflower", "Hoa ngô", "#1e88e5", 0.2, "plant", "noise"], ["lily_of_the_valley", "Hoa linh lan", "#f5f5f5", 0.2, "plant", "noise"], ["wither_rose", "Hoa hồng héo", "#212121", 0.2, "plant", "noise"], ["sunflower", "Hoa hướng dương", "#fdd835", 0.2, "plant", "noise"], ["lilac", "Hoa tử đinh hương", "#ce93d8", 0.2, "plant", "noise"], ["rose_bush", "Bụi hồng", "#e53935", 0.2, "plant", "noise"], ["peony", "Hoa mẫu đơn", "#f48fb1", 0.2, "plant", "noise"], ["fern", "Dương xỉ", "#2e7d32", 0.2, "plant", "noise"], ["large_fern", "Dương xỉ lớn", "#2e7d32", 0.2, "plant", "noise"], ["grass_tuft", "Bụi cỏ", "#55a13c", 0.2, "plant", "noise"], ["tall_grass", "Cỏ cao", "#55a13c", 0.2, "plant", "noise"], ["seagrass", "Cỏ biển", "#2e7d32", 0.2, "plant", "noise"], ["kelp", "Tảo bẹ", "#2e7d32", 0.2, "plant", "noise"], ["bamboo", "Tre", "#7cb342", 0.2, "plant", "noise"], ["sugar_cane", "Mía", "#7cb342", 0.3, "crop", "noise"], ["vine", "Dây leo", "#2e7d32", 0.2, "plant", "noise"], ["lily_pad", "Lá sen", "#2e7d32", 0.2, "plant", "noise"], ["red_mushroom", "Nấm đỏ", "#e53935", 0.2, "plant", "noise"], ["brown_mushroom", "Nấm nâu", "#795548", 0.2, "plant", "noise"], ["mushroom_stem", "Thân nấm", "#e8e0d0", 0.2, "plant", "noise"], ["wheat", "Lúa mì", "#e6c34a", 0.3, "crop", "noise"], ["carrots", "Cà rốt", "#e67e22", 0.3, "crop", "noise"], ["potatoes", "Khoai tây", "#a1887f", 0.3, "crop", "noise"], ["beetroot", "Củ dền", "#c2185b", 0.3, "crop", "noise"], ["melon_stem", "Thân dưa", "#2e7d32", 0.3, "crop", "noise"], ["pumpkin_stem", "Thân bí", "#2e7d32", 0.3, "crop", "noise"], ["sweet_berry_bush", "Bụi dâu ngọt", "#e53935", 0.2, "plant", "noise"], ["glow_berries", "Quả phát sáng", "#fdd835", 0.2, "plant", "noise"], ["twisting_vines", "Dây leo xoắn", "#2e7d32", 0.2, "plant", "noise"], ["weeping_vines", "Dây leo rủ", "#c62828", 0.2, "plant", "noise"], ["furnace", "Lò nung", "#8a8a8a", 1.8, "furnace", "noise"], ["blast_furnace", "Lò cao", "#616161", 1.8, "furnace", "noise"], ["smoker", "Lò hun khói", "#6d4c41", 1.8, "furnace", "noise"], ["chest", "Rương", "#8d6e63", 1.2, "chest", "noise"], ["trapped_chest", "Rương bẫy", "#8d6e63", 1.2, "chest", "noise"], ["ender_chest", "Rương Ender", "#2b1b3d", 1.8, "chest", "noise"], ["enchanting_table", "Bàn phù phép", "#4a148c", 1.8, "enchant", "noise"], ["anvil", "Đe", "#616161", 1.8, "anvil", "noise"], ["chipped_anvil", "Đe sứt", "#616161", 1.8, "anvil", "noise"], ["damaged_anvil", "Đe hỏng", "#616161", 1.8, "anvil", "noise"], ["grindstone", "Đá mài", "#8a8a8a", 1.8, "grindstone", "noise"], ["smithing_table", "Bàn rèn", "#6d4c41", 1.2, "smithing", "noise"], ["fletching_table", "Bàn làm tên", "#8d6e63", 1.2, "fletching", "noise"], ["cartography_table", "Bàn vẽ bản đồ", "#8d6e63", 1.2, "cartography", "noise"], ["loom", "Khung dệt", "#8d6e63", 1.2, "loom", "noise"], ["stonecutter", "Máy cắt đá", "#8a8a8a", 1.8, "stonecutter", "noise"], ["composter", "Thùng ủ phân", "#6d4c41", 1.0, "composter", "noise"], ["barrel", "Thùng gỗ", "#8d6e63", 1.2, "chest", "noise"], ["cauldron", "Vạc", "#616161", 1.2, "cauldron", "noise"], ["brewing_stand", "Giá pha chế", "#616161", 1.2, "brewing", "noise"], ["beacon", "Đèn hiệu", "#4dd0e1", 1.8, "beacon", "noise"], ["jukebox", "Máy hát", "#6d4c41", 1.2, "jukebox", "noise"], ["note_block", "Khối nhạc", "#8d6e63", 1.0, "note", "noise"], ["dispenser", "Máy phát", "#8a8a8a", 1.8, "dispenser", "noise"], ["dropper", "Máy thả", "#8a8a8a", 1.8, "dropper", "noise"], ["hopper", "Phễu", "#616161", 1.8, "hopper", "noise"], ["observer", "Khối quan sát", "#8a8a8a", 1.8, "observer", "noise"], ["piston", "Piston", "#8d6e63", 1.2, "piston", "noise"], ["sticky_piston", "Piston dính", "#7cb342", 1.2, "piston", "noise"], ["redstone_lamp", "Đèn đá đỏ", "#fdd835", 0.6, "lamp", "noise"], ["redstone_torch", "Đuốc đá đỏ", "#e53935", 0.2, "redstone", "noise"], ["lever", "Cần gạt", "#8a8a8a", 0.4, "lever", "noise"], ["stone_button", "Nút đá", "#8a8a8a", 0.4, "button", "noise"], ["wood_button", "Nút gỗ", "#8d6e63", 0.4, "button", "noise"], ["stone_pressure_plate", "Tấm áp lực đá", "#8a8a8a", 0.4, "plate", "noise"], ["wood_pressure_plate", "Tấm áp lực gỗ", "#8d6e63", 0.4, "plate", "noise"], ["tripwire_hook", "Móc dây", "#8a8a8a", 0.4, "redstone", "noise"], ["daylight_detector", "Cảm biến ánh sáng", "#8d6e63", 0.6, "redstone", "noise"], ["target_block", "Bia tập bắn", "#f5f5f5", 0.6, "redstone", "noise"], ["lectern", "Bục giảng", "#8d6e63", 1.0, "lectern", "noise"], ["bell", "Chuông", "#fdd835", 0.8, "note", "noise"], ["soul_lantern", "Đèn lồng linh hồn", "#4fc3f7", 0.6, "light", "noise"], ["soul_torch", "Đuốc linh hồn", "#4fc3f7", 0.2, "light", "noise"], ["soul_campfire", "Lửa trại linh hồn", "#4fc3f7", 1.0, "light", "noise"], ["scaffolding", "Giàn giáo", "#b98a4e", 0.4, "functional", "noise"], ["ladder", "Thang", "#8d6e63", 0.4, "functional", "noise"], ["rail", "Đường ray", "#8a8a8a", 0.6, "rail", "noise"], ["powered_rail", "Ray điện", "#ffd54f", 0.6, "rail", "noise"], ["detector_rail", "Ray cảm biến", "#e53935", 0.6, "rail", "noise"], ["activator_rail", "Ray kích hoạt", "#ce93d8", 0.6, "rail", "noise"], ["redstone_dust", "Bụi đá đỏ", "#e53935", 0.2, "redstone", "noise"], ["iron_door", "Cửa sắt", "#b0bec5", 1.8, "door", "noise"], ["iron_trapdoor", "Cửa sập sắt", "#b0bec5", 1.8, "door", "noise"], ["chain", "Xích", "#616161", 0.8, "functional", "noise"], ["amethyst_cluster", "Cụm thạch anh tím", "#ce93d8", 0.8, "functional", "noise"], ["trial_spawner", "Máy triệu hồi thử thách", "#616161", 1.8, "functional", "noise"], ["vault", "Kho báu", "#8a8a8a", 1.8, "chest", "noise"], ["crafter", "Máy chế tạo", "#8a8a8a", 1.8, "crafting", "noise"], ["farmland", "Đất canh tác", "#5d4037", 0.6, "functional", "noise"], ["oak_sign", "Biển Sồi", "#8d6e63", 0.8, "sign", "planks"], ["oak_hanging_sign", "Biển treo Sồi", "#8d6e63", 0.8, "sign", "planks"], ["oak_boat", "Thuyền Sồi", "#8d6e63", 0.8, "boat", "planks"], ["oak_chest_boat", "Thuyền rương Sồi", "#8d6e63", 0.8, "boat", "planks"], ["oak_pressure_plate", "Tấm áp lực Sồi", "#8d6e63", 0.4, "plate", "planks"], ["oak_button", "Nút Sồi", "#8d6e63", 0.4, "button", "planks"], ["birch_sign", "Biển Bạch dương", "#d7ccc8", 0.8, "sign", "planks"], ["birch_hanging_sign", "Biển treo Bạch dương", "#d7ccc8", 0.8, "sign", "planks"], ["birch_boat", "Thuyền Bạch dương", "#d7ccc8", 0.8, "boat", "planks"], ["birch_chest_boat", "Thuyền rương Bạch dương", "#d7ccc8", 0.8, "boat", "planks"], ["birch_pressure_plate", "Tấm áp lực Bạch dương", "#d7ccc8", 0.4, "plate", "planks"], ["birch_button", "Nút Bạch dương", "#d7ccc8", 0.4, "button", "planks"], ["spruce_sign", "Biển Vân sam", "#5d4037", 0.8, "sign", "planks"], ["spruce_hanging_sign", "Biển treo Vân sam", "#5d4037", 0.8, "sign", "planks"], ["spruce_boat", "Thuyền Vân sam", "#5d4037", 0.8, "boat", "planks"], ["spruce_chest_boat", "Thuyền rương Vân sam", "#5d4037", 0.8, "boat", "planks"], ["spruce_pressure_plate", "Tấm áp lực Vân sam", "#5d4037", 0.4, "plate", "planks"], ["spruce_button", "Nút Vân sam", "#5d4037", 0.4, "button", "planks"], ["jungle_sign", "Biển Rừng nhiệt đới", "#795548", 0.8, "sign", "planks"], ["jungle_hanging_sign", "Biển treo Rừng nhiệt đới", "#795548", 0.8, "sign", "planks"], ["jungle_boat", "Thuyền Rừng nhiệt đới", "#795548", 0.8, "boat", "planks"], ["jungle_chest_boat", "Thuyền rương Rừng nhiệt đới", "#795548", 0.8, "boat", "planks"], ["jungle_pressure_plate", "Tấm áp lực Rừng nhiệt đới", "#795548", 0.4, "plate", "planks"], ["jungle_button", "Nút Rừng nhiệt đới", "#795548", 0.4, "button", "planks"], ["acacia_sign", "Biển Keo", "#a1887f", 0.8, "sign", "planks"], ["acacia_hanging_sign", "Biển treo Keo", "#a1887f", 0.8, "sign", "planks"], ["acacia_boat", "Thuyền Keo", "#a1887f", 0.8, "boat", "planks"], ["acacia_chest_boat", "Thuyền rương Keo", "#a1887f", 0.8, "boat", "planks"], ["acacia_pressure_plate", "Tấm áp lực Keo", "#a1887f", 0.4, "plate", "planks"], ["acacia_button", "Nút Keo", "#a1887f", 0.4, "button", "planks"], ["dark_oak_sign", "Biển Sồi đậm", "#4e342e", 0.8, "sign", "planks"], ["dark_oak_hanging_sign", "Biển treo Sồi đậm", "#4e342e", 0.8, "sign", "planks"], ["dark_oak_boat", "Thuyền Sồi đậm", "#4e342e", 0.8, "boat", "planks"], ["dark_oak_chest_boat", "Thuyền rương Sồi đậm", "#4e342e", 0.8, "boat", "planks"], ["dark_oak_pressure_plate", "Tấm áp lực Sồi đậm", "#4e342e", 0.4, "plate", "planks"], ["dark_oak_button", "Nút Sồi đậm", "#4e342e", 0.4, "button", "planks"], ["mangrove_sign", "Biển Đước", "#6d4c41", 0.8, "sign", "planks"], ["mangrove_hanging_sign", "Biển treo Đước", "#6d4c41", 0.8, "sign", "planks"], ["mangrove_boat", "Thuyền Đước", "#6d4c41", 0.8, "boat", "planks"], ["mangrove_chest_boat", "Thuyền rương Đước", "#6d4c41", 0.8, "boat", "planks"], ["mangrove_pressure_plate", "Tấm áp lực Đước", "#6d4c41", 0.4, "plate", "planks"], ["mangrove_button", "Nút Đước", "#6d4c41", 0.4, "button", "planks"], ["cherry_sign", "Biển Anh đào", "#f48fb1", 0.8, "sign", "planks"], ["cherry_hanging_sign", "Biển treo Anh đào", "#f48fb1", 0.8, "sign", "planks"], ["cherry_boat", "Thuyền Anh đào", "#f48fb1", 0.8, "boat", "planks"], ["cherry_chest_boat", "Thuyền rương Anh đào", "#f48fb1", 0.8, "boat", "planks"], ["cherry_pressure_plate", "Tấm áp lực Anh đào", "#f48fb1", 0.4, "plate", "planks"], ["cherry_button", "Nút Anh đào", "#f48fb1", 0.4, "button", "planks"], ["polished_stone_slab", "Tấm Đá đánh bóng", "#808080", 1.5, "slab", "noise"], ["polished_stone_stairs", "Cầu thang Đá đánh bóng", "#808080", 1.5, "stairs", "noise"], ["polished_stone_wall", "Tường Đá đánh bóng", "#808080", 1.5, "wall", "noise"], ["polished_cobblestone_slab", "Tấm Đá cuội đánh bóng", "#8a8a8a", 1.5, "slab", "noise"], ["polished_cobblestone_stairs", "Cầu thang Đá cuội đánh bóng", "#8a8a8a", 1.5, "stairs", "noise"], ["polished_cobblestone_wall", "Tường Đá cuội đánh bóng", "#8a8a8a", 1.5, "wall", "noise"], ["polished_stone_bricks_slab", "Tấm Gạch đá đánh bóng", "#7a7a7a", 1.5, "slab", "noise"], ["polished_stone_bricks_stairs", "Cầu thang Gạch đá đánh bóng", "#7a7a7a", 1.5, "stairs", "noise"], ["polished_stone_bricks_wall", "Tường Gạch đá đánh bóng", "#7a7a7a", 1.5, "wall", "noise"], ["polished_mossy_stone_bricks_slab", "Tấm Gạch đá rêu đánh bóng", "#6f8a58", 1.5, "slab", "noise"], ["polished_mossy_stone_bricks_stairs", "Cầu thang Gạch đá rêu đánh bóng", "#6f8a58", 1.5, "stairs", "noise"], ["polished_mossy_stone_bricks_wall", "Tường Gạch đá rêu đánh bóng", "#6f8a58", 1.5, "wall", "noise"], ["polished_granite_slab", "Tấm Đá hoa cương đánh bóng", "#9c7a6a", 1.5, "slab", "noise"], ["polished_granite_stairs", "Cầu thang Đá hoa cương đánh bóng", "#9c7a6a", 1.5, "stairs", "noise"], ["polished_granite_wall", "Tường Đá hoa cương đánh bóng", "#9c7a6a", 1.5, "wall", "noise"], ["polished_diorite_slab", "Tấm Đá diorit đánh bóng", "#cfcfcf", 1.5, "slab", "noise"], ["polished_diorite_stairs", "Cầu thang Đá diorit đánh bóng", "#cfcfcf", 1.5, "stairs", "noise"], ["polished_diorite_wall", "Tường Đá diorit đánh bóng", "#cfcfcf", 1.5, "wall", "noise"], ["polished_andesite_slab", "Tấm Đá andesit đánh bóng", "#8a8a8a", 1.5, "slab", "noise"], ["polished_andesite_stairs", "Cầu thang Đá andesit đánh bóng", "#8a8a8a", 1.5, "stairs", "noise"], ["polished_andesite_wall", "Tường Đá andesit đánh bóng", "#8a8a8a", 1.5, "wall", "noise"], ["polished_deepslate_slab", "Tấm Đá sâu đánh bóng", "#4a4a4a", 1.5, "slab", "noise"], ["polished_deepslate_stairs", "Cầu thang Đá sâu đánh bóng", "#4a4a4a", 1.5, "stairs", "noise"], ["polished_deepslate_wall", "Tường Đá sâu đánh bóng", "#4a4a4a", 1.5, "wall", "noise"], ["polished_blackstone_slab", "Tấm Đá đen đánh bóng", "#2e2e2e", 1.5, "slab", "noise"], ["polished_blackstone_stairs", "Cầu thang Đá đen đánh bóng", "#2e2e2e", 1.5, "stairs", "noise"], ["polished_blackstone_wall", "Tường Đá đen đánh bóng", "#2e2e2e", 1.5, "wall", "noise"], ["polished_sandstone_slab", "Tấm Đá sa thạch đánh bóng", "#e0c279", 1.5, "slab", "noise"], ["polished_sandstone_stairs", "Cầu thang Đá sa thạch đánh bóng", "#e0c279", 1.5, "stairs", "noise"], ["polished_sandstone_wall", "Tường Đá sa thạch đánh bóng", "#e0c279", 1.5, "wall", "noise"], ["polished_red_sandstone_slab", "Tấm Đá sa thạch đỏ đánh bóng", "#b5651d", 1.5, "slab", "noise"], ["polished_red_sandstone_stairs", "Cầu thang Đá sa thạch đỏ đánh bóng", "#b5651d", 1.5, "stairs", "noise"], ["polished_red_sandstone_wall", "Tường Đá sa thạch đỏ đánh bóng", "#b5651d", 1.5, "wall", "noise"], ["polished_quartz_slab", "Tấm Thạch anh đánh bóng", "#e8e0d0", 1.5, "slab", "noise"], ["polished_quartz_stairs", "Cầu thang Thạch anh đánh bóng", "#e8e0d0", 1.5, "stairs", "noise"], ["polished_quartz_wall", "Tường Thạch anh đánh bóng", "#e8e0d0", 1.5, "wall", "noise"], ["polished_prismarine_slab", "Tấm Đá lăng kính đánh bóng", "#4db6ac", 1.5, "slab", "noise"], ["polished_prismarine_stairs", "Cầu thang Đá lăng kính đánh bóng", "#4db6ac", 1.5, "stairs", "noise"], ["polished_prismarine_wall", "Tường Đá lăng kính đánh bóng", "#4db6ac", 1.5, "wall", "noise"], ["polished_purpur_slab", "Tấm Đá purpur đánh bóng", "#b39ddb", 1.5, "slab", "noise"], ["polished_purpur_stairs", "Cầu thang Đá purpur đánh bóng", "#b39ddb", 1.5, "stairs", "noise"], ["polished_purpur_wall", "Tường Đá purpur đánh bóng", "#b39ddb", 1.5, "wall", "noise"], ["polished_nether_bricks_slab", "Tấm Gạch địa ngục đánh bóng", "#5d4037", 1.5, "slab", "noise"], ["polished_nether_bricks_stairs", "Cầu thang Gạch địa ngục đánh bóng", "#5d4037", 1.5, "stairs", "noise"], ["polished_nether_bricks_wall", "Tường Gạch địa ngục đánh bóng", "#5d4037", 1.5, "wall", "noise"], ["polished_end_stone_bricks_slab", "Tấm Gạch đá End đánh bóng", "#d7d7a0", 1.5, "slab", "noise"], ["polished_end_stone_bricks_stairs", "Cầu thang Gạch đá End đánh bóng", "#d7d7a0", 1.5, "stairs", "noise"], ["polished_end_stone_bricks_wall", "Tường Gạch đá End đánh bóng", "#d7d7a0", 1.5, "wall", "noise"], ["crimson_planks", "Ván Đỏ thẫm", "#7b1f2b", 1.1, "wood", "planks"], ["crimson_log", "Thân Đỏ thẫm", "#7b1f2b", 1.1, "wood", "noise"], ["crimson_slab", "Tấm Đỏ thẫm", "#7b1f2b", 1.1, "slab", "planks"], ["crimson_stairs", "Cầu thang Đỏ thẫm", "#7b1f2b", 1.1, "stairs", "planks"], ["crimson_fence", "Hàng rào Đỏ thẫm", "#7b1f2b", 1.1, "fence", "planks"], ["crimson_door", "Cửa Đỏ thẫm", "#7b1f2b", 1.1, "door", "planks"], ["crimson_trapdoor", "Cửa sập Đỏ thẫm", "#7b1f2b", 1.1, "door", "planks"], ["crimson_sign", "Biển Đỏ thẫm", "#7b1f2b", 0.8, "sign", "planks"], ["crimson_button", "Nút Đỏ thẫm", "#7b1f2b", 0.4, "button", "planks"], ["crimson_pressure_plate", "Tấm áp lực Đỏ thẫm", "#7b1f2b", 0.4, "plate", "planks"], ["warped_planks", "Ván Xanh méo", "#2e7d6b", 1.1, "wood", "planks"], ["warped_log", "Thân Xanh méo", "#2e7d6b", 1.1, "wood", "noise"], ["warped_slab", "Tấm Xanh méo", "#2e7d6b", 1.1, "slab", "planks"], ["warped_stairs", "Cầu thang Xanh méo", "#2e7d6b", 1.1, "stairs", "planks"], ["warped_fence", "Hàng rào Xanh méo", "#2e7d6b", 1.1, "fence", "planks"], ["warped_door", "Cửa Xanh méo", "#2e7d6b", 1.1, "door", "planks"], ["warped_trapdoor", "Cửa sập Xanh méo", "#2e7d6b", 1.1, "door", "planks"], ["warped_sign", "Biển Xanh méo", "#2e7d6b", 0.8, "sign", "planks"], ["warped_button", "Nút Xanh méo", "#2e7d6b", 0.4, "button", "planks"], ["warped_pressure_plate", "Tấm áp lực Xanh méo", "#2e7d6b", 0.4, "plate", "planks"], ["sculk", "Sculk", "#1a2a2a", 0.6, "sculk", "noise"], ["sculk_vein", "Mạch sculk", "#1a2a2a", 0.3, "sculk", "noise"], ["sculk_catalyst", "Chất xúc tác sculk", "#1a2a2a", 1.2, "sculk", "noise"], ["sculk_shrieker", "Sculk hét", "#1a2a2a", 1.2, "sculk", "noise"], ["sculk_sensor", "Cảm biến sculk", "#1a2a2a", 1.2, "redstone", "noise"], ["reinforced_deepslate", "Đá sâu gia cố", "#2e2e2e", 5.0, "stone", "noise"], ["infested_stone", "Đá nhiễm khuẩn", "#808080", 1.0, "stone", "noise"], ["infested_cobblestone", "Đá cuội nhiễm khuẩn", "#8a8a8a", 1.0, "stone", "noise"], ["infested_stone_bricks", "Gạch đá nhiễm khuẩn", "#7a7a7a", 1.0, "stone", "noise"], ["infested_deepslate", "Đá sâu nhiễm khuẩn", "#4a4a4a", 1.0, "stone", "noise"], ["packed_ice", "Băng đóng", "#a5e5ff", 0.6, "ice", "noise"], ["blue_ice", "Băng xanh", "#4fc3f7", 0.6, "ice", "noise"], ["snow_block", "Khối tuyết", "#f5f5f5", 0.4, "stone", "noise"], ["powder_snow", "Tuyết bột", "#f5f5f5", 0.2, "functional", "noise"], ["frosted_ice", "Băng sương", "#a5e5ff", 0.4, "ice", "noise"], ["sea_pickle", "Dưa biển", "#7cb342", 0.4, "light", "noise"], ["coral_reef", "Rạn san hô", "#5c6bc0", 1.2, "coral", "noise"], ["wet_sponge", "Bọt biển ướt", "#c9a227", 1.0, "sponge", "noise"], ["dried_kelp_block", "Khối tảo khô", "#2e7d32", 1.0, "stone", "noise"], ["nether_wart_block", "Khối mụn địa ngục", "#c62828", 1.0, "plant", "noise"], ["warped_wart_block", "Khối mụn méo", "#2e7d6b", 1.0, "plant", "noise"], ["mushroom_block_red", "Khối nấm đỏ", "#e53935", 0.4, "plant", "noise"], ["mushroom_block_brown", "Khối nấm nâu", "#795548", 0.4, "plant", "noise"], ["bone_block", "Khối xương", "#f5f5f5", 1.2, "stone", "noise"], ["polished_tuff", "Đá tuff đánh bóng", "#8a8a8a", 1.5, "stone", "noise"], ["smooth_basalt", "Đá bazan nhẵn", "#616161", 1.5, "stone", "noise"], ["polished_basalt", "Đá bazan đánh bóng", "#616161", 1.5, "stone", "noise"], ["dripstone_block", "Khối thạch nhũ", "#b8a88a", 1.2, "stone", "noise"], ["pointed_dripstone", "Thạch nhũ nhọn", "#b8a88a", 0.6, "functional", "noise"], ["hanging_roots", "Rễ treo", "#795548", 0.3, "plant", "noise"], ["spore_blossom", "Hoa bào tử", "#f48fb1", 0.3, "plant", "noise"], ["azalea", "Đỗ quyên", "#7cb342", 0.4, "plant", "noise"], ["flowering_azalea", "Đỗ quyên nở hoa", "#f48fb1", 0.4, "plant", "noise"], ["moss_block", "Khối rêu", "#4caf50", 0.5, "plant", "noise"], ["moss_carpet", "Thảm rêu", "#4caf50", 0.2, "carpet", "noise"], ["big_dripleaf", "Lá lớn", "#2e7d32", 0.4, "plant", "noise"], ["small_dripleaf", "Lá nhỏ", "#2e7d32", 0.4, "plant", "noise"], ["cave_vines", "Dây leo hang", "#2e7d32", 0.3, "plant", "noise"], ["glow_lichen", "Địa y phát sáng", "#7cb342", 0.3, "light", "noise"], ["amethyst_bud_small", "Nụ thạch anh nhỏ", "#ce93d8", 0.4, "functional", "noise"], ["potted_poppy", "Chậu Hoa anh túc", "#b5651d", 0.3, "pot", "noise"], ["potted_dandelion", "Chậu Bồ công anh", "#b5651d", 0.3, "pot", "noise"], ["potted_blue_orchid", "Chậu Lan xanh", "#b5651d", 0.3, "pot", "noise"], ["potted_allium", "Chậu Hoa allium", "#b5651d", 0.3, "pot", "noise"], ["potted_azure_bluet", "Chậu Hoa azure", "#b5651d", 0.3, "pot", "noise"], ["potted_red_tulip", "Chậu Tulip đỏ", "#b5651d", 0.3, "pot", "noise"], ["potted_orange_tulip", "Chậu Tulip cam", "#b5651d", 0.3, "pot", "noise"], ["potted_white_tulip", "Chậu Tulip trắng", "#b5651d", 0.3, "pot", "noise"], ["potted_pink_tulip", "Chậu Tulip hồng", "#b5651d", 0.3, "pot", "noise"], ["potted_oxeye_daisy", "Chậu Cúc oxeye", "#b5651d", 0.3, "pot", "noise"], ["potted_cornflower", "Chậu Hoa ngô", "#b5651d", 0.3, "pot", "noise"], ["potted_lily_of_the_valley", "Chậu Hoa linh lan", "#b5651d", 0.3, "pot", "noise"], ["potted_wither_rose", "Chậu Hoa hồng héo", "#b5651d", 0.3, "pot", "noise"], ["potted_sunflower", "Chậu Hoa hướng dương", "#b5651d", 0.3, "pot", "noise"], ["potted_lilac", "Chậu Hoa tử đinh hương", "#b5651d", 0.3, "pot", "noise"], ["potted_rose_bush", "Chậu Bụi hồng", "#b5651d", 0.3, "pot", "noise"], ["potted_peony", "Chậu Hoa mẫu đơn", "#b5651d", 0.3, "pot", "noise"], ["potted_fern", "Chậu Dương xỉ", "#b5651d", 0.3, "pot", "noise"], ["potted_large_fern", "Chậu Dương xỉ lớn", "#b5651d", 0.3, "pot", "noise"], ["potted_grass_tuft", "Chậu Bụi cỏ", "#b5651d", 0.3, "pot", "noise"], ["potted_tall_grass", "Chậu Cỏ cao", "#b5651d", 0.3, "pot", "noise"], ["potted_seagrass", "Chậu Cỏ biển", "#b5651d", 0.3, "pot", "noise"], ["potted_kelp", "Chậu Tảo bẹ", "#b5651d", 0.3, "pot", "noise"], ["potted_bamboo", "Chậu Tre", "#b5651d", 0.3, "pot", "noise"], ["potted_sugar_cane", "Chậu Mía", "#b5651d", 0.3, "pot", "noise"], ["potted_vine", "Chậu Dây leo", "#b5651d", 0.3, "pot", "noise"], ["potted_lily_pad", "Chậu Lá sen", "#b5651d", 0.3, "pot", "noise"], ["potted_red_mushroom", "Chậu Nấm đỏ", "#b5651d", 0.3, "pot", "noise"], ["potted_brown_mushroom", "Chậu Nấm nâu", "#b5651d", 0.3, "pot", "noise"], ["potted_mushroom_stem", "Chậu Thân nấm", "#b5651d", 0.3, "pot", "noise"], ["potted_wheat", "Chậu Lúa mì", "#b5651d", 0.3, "pot", "noise"], ["potted_carrots", "Chậu Cà rốt", "#b5651d", 0.3, "pot", "noise"], ["potted_potatoes", "Chậu Khoai tây", "#b5651d", 0.3, "pot", "noise"], ["potted_beetroot", "Chậu Củ dền", "#b5651d", 0.3, "pot", "noise"], ["potted_melon_stem", "Chậu Thân dưa", "#b5651d", 0.3, "pot", "noise"], ["potted_pumpkin_stem", "Chậu Thân bí", "#b5651d", 0.3, "pot", "noise"], ["potted_sweet_berry_bush", "Chậu Bụi dâu ngọt", "#b5651d", 0.3, "pot", "noise"], ["potted_glow_berries", "Chậu Quả phát sáng", "#b5651d", 0.3, "pot", "noise"], ["potted_twisting_vines", "Chậu Dây leo xoắn", "#b5651d", 0.3, "pot", "noise"], ["potted_weeping_vines", "Chậu Dây leo rủ", "#b5651d", 0.3, "pot", "noise"], ["nether_coal_ore", "Quặng Than địa ngục", "#5d4037", 1.8, "ore", "noise"], ["raw_coal", "Than thô", "#1a1a1a", 1.2, "metal", "noise"], ["coal_ore_deep", "Quặng Than sâu", "#4a4a4a", 1.8, "ore", "noise"], ["nether_iron_ore", "Quặng Sắt địa ngục", "#5d4037", 1.8, "ore", "noise"], ["raw_iron", "Sắt thô", "#d8b98a", 1.2, "metal", "noise"], ["iron_ore_deep", "Quặng Sắt sâu", "#4a4a4a", 1.8, "ore", "noise"], ["nether_copper_ore", "Quặng Đồng địa ngục", "#5d4037", 1.8, "ore", "noise"], ["raw_copper", "Đồng thô", "#b87333", 1.2, "metal", "noise"], ["copper_ore_deep", "Quặng Đồng sâu", "#4a4a4a", 1.8, "ore", "noise"], ["nether_gold_ore", "Quặng Vàng địa ngục", "#5d4037", 1.8, "ore", "noise"], ["raw_gold", "Vàng thô", "#ffd54f", 1.2, "metal", "noise"], ["gold_ore_deep", "Quặng Vàng sâu", "#4a4a4a", 1.8, "ore", "noise"], ["nether_diamond_ore", "Quặng Kim cương địa ngục", "#5d4037", 1.8, "ore", "noise"], ["raw_diamond", "Kim cương thô", "#4dd0e1", 1.2, "metal", "noise"], ["diamond_ore_deep", "Quặng Kim cương sâu", "#4a4a4a", 1.8, "ore", "noise"], ["nether_emerald_ore", "Quặng Ngọc lục bảo địa ngục", "#5d4037", 1.8, "ore", "noise"], ["raw_emerald", "Ngọc lục bảo thô", "#2ecc71", 1.2, "metal", "noise"], ["emerald_ore_deep", "Quặng Ngọc lục bảo sâu", "#4a4a4a", 1.8, "ore", "noise"], ["nether_lapis_ore", "Quặng Lưu ly địa ngục", "#5d4037", 1.8, "ore", "noise"], ["raw_lapis", "Lưu ly thô", "#1e88e5", 1.2, "metal", "noise"], ["lapis_ore_deep", "Quặng Lưu ly sâu", "#4a4a4a", 1.8, "ore", "noise"], ["nether_redstone_ore", "Quặng Đá đỏ địa ngục", "#5d4037", 1.8, "ore", "noise"], ["raw_redstone", "Đá đỏ thô", "#e53935", 1.2, "metal", "noise"], ["redstone_ore_deep", "Quặng Đá đỏ sâu", "#4a4a4a", 1.8, "ore", "noise"], ["raw_quartz", "Thạch anh thô", "#e8e0d0", 1.2, "metal", "noise"], ["quartz_ore_deep", "Quặng Thạch anh sâu", "#4a4a4a", 1.8, "ore", "noise"], ["smooth_stone", "Đá nhẵn", "#808080", 1.5, "stone", "noise"], ["cracked_stone", "Đá vỡ", "#808080", 1.5, "stone", "noise"], ["mossy_stone", "Đá phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["smooth_cobblestone", "Đá cuội nhẵn", "#8a8a8a", 1.5, "stone", "noise"], ["cracked_cobblestone", "Đá cuội vỡ", "#8a8a8a", 1.5, "stone", "noise"], ["cobblestone_bricks", "Gạch Đá cuội", "#8a8a8a", 1.5, "stone", "brick"], ["smooth_stone_bricks", "Gạch đá nhẵn", "#7a7a7a", 1.5, "stone", "noise"], ["stone_bricks_bricks", "Gạch Gạch đá", "#7a7a7a", 1.5, "stone", "brick"], ["smooth_mossy_stone_bricks", "Gạch đá rêu nhẵn", "#6f8a58", 1.5, "stone", "noise"], ["cracked_mossy_stone_bricks", "Gạch đá rêu vỡ", "#6f8a58", 1.5, "stone", "noise"], ["mossy_mossy_stone_bricks", "Gạch đá rêu phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["mossy_stone_bricks_bricks", "Gạch Gạch đá rêu", "#6f8a58", 1.5, "stone", "brick"], ["smooth_granite", "Đá hoa cương nhẵn", "#9c7a6a", 1.5, "stone", "noise"], ["cracked_granite", "Đá hoa cương vỡ", "#9c7a6a", 1.5, "stone", "noise"], ["mossy_granite", "Đá hoa cương phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["granite_bricks", "Gạch Đá hoa cương", "#9c7a6a", 1.5, "stone", "brick"], ["smooth_diorite", "Đá diorit nhẵn", "#cfcfcf", 1.5, "stone", "noise"], ["cracked_diorite", "Đá diorit vỡ", "#cfcfcf", 1.5, "stone", "noise"], ["mossy_diorite", "Đá diorit phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["diorite_bricks", "Gạch Đá diorit", "#cfcfcf", 1.5, "stone", "brick"], ["smooth_andesite", "Đá andesit nhẵn", "#8a8a8a", 1.5, "stone", "noise"], ["cracked_andesite", "Đá andesit vỡ", "#8a8a8a", 1.5, "stone", "noise"], ["mossy_andesite", "Đá andesit phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["andesite_bricks", "Gạch Đá andesit", "#8a8a8a", 1.5, "stone", "brick"], ["smooth_deepslate", "Đá sâu nhẵn", "#4a4a4a", 1.5, "stone", "noise"], ["cracked_deepslate", "Đá sâu vỡ", "#4a4a4a", 1.5, "stone", "noise"], ["mossy_deepslate", "Đá sâu phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["deepslate_bricks", "Gạch Đá sâu", "#4a4a4a", 1.5, "stone", "brick"], ["smooth_blackstone", "Đá đen nhẵn", "#2e2e2e", 1.5, "stone", "noise"], ["cracked_blackstone", "Đá đen vỡ", "#2e2e2e", 1.5, "stone", "noise"], ["mossy_blackstone", "Đá đen phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["blackstone_bricks", "Gạch Đá đen", "#2e2e2e", 1.5, "stone", "brick"], ["smooth_sandstone", "Đá sa thạch nhẵn", "#e0c279", 1.5, "stone", "noise"], ["cracked_sandstone", "Đá sa thạch vỡ", "#e0c279", 1.5, "stone", "noise"], ["mossy_sandstone", "Đá sa thạch phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["sandstone_bricks", "Gạch Đá sa thạch", "#e0c279", 1.5, "stone", "brick"], ["smooth_red_sandstone", "Đá sa thạch đỏ nhẵn", "#b5651d", 1.5, "stone", "noise"], ["cracked_red_sandstone", "Đá sa thạch đỏ vỡ", "#b5651d", 1.5, "stone", "noise"], ["mossy_red_sandstone", "Đá sa thạch đỏ phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["red_sandstone_bricks", "Gạch Đá sa thạch đỏ", "#b5651d", 1.5, "stone", "brick"], ["smooth_quartz", "Thạch anh nhẵn", "#e8e0d0", 1.5, "stone", "noise"], ["cracked_quartz", "Thạch anh vỡ", "#e8e0d0", 1.5, "stone", "noise"], ["mossy_quartz", "Thạch anh phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["quartz_bricks", "Gạch Thạch anh", "#e8e0d0", 1.5, "stone", "brick"], ["smooth_prismarine", "Đá lăng kính nhẵn", "#4db6ac", 1.5, "stone", "noise"], ["cracked_prismarine", "Đá lăng kính vỡ", "#4db6ac", 1.5, "stone", "noise"], ["mossy_prismarine", "Đá lăng kính phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["prismarine_bricks", "Gạch Đá lăng kính", "#4db6ac", 1.5, "stone", "brick"], ["smooth_purpur", "Đá purpur nhẵn", "#b39ddb", 1.5, "stone", "noise"], ["cracked_purpur", "Đá purpur vỡ", "#b39ddb", 1.5, "stone", "noise"], ["mossy_purpur", "Đá purpur phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["purpur_bricks", "Gạch Đá purpur", "#b39ddb", 1.5, "stone", "brick"], ["smooth_nether_bricks", "Gạch địa ngục nhẵn", "#5d4037", 1.5, "stone", "noise"], ["cracked_nether_bricks", "Gạch địa ngục vỡ", "#5d4037", 1.5, "stone", "noise"], ["mossy_nether_bricks", "Gạch địa ngục phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["nether_bricks_bricks", "Gạch Gạch địa ngục", "#5d4037", 1.5, "stone", "brick"], ["smooth_end_stone_bricks", "Gạch đá End nhẵn", "#d7d7a0", 1.5, "stone", "noise"], ["cracked_end_stone_bricks", "Gạch đá End vỡ", "#d7d7a0", 1.5, "stone", "noise"], ["mossy_end_stone_bricks", "Gạch đá End phủ rêu", "#6f8a58", 1.5, "stone", "noise"], ["end_stone_bricks_bricks", "Gạch Gạch đá End", "#d7d7a0", 1.5, "stone", "brick"], ["stone_mossy_slab", "Tấm Đá rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["stone_mossy_stairs", "Cầu thang Đá rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["stone_mossy_wall", "Tường Đá rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_stone_slab", "Tấm Đá nứt", "#808080", 1.5, "slab", "noise"], ["cracked_stone_stairs", "Cầu thang Đá nứt", "#808080", 1.5, "stairs", "noise"], ["cracked_stone_wall", "Tường Đá nứt", "#808080", 1.5, "wall", "noise"], ["cobblestone_mossy_slab", "Tấm Đá cuội rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["cobblestone_mossy_stairs", "Cầu thang Đá cuội rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["cobblestone_mossy_wall", "Tường Đá cuội rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_cobblestone_slab", "Tấm Đá cuội nứt", "#8a8a8a", 1.5, "slab", "noise"], ["cracked_cobblestone_stairs", "Cầu thang Đá cuội nứt", "#8a8a8a", 1.5, "stairs", "noise"], ["cracked_cobblestone_wall", "Tường Đá cuội nứt", "#8a8a8a", 1.5, "wall", "noise"], ["stone_bricks_mossy_slab", "Tấm Gạch đá rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["stone_bricks_mossy_stairs", "Cầu thang Gạch đá rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["stone_bricks_mossy_wall", "Tường Gạch đá rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_stone_bricks_slab", "Tấm Gạch đá nứt", "#7a7a7a", 1.5, "slab", "noise"], ["cracked_stone_bricks_stairs", "Cầu thang Gạch đá nứt", "#7a7a7a", 1.5, "stairs", "noise"], ["cracked_stone_bricks_wall", "Tường Gạch đá nứt", "#7a7a7a", 1.5, "wall", "noise"], ["mossy_stone_bricks_mossy_slab", "Tấm Gạch đá rêu rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["mossy_stone_bricks_mossy_stairs", "Cầu thang Gạch đá rêu rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["mossy_stone_bricks_mossy_wall", "Tường Gạch đá rêu rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_mossy_stone_bricks_slab", "Tấm Gạch đá rêu nứt", "#6f8a58", 1.5, "slab", "noise"], ["cracked_mossy_stone_bricks_stairs", "Cầu thang Gạch đá rêu nứt", "#6f8a58", 1.5, "stairs", "noise"], ["cracked_mossy_stone_bricks_wall", "Tường Gạch đá rêu nứt", "#6f8a58", 1.5, "wall", "noise"], ["granite_mossy_slab", "Tấm Đá hoa cương rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["granite_mossy_stairs", "Cầu thang Đá hoa cương rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["granite_mossy_wall", "Tường Đá hoa cương rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_granite_slab", "Tấm Đá hoa cương nứt", "#9c7a6a", 1.5, "slab", "noise"], ["cracked_granite_stairs", "Cầu thang Đá hoa cương nứt", "#9c7a6a", 1.5, "stairs", "noise"], ["cracked_granite_wall", "Tường Đá hoa cương nứt", "#9c7a6a", 1.5, "wall", "noise"], ["diorite_mossy_slab", "Tấm Đá diorit rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["diorite_mossy_stairs", "Cầu thang Đá diorit rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["diorite_mossy_wall", "Tường Đá diorit rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_diorite_slab", "Tấm Đá diorit nứt", "#cfcfcf", 1.5, "slab", "noise"], ["cracked_diorite_stairs", "Cầu thang Đá diorit nứt", "#cfcfcf", 1.5, "stairs", "noise"], ["cracked_diorite_wall", "Tường Đá diorit nứt", "#cfcfcf", 1.5, "wall", "noise"], ["andesite_mossy_slab", "Tấm Đá andesit rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["andesite_mossy_stairs", "Cầu thang Đá andesit rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["andesite_mossy_wall", "Tường Đá andesit rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_andesite_slab", "Tấm Đá andesit nứt", "#8a8a8a", 1.5, "slab", "noise"], ["cracked_andesite_stairs", "Cầu thang Đá andesit nứt", "#8a8a8a", 1.5, "stairs", "noise"], ["cracked_andesite_wall", "Tường Đá andesit nứt", "#8a8a8a", 1.5, "wall", "noise"], ["deepslate_mossy_slab", "Tấm Đá sâu rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["deepslate_mossy_stairs", "Cầu thang Đá sâu rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["deepslate_mossy_wall", "Tường Đá sâu rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_deepslate_slab", "Tấm Đá sâu nứt", "#4a4a4a", 1.5, "slab", "noise"], ["cracked_deepslate_stairs", "Cầu thang Đá sâu nứt", "#4a4a4a", 1.5, "stairs", "noise"], ["cracked_deepslate_wall", "Tường Đá sâu nứt", "#4a4a4a", 1.5, "wall", "noise"], ["blackstone_mossy_slab", "Tấm Đá đen rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["blackstone_mossy_stairs", "Cầu thang Đá đen rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["blackstone_mossy_wall", "Tường Đá đen rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_blackstone_slab", "Tấm Đá đen nứt", "#2e2e2e", 1.5, "slab", "noise"], ["cracked_blackstone_stairs", "Cầu thang Đá đen nứt", "#2e2e2e", 1.5, "stairs", "noise"], ["cracked_blackstone_wall", "Tường Đá đen nứt", "#2e2e2e", 1.5, "wall", "noise"], ["sandstone_mossy_slab", "Tấm Đá sa thạch rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["sandstone_mossy_stairs", "Cầu thang Đá sa thạch rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["sandstone_mossy_wall", "Tường Đá sa thạch rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_sandstone_slab", "Tấm Đá sa thạch nứt", "#e0c279", 1.5, "slab", "noise"], ["cracked_sandstone_stairs", "Cầu thang Đá sa thạch nứt", "#e0c279", 1.5, "stairs", "noise"], ["cracked_sandstone_wall", "Tường Đá sa thạch nứt", "#e0c279", 1.5, "wall", "noise"], ["red_sandstone_mossy_slab", "Tấm Đá sa thạch đỏ rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["red_sandstone_mossy_stairs", "Cầu thang Đá sa thạch đỏ rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["red_sandstone_mossy_wall", "Tường Đá sa thạch đỏ rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_red_sandstone_slab", "Tấm Đá sa thạch đỏ nứt", "#b5651d", 1.5, "slab", "noise"], ["cracked_red_sandstone_stairs", "Cầu thang Đá sa thạch đỏ nứt", "#b5651d", 1.5, "stairs", "noise"], ["cracked_red_sandstone_wall", "Tường Đá sa thạch đỏ nứt", "#b5651d", 1.5, "wall", "noise"], ["quartz_mossy_slab", "Tấm Thạch anh rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["quartz_mossy_stairs", "Cầu thang Thạch anh rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["quartz_mossy_wall", "Tường Thạch anh rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_quartz_slab", "Tấm Thạch anh nứt", "#e8e0d0", 1.5, "slab", "noise"], ["cracked_quartz_stairs", "Cầu thang Thạch anh nứt", "#e8e0d0", 1.5, "stairs", "noise"], ["cracked_quartz_wall", "Tường Thạch anh nứt", "#e8e0d0", 1.5, "wall", "noise"], ["prismarine_mossy_slab", "Tấm Đá lăng kính rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["prismarine_mossy_stairs", "Cầu thang Đá lăng kính rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["prismarine_mossy_wall", "Tường Đá lăng kính rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_prismarine_slab", "Tấm Đá lăng kính nứt", "#4db6ac", 1.5, "slab", "noise"], ["cracked_prismarine_stairs", "Cầu thang Đá lăng kính nứt", "#4db6ac", 1.5, "stairs", "noise"], ["cracked_prismarine_wall", "Tường Đá lăng kính nứt", "#4db6ac", 1.5, "wall", "noise"], ["purpur_mossy_slab", "Tấm Đá purpur rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["purpur_mossy_stairs", "Cầu thang Đá purpur rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["purpur_mossy_wall", "Tường Đá purpur rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_purpur_slab", "Tấm Đá purpur nứt", "#b39ddb", 1.5, "slab", "noise"], ["cracked_purpur_stairs", "Cầu thang Đá purpur nứt", "#b39ddb", 1.5, "stairs", "noise"], ["cracked_purpur_wall", "Tường Đá purpur nứt", "#b39ddb", 1.5, "wall", "noise"], ["nether_bricks_mossy_slab", "Tấm Gạch địa ngục rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["nether_bricks_mossy_stairs", "Cầu thang Gạch địa ngục rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["nether_bricks_mossy_wall", "Tường Gạch địa ngục rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_nether_bricks_slab", "Tấm Gạch địa ngục nứt", "#5d4037", 1.5, "slab", "noise"], ["cracked_nether_bricks_stairs", "Cầu thang Gạch địa ngục nứt", "#5d4037", 1.5, "stairs", "noise"], ["cracked_nether_bricks_wall", "Tường Gạch địa ngục nứt", "#5d4037", 1.5, "wall", "noise"], ["end_stone_bricks_mossy_slab", "Tấm Gạch đá End rêu phong", "#6f8a58", 1.5, "slab", "noise"], ["end_stone_bricks_mossy_stairs", "Cầu thang Gạch đá End rêu phong", "#6f8a58", 1.5, "stairs", "noise"], ["end_stone_bricks_mossy_wall", "Tường Gạch đá End rêu phong", "#6f8a58", 1.5, "wall", "noise"], ["cracked_end_stone_bricks_slab", "Tấm Gạch đá End nứt", "#d7d7a0", 1.5, "slab", "noise"], ["cracked_end_stone_bricks_stairs", "Cầu thang Gạch đá End nứt", "#d7d7a0", 1.5, "stairs", "noise"], ["cracked_end_stone_bricks_wall", "Tường Gạch đá End nứt", "#d7d7a0", 1.5, "wall", "noise"], ["snow_layer", "Lớp tuyết", "#f5f5f5", 0.2, "functional", "noise"], ["ice_spikes", "Gai băng", "#a5e5ff", 0.6, "ice", "noise"], ["frozen_water", "Nước đóng băng", "#a5e5ff", 0.6, "ice", "noise"], ["slush", "Tuyết tan", "#e8e8e8", 0.3, "functional", "noise"], ["hail_block", "Khối mưa đá", "#e8e8e8", 0.5, "ice", "noise"], ["glacier_ice", "Băng sông", "#4fc3f7", 0.6, "ice", "noise"], ["snowy_grass", "Cỏ tuyết", "#e8f5e9", 0.6, "functional", "noise"], ["permafrost", "Đất đóng băng", "#8d6e63", 0.8, "stone", "noise"],
["mob_spawner", "Máy sinh quái", "#616161", 1.8, "spawner", "noise"],
["redstone_repeater", "Bộ lặp đá đỏ", "#b71c1c", 0.6, "redstone", "noise"],
["comparator", "Bộ so sánh đá đỏ", "#8d6e63", 0.6, "redstone", "noise"],
["target", "Khối mục tiêu", "#e8e0d0", 1.0, "redstone", "noise"]];
const BLOCK_FAM = { 1:'grass', 2:'dirt', 3:'stone', 4:'wood', 5:'leaves', 6:'stone', 7:'sand', 8:'glass',
  9:'tnt', 10:'stone', 11:'wood', 12:'stone', 13:'ore', 14:'ore', 15:'ore', 16:'ore', 17:'snow', 18:'ice',
  19:'light', 20:'crafting', 21:'light', 22:'light', 23:'plant', 24:'plant', 25:'plant', 26:'functional',
  27:'wool', 28:'stone', 29:'light', 30:'bed', 31:'liquid', 32:'liquid', 33:'plant',
  34:'stone', 35:'functional', 36:'functional', 37:'stone', 38:'ore', 39:'stone', 40:'stone',
  41:'wood', 42:'wood', 43:'functional', 44:'functional', 45:'functional', 46:'stone', 47:'stone',
  48:'stone', 49:'stone', 50:'plant', 51:'plant', 52:'functional', 53:'stone', 54:'functional',
  55:'functional', 56:'dirt', 57:'dirt', 58:'dirt', 59:'wood', 60:'wood', 61:'wood', 62:'wood', 63:'wood',
  64:'stone', 65:'stone', 66:'stone', 67:'stone', 68:'stone', 69:'stone', 70:'stone', 71:'stone',
  72:'sand', 73:'wool', 74:'wool', 75:'wool', 76:'wool', 77:'wool', 78:'ore', 79:'ore', 80:'ore',
  81:'ore', 82:'metal', 83:'metal', 84:'metal', 85:'metal', 86:'metal', 87:'metal', 88:'metal',
  89:'redstone', 90:'slime', 91:'honey', 92:'sponge', 93:'light', 94:'stone', 95:'stone', 96:'stone',
  97:'functional', 98:'stone', 99:'stone', 100:'stone', 1001:'portal', 1002:'portal', 1003:'portal', 1004:'light' };
const GENERATED_FAM_PAT = {};
for (let i = 0; i < GENERATED_BLOCK_DATA.length; i++) {
    const [key, name, color, hard, fam, pat] = GENERATED_BLOCK_DATA[i];
    const id = 101 + i;
    BLOCK_TYPES[key.toUpperCase()] = id;
    BLOCK_DEFS[id] = { name, color };
    if (fam === 'glass' || fam === 'leaves') BLOCK_DEFS[id].transparent = true, BLOCK_DEFS[id].opacity = 0.5;
    BLOCK_HARDNESS[id] = hard;
    BLOCK_FAM[id] = fam;
    GENERATED_FAM_PAT[id] = pat || 'noise';
    ITEM_ORDER.push(id);
}

let selectedBlockType = BLOCK_TYPES.GRASS;


const obtainedItems = new Set();




let survivalSnapshot = null;
let selectedTool = null;

const HOTBAR_DEFAULT = [BLOCK_TYPES.GRASS, BLOCK_TYPES.DIRT, BLOCK_TYPES.STONE, BLOCK_TYPES.WOOD,
    BLOCK_TYPES.PLANKS, BLOCK_TYPES.COBBLESTONE, BLOCK_TYPES.TORCH,
    SPECIAL_ITEMS.sword.id, SPECIAL_ITEMS.pickaxe.id];
const hotbarSlots = HOTBAR_DEFAULT.slice();
let selectedHotbarIndex = 0;
function selectHotbarSlot(idx) {
    selectedHotbarIndex = ((idx % 9) + 9) % 9;
    const item = hotbarSlots[selectedHotbarIndex];
    if (SPECIAL_ITEMS[item]) { selectedTool = item; }
    else if (item === null || item === undefined) { selectedTool = null; selectedBlockType = null; }
    else if (typeof item === 'number') { selectedTool = null; selectedBlockType = item; }
    else { selectedTool = item; selectedBlockType = null; } 
    updateHotbarUI();
    updateHeldItem();
}
let myHealth = MAX_HEALTH;
let isDead = false;



let gameMode = 'creative';
let healthRegenTimer = 0;




function getBlockCount(type) { return craftingMaterials.get(type) || 0; }


let isFlying = false;
let spacePressCount = 0;
let lastSpacePressTime = 0;





function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}
function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function hash3(x, y, z) {
    const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return h - Math.floor(h);
}
function texHash2(x, y, seed) {
    const h = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return h - Math.floor(h);
}
function hexToRgb(hex) {
    const v = parseInt(hex.replace('#', ''), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}












function _satRGB(r, g, b, k) {
    const avg = (r + g + b) / 3;
    return [Math.min(255, Math.max(0, Math.round(avg + (r - avg) * k))),
            Math.min(255, Math.max(0, Math.round(avg + (g - avg) * k))),
            Math.min(255, Math.max(0, Math.round(avg + (b - avg) * k)))];
}
function _toneRGB(base, f) {
    return [Math.min(255, base[0] * f), Math.min(255, base[1] * f), Math.min(255, base[2] * f)];
}
function createPixelTexture(baseColorHex, noiseAmount = 0.15, pattern = 'noise') {
    const seed = hashString(baseColorHex + '|' + pattern);
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const base = hexToRgb(baseColorHex);
    
    const TONES = [0.55, 0.8, 1.0, 1.18, 1.34];

    for (let x = 0; x < 16; x++) {
        for (let y = 0; y < 16; y++) {
            const n1 = texHash2(x, y, seed);
            const n2 = texHash2(x >> 1, y >> 1, seed + 7);
            const n3 = texHash2(x >> 2, y >> 2, seed + 13);
            let rgb = _toneRGB(base, TONES[Math.floor(n2 * 5) % 5]);
            const j = (n1 - 0.5) * 10;
            rgb = [rgb[0] + j, rgb[1] + j * 0.7, rgb[2] - j * 0.3];

            if (pattern === 'dirt') {
                
                if (n2 < 0.13) rgb = _toneRGB([122, 112, 100], 0.9 + n1 * 0.3);
                else if (n2 > 0.9) rgb = _toneRGB(base, 1.35);
                else if (n1 < 0.07) rgb = _toneRGB(base, 0.55);
            } else if (pattern === 'grass_top') {
                
                const GRASS_PAL = [[0x4a, 0x8a, 0x2e], [0x5f, 0xae, 0x3f], [0x79, 0xc1, 0x4e], [0x6b, 0xb5, 0x38]];
                const pal = GRASS_PAL[Math.floor(n2 * 4) % 4];
                rgb = _toneRGB(pal, 0.95 + (n1 - 0.5) * 0.35 + (n3 - 0.5) * 0.2);
                if (n1 < 0.06) rgb = _toneRGB(pal, 0.65);
                else if (n1 > 0.94) rgb = [0x8a, 0xd1, 0x4a];
            } else if (pattern === 'bark') {
                
                const col = texHash2(x, 0, seed + 3);
                rgb = _toneRGB(base, 0.6 + col * 0.75);
                if (texHash2(x, y >> 2, seed + 5) < 0.12) rgb = _toneRGB(base, 0.45);
                if (x % 4 === 0) rgb = _toneRGB(base, 0.62);
            } else if (pattern === 'stone') {
                
                if (n2 < 0.1) rgb = _toneRGB(base, 0.5);
                else if (n3 > 0.82) rgb = _toneRGB(base, 1.3);
                else if (n1 < 0.08) rgb = _toneRGB(base, 0.62);
            } else if (pattern === 'cobble') {
                
                const cx = x >> 2, cy = y >> 2;
                if (x % 4 === 0 || y % 4 === 0) rgb = _toneRGB(base, 0.42);
                else {
                    rgb = _toneRGB(base, 0.75 + texHash2(cx, cy, seed + 21) * 0.55);
                    if (x % 4 === 1 && y % 4 === 1) rgb = _toneRGB(base, 1.35);
                }
            } else if (pattern === 'planks') {
                
                const row = y >> 2;
                if (y % 4 === 0) rgb = _toneRGB(base, 0.42);
                else {
                    rgb = _toneRGB(base, 0.82 + texHash2(0, row, seed + 11) * 0.38);
                    if (x === (row * 5 + 3) % 16) rgb = _toneRGB(base, 0.55);
                    if ((x + row) % 6 === 0) rgb = _toneRGB(base, 0.72);
                }
            } else if (pattern === 'leaves') {
                
                if (n1 < 0.16) rgb = _toneRGB(base, 0.28);
                else if (n1 > 0.92) rgb = _toneRGB(base, 1.45);
                else rgb = _toneRGB(base, 0.8 + n2 * 0.5);
            } else if (pattern === 'glow') {
                
                if (n1 < 0.2) rgb = [255, 230, 140];
                else if (n1 < 0.35) rgb = _toneRGB(base, 1.3);
                else rgb = _toneRGB(base, 0.85);
            } else if (pattern === 'lava') {
                
                const s = Math.sin(x * 0.7 + y * 0.4 + n3 * 6);
                if (s > 0.6) rgb = [255, 205, 60];
                else if (s < -0.6) rgb = [190, 45, 0];
                else rgb = _toneRGB([255, 110, 0], 1.0 + (n1 - 0.5) * 0.3);
            } else if (pattern === 'waves') {
                
                const band = Math.sin(y * 1.2 + x * 0.35);
                rgb = _toneRGB([0x2f, 0x66, 0xd0], 0.9 + band * 0.18);
                if (band > 0.85) rgb = [0x7d, 0xb5, 0xff];
            } else if (pattern === 'glass') {
                
                if (x === 0 || x === 15 || y === 0 || y === 15) rgb = [235, 245, 255];
                else if (x - y >= 1 && x - y <= 3) rgb = [220, 240, 255];
                else rgb = _toneRGB(base, 0.55);
            } else if (pattern === 'sand') {
                if (n2 < 0.2) rgb = _toneRGB(base, 0.78);
                else if (n2 > 0.85) rgb = _toneRGB(base, 1.25);
            } else if (pattern === 'snow') {
                rgb = [238 + (n1 - 0.5) * 12, 244 + (n1 - 0.5) * 8, 248];
                if (n2 < 0.12) rgb = [200, 215, 235];
            } else if (pattern === 'ice') {
                const band = Math.sin(x * 0.5 + y * 0.9);
                rgb = _toneRGB([0xa8, 0xd8, 0xea], 1 + band * 0.12);
                if (band > 0.9) rgb = [235, 248, 255];
                if (n1 < 0.06) rgb = [120, 170, 210];
            } else if (pattern === 'brick') {
                
                const row = y >> 2;
                const off = (row % 2) * 4;
                const bx = (x + off) % 8;
                if (y % 4 === 0 || bx === 0) rgb = [210, 200, 185];
                else rgb = _toneRGB(base, 0.85 + texHash2(bx >> 2, row, seed + 4) * 0.35);
            } else if (pattern === 'wood_rings') {
                const dist = Math.hypot(x - 7.5, y - 7.5);
                rgb = Math.round(dist) % 2 === 0 ? _toneRGB(base, 0.72) : _toneRGB(base, 1.12);
            } else if (pattern === 'obsidian') {
                rgb = _toneRGB(base, 0.7 + n2 * 0.5);
                if (n1 < 0.1) rgb = [0x9b, 0x6a, 0xff];
                else if (n1 > 0.95) rgb = [0x5b, 0x3a, 0xa1];
            } else if (pattern === 'crafting') {
                if (x === 0 || x === 15 || y === 0 || y === 15) rgb = _toneRGB(base, 0.5);
                else if (x === 5 || x === 10 || y === 5 || y === 10) rgb = _toneRGB(base, 0.68);
                else if ((x === 7 || x === 8) && (y === 3 || y === 4)) rgb = _toneRGB(base, 1.4);
                else if ((x === 11 || x === 12) && (y === 11 || y === 12)) rgb = _toneRGB(base, 1.4);
            } else if (pattern === 'torch') {
                if (x >= 6 && x <= 9 && y >= 4) rgb = _toneRGB([0x6b, 0x4c, 0x2e], 0.9 + n1 * 0.3);
                if (x >= 5 && x <= 10 && y <= 3) rgb = [255, 200, 80];
                if (x >= 7 && x <= 8 && y === 0) rgb = [255, 240, 180];
            } else if (pattern === 'lantern') {
                if (x === 0 || x === 15 || y === 0 || y === 15) rgb = [0x2e, 0x2e, 0x2e];
                else if (x >= 4 && x <= 11 && y >= 4 && y <= 11) rgb = [255, 220, 110];
                else rgb = _toneRGB(base, 0.6);
            } else if (pattern === 'pumpkin') {
                if (x % 4 === 0) rgb = _toneRGB(base, 0.6);
                if (y < 2) rgb = _toneRGB(base, 0.65);
                if (y === 7 && x >= 3 && x <= 5) rgb = [20, 12, 0];
                if (y === 7 && x >= 10 && x <= 12) rgb = [20, 12, 0];
                if (y === 11 && x >= 4 && x <= 11) rgb = [20, 12, 0];
            } else if (pattern === 'melon') {
                if (x % 4 === 1) rgb = _toneRGB(base, 0.5);
                if (y === 0 || y === 15) rgb = _toneRGB(base, 0.65);
            } else if (pattern === 'hay') {
                if (y % 4 === 0) rgb = _toneRGB(base, 0.55);
                else if ((x + y) % 7 === 0) rgb = _toneRGB(base, 0.75);
                else rgb = _toneRGB(base, 1.1);
            } else if (pattern === 'wool') {
                if ((x % 2 === 0) !== (y % 2 === 0)) rgb = _toneRGB(base, 0.88);
                else rgb = _toneRGB(base, 1.08);
                if (x % 5 === 0 && y % 3 === 0) rgb = _toneRGB(base, 0.8);
            } else if (pattern === 'bookshelf') {
                
                const BOOKS = [[0xc0392b, 0x2e86c1, 0x27ae60, 0xf1c40f, 0x8e44ad], [0xe67e22, 0x16a085, 0xd35400, 0x2980b9, 0xc0392b]];
                if (y === 0 || y === 15 || y === 6 || y === 10) rgb = _toneRGB(base, 0.5);
                else if (x === 0 || x === 15) rgb = _toneRGB(base, 0.6);
                else {
                    const row = y < 6 ? 0 : 1;
                    const col = Math.floor(texHash2(x, row, seed + 31) * 5) % 5;
                    const bc = BOOKS[row][col];
                    rgb = _toneRGB([bc >> 16 & 255, bc >> 8 & 255, bc & 255], 0.85 + n1 * 0.3);
                    if (x % 3 === 0) rgb = _toneRGB([bc >> 16 & 255, bc >> 8 & 255, bc & 255], 0.6);
                }
            } else if (pattern === 'campfire') {
                if (x < 2 || x > 13 || y > 13) rgb = _toneRGB(base, 0.5);
                else if (x >= 5 && x <= 10 && y >= 5 && y <= 12) rgb = [255, 160, 40];
                else if (x >= 6 && x <= 9 && y >= 8 && y <= 11) rgb = [255, 230, 120];
            } else if (pattern === 'bed') {
                if (y < 5) rgb = [255, 255, 255];
                if (y === 5 || y === 6) rgb = _toneRGB(base, 0.55);
                if (x === 0 || x === 15 || y === 0 || y === 15) rgb = _toneRGB(base, 0.62);
            } else if (pattern === 'cactus') {
                if (x % 4 === 0) rgb = _toneRGB(base, 0.55);
                else if (x % 4 === 2) rgb = _toneRGB(base, 1.3);
                if (y % 5 === 0) rgb = _toneRGB(base, 0.7);
                if (x % 8 === 3 && y % 4 === 2) rgb = [220, 240, 200];
            } else if (pattern === 'metal') {
                
                const band = Math.sin(y * 1.1);
                rgb = _toneRGB(base, 0.85 + band * 0.22);
                if (y === 0) rgb = _toneRGB(base, 1.4);
                if (y === 15) rgb = _toneRGB(base, 0.55);
                if (x % 8 === 0) rgb = _toneRGB(base, 0.8);
            } else if (pattern === 'sandstone') {
                
                if (y < 2 || y > 13) rgb = _toneRGB(base, 0.72);
                else if (y === 2 || y === 13) rgb = _toneRGB(base, 0.55);
                else rgb = _toneRGB(base, 0.95 + (n1 - 0.5) * 0.2);
            } else if (pattern === 'gravel') {
                
                const PEB = [[0x9e, 0x9e, 0x9e], [0x7a, 0x6a, 0x5a], [0xb8, 0xa8, 0x88], [0x5a, 0x5a, 0x5a], [0x8d, 0x7d, 0x6d]];
                const p = PEB[Math.floor(n2 * 5) % 5];
                rgb = _toneRGB(p, 0.85 + n1 * 0.35);
            } else if (pattern === 'deepslate') {
                
                if (y % 4 === 0) rgb = _toneRGB(base, 0.5);
                else rgb = _toneRGB(base, 0.8 + n2 * 0.4);
            } else if (pattern === 'netherrack') {
                
                if (n1 < 0.14) rgb = _toneRGB(base, 0.45);
                else if (n1 > 0.9) rgb = _toneRGB(base, 1.3);
            } else if (pattern === 'endstone') {
                
                if (n2 < 0.15) rgb = [0xb8, 0xc4, 0x8a];
                else rgb = _toneRGB(base, 0.92 + n1 * 0.2);
            } else if (pattern === 'prismarine') {
                
                if (x % 4 === 0 || y % 4 === 0) rgb = _toneRGB(base, 0.5);
                else rgb = _toneRGB(base, 0.85 + texHash2(x >> 2, y >> 2, seed + 41) * 0.4);
            } else if (pattern === 'quartz') {
                
                const row = y >> 2;
                if (y % 4 === 0 || (x + (row % 2) * 4) % 8 === 0) rgb = [0xb8, 0xb0, 0xa0];
                else rgb = _toneRGB(base, 0.95 + n1 * 0.1);
            } else if (pattern === 'moss') {
                
                if (n3 > 0.55) rgb = _toneRGB([0x4a, 0x8a, 0x2e], 0.85 + n1 * 0.3);
                else if (x % 4 === 0 || y % 4 === 0) rgb = _toneRGB(base, 0.45);
                else rgb = _toneRGB(base, 0.85 + n2 * 0.3);
            } else if (pattern === 'sponge') {
                
                if (n1 < 0.18) rgb = [0x5a, 0x4a, 0x1a];
                else rgb = _toneRGB(base, 0.9 + n2 * 0.25);
            } else if (pattern === 'slime') {
                rgb = _toneRGB(base, 0.85 + n2 * 0.3);
                if (x >= 5 && x <= 10 && y >= 5 && y <= 10) rgb = _toneRGB(base, 1.25);
                if (x === 2 && y === 2) rgb = [220, 255, 190];
            } else if (pattern === 'honey') {
                rgb = _toneRGB(base, 0.9 + n2 * 0.25);
                if (y % 4 === 0) rgb = _toneRGB(base, 0.7);
                if (x % 8 === 4 && y > 8) rgb = _toneRGB(base, 0.6);
            } else if (pattern === 'magma') {
                
                if (n1 < 0.12) rgb = [255, 140, 30];
                else if (n1 < 0.2) rgb = [255, 200, 90];
                else rgb = _toneRGB(base, 0.8 + n2 * 0.3);
            } else if (pattern === 'basalt') {
                if (x % 4 === 0) rgb = _toneRGB(base, 0.5);
                else rgb = _toneRGB(base, 0.75 + n2 * 0.4);
            } else if (pattern === 'blackstone') {
                if (n3 > 0.6) rgb = _toneRGB([0x6a, 0x6a, 0x6a], 0.9 + n1 * 0.3);
                else rgb = _toneRGB(base, 0.8 + n2 * 0.35);
            } else if (pattern === 'soul') {
                
                if (n1 < 0.1) rgb = _toneRGB(base, 0.5);
                if ((x === 5 || x === 10) && y === 5) rgb = _toneRGB(base, 0.35);
                if (y === 10 && x >= 6 && x <= 9) rgb = _toneRGB(base, 0.35);
            } else if (pattern === 'chorus') {
                if (y % 4 === 0) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.9 + n2 * 0.3);
                if (x % 8 === 4) rgb = _toneRGB(base, 1.2);
            } else if (pattern === 'amethyst') {
                
                if (n1 < 0.15) rgb = [0xe0, 0xb0, 0xff];
                else if (n1 < 0.3) rgb = _toneRGB(base, 1.3);
                else rgb = _toneRGB(base, 0.75 + n2 * 0.3);
            } else if (pattern === 'sealantern') {
                if (n1 < 0.2) rgb = [200, 255, 250];
                else if (n1 < 0.45) rgb = _toneRGB(base, 1.3);
                else rgb = _toneRGB(base, 0.8);
            } else if (pattern === 'furnace') {
                
                if (x >= 4 && x <= 11 && y >= 4 && y <= 11) rgb = [30, 20, 15];
                else if (x >= 6 && x <= 9 && y >= 6 && y <= 9) rgb = [255, 150, 40];
                else rgb = _toneRGB(base, 0.8 + n2 * 0.3);
            } else if (pattern === 'chest') {
                
                if (x === 0 || x === 15 || y === 0 || y === 15) rgb = _toneRGB(base, 0.55);
                else if (y % 4 === 0) rgb = _toneRGB(base, 0.7);
                else if (x >= 7 && x <= 8 && y >= 6 && y <= 8) rgb = [255, 215, 0];
                else rgb = _toneRGB(base, 0.9 + n1 * 0.2);
            } else if (pattern === 'door') {
                if (x === 0 || x === 15 || y === 0 || y === 15) rgb = _toneRGB(base, 0.55);
                else if (y === 7 || y === 8) rgb = _toneRGB(base, 0.65);
                else if (x >= 7 && x <= 8 && y >= 9 && y <= 11) rgb = [255, 215, 0];
                else rgb = _toneRGB(base, 0.85 + texHash2(0, y >> 2, seed + 17) * 0.3);
            } else if (pattern === 'redstone') {
                if (n1 < 0.15) rgb = [255, 80, 70];
                else if (n1 < 0.3) rgb = _toneRGB(base, 1.3);
                else rgb = _toneRGB(base, 0.8 + n2 * 0.3);
            } else if (pattern === 'powder') {
                rgb = _toneRGB(base, 0.85 + n2 * 0.3);
                if (n1 < 0.1) rgb = _toneRGB(base, 0.65);
            } else if (pattern === 'concrete') {
                rgb = _toneRGB(base, 0.92 + n2 * 0.16);
                if (n1 < 0.05) rgb = _toneRGB(base, 0.75);
            } else if (pattern === 'terracotta') {
                if (y % 5 === 0) rgb = _toneRGB(base, 0.72);
                else rgb = _toneRGB(base, 0.9 + n2 * 0.2);
            } else if (pattern === 'glazed') {
                
                const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
                if (d < 3) rgb = _toneRGB(base, 1.4);
                else if (d < 5) rgb = _toneRGB(base, 0.7);
                else rgb = _toneRGB(base, 0.95);
            } else if (pattern === 'carpet') {
                if (x === 0 || x === 15 || y === 0 || y === 15) rgb = _toneRGB(base, 0.65);
                else if ((x % 2 === 0) !== (y % 2 === 0)) rgb = _toneRGB(base, 0.88);
                else rgb = _toneRGB(base, 1.05);
            } else if (pattern === 'candle') {
                if (x >= 6 && x <= 9 && y >= 3) rgb = _toneRGB(base, 0.95 + n1 * 0.15);
                else if (x === 7 || x === 8) {
                    if (y === 1) rgb = [255, 220, 120];
                    else if (y === 2) rgb = [255, 150, 40];
                    else rgb = [40, 30, 20];
                } else rgb = _toneRGB(base, 0.6);
            } else if (pattern === 'banner') {
                if (y < 3) rgb = _toneRGB(base, 0.6);
                else if (x >= 6 && x <= 9 && y >= 5 && y <= 11) rgb = [255, 255, 255];
                else rgb = _toneRGB(base, 0.95 + n1 * 0.15);
            } else if (pattern === 'pot') {
                if (y < 3) rgb = _toneRGB(base, 0.6);
                else if (y === 3 || y === 4) rgb = _toneRGB(base, 1.2);
                else rgb = _toneRGB(base, 0.9 + n2 * 0.2);
            } else if (pattern === 'coral') {
                
                if (n1 < 0.25) rgb = _toneRGB(base, 1.35);
                else if (n1 < 0.4) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.9);
            } else if (pattern === 'sculk') {
                if (n1 < 0.12) rgb = [0x4d, 0xd0, 0xe1];
                else rgb = _toneRGB(base, 0.7 + n2 * 0.4);
            } else if (pattern === 'rail') {
                if (y === 5 || y === 10) rgb = [0xc0, 0xc0, 0xc0];
                else if (x % 4 === 0) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.85);
            } else if (pattern === 'fence') {
                if (x >= 6 && x <= 9) rgb = _toneRGB(base, 0.95 + n1 * 0.2);
                else if (y >= 5 && y <= 6) rgb = _toneRGB(base, 0.85);
                else rgb = _toneRGB(base, 0.45);
            } else if (pattern === 'sign') {
                if (y < 4 || y > 11) rgb = _toneRGB(base, 0.65);
                else if (y % 3 === 0) rgb = _toneRGB(base, 0.55);
                else rgb = _toneRGB(base, 0.95);
            } else if (pattern === 'plant') {
                if (x % 3 === 0) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.85 + n2 * 0.4);
                if (n1 > 0.9) rgb = _toneRGB(base, 1.35);
            } else if (pattern === 'crop') {
                if (y < 8) rgb = _toneRGB(base, 1.2);
                else rgb = _toneRGB([0x8a, 0x6d, 0x3b], 0.9 + n1 * 0.2);
            } else if (pattern === 'sapling') {
                if (x >= 7 && x <= 8 && y >= 6) rgb = _toneRGB([0x6b, 0x4c, 0x2e], 0.9);
                else if (n1 > 0.6) rgb = _toneRGB(base, 1.25);
                else rgb = _toneRGB(base, 0.8);
            } else if (pattern === 'flower') {
                if (x >= 6 && x <= 9 && y >= 3 && y <= 6) rgb = _toneRGB(base, 1.3);
                else if (x === 7 || x === 8) rgb = _toneRGB([0x2e, 0x7d, 0x32], 0.9);
                else rgb = _toneRGB([0x2e, 0x7d, 0x32], 0.75 + n1 * 0.3);
            } else if (pattern === 'button' || pattern === 'plate') {
                if (x === 0 || x === 15 || y === 0 || y === 15) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.9 + n2 * 0.25);
            } else if (pattern === 'lever') {
                if (x >= 7 && x <= 8 && y <= 6) rgb = _toneRGB(base, 1.2);
                else rgb = _toneRGB(base, 0.75 + n2 * 0.3);
            } else if (pattern === 'note') {
                if (y >= 6 && y <= 9) rgb = [240, 240, 240];
                else if (x % 4 === 0) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.9);
            } else if (pattern === 'piston') {
                if (y < 4) rgb = [0xd8, 0xd8, 0xd8];
                else if (y < 6) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.85 + n2 * 0.25);
            } else if (pattern === 'hopper') {
                if (y < 5) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.8 + n2 * 0.3);
                if (x === 0 || x === 15) rgb = _toneRGB(base, 0.5);
            } else if (pattern === 'observer') {
                if (x >= 5 && x <= 10 && y >= 5 && y <= 10) rgb = [30, 30, 30];
                else if (x === 7 || x === 8) rgb = [255, 80, 70];
                else rgb = _toneRGB(base, 0.85);
            } else if (pattern === 'dispenser') {
                if (x >= 6 && x <= 9 && y >= 6 && y <= 9) rgb = [25, 25, 25];
                else rgb = _toneRGB(base, 0.8 + n2 * 0.3);
            } else if (pattern === 'enchant') {
                if (n1 < 0.15) rgb = [0xce, 0x93, 0xd8];
                else rgb = _toneRGB(base, 0.7 + n2 * 0.4);
            } else if (pattern === 'anvil') {
                if (y < 4) rgb = _toneRGB(base, 1.25);
                else if (y < 7) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.85 + n2 * 0.25);
            } else if (pattern === 'cauldron') {
                if (y < 4) rgb = [0x3f, 0x66, 0xc8];
                else rgb = _toneRGB(base, 0.75 + n2 * 0.3);
            } else if (pattern === 'brewing') {
                if (x >= 4 && x <= 11 && y >= 4 && y <= 7) rgb = [255, 80, 90];
                else rgb = _toneRGB(base, 0.7 + n2 * 0.3);
            } else if (pattern === 'composter') {
                if (y % 4 === 0) rgb = _toneRGB(base, 0.55);
                else rgb = _toneRGB(base, 0.85 + texHash2(0, y >> 2, seed + 11) * 0.3);
            } else if (pattern === 'stonecutter') {
                if (x >= 7 && x <= 8) rgb = [0xe0, 0xe0, 0xe0];
                else rgb = _toneRGB(base, 0.8 + n2 * 0.3);
            } else if (pattern === 'beacon') {
                rgb = _toneRGB(base, 0.8 + n2 * 0.3);
                if (x >= 6 && x <= 9 && y >= 6 && y <= 9) rgb = [200, 245, 255];
            } else if (pattern === 'lectern') {
                if (y < 6) rgb = [240, 230, 200];
                else rgb = _toneRGB(base, 0.85 + n2 * 0.2);
            } else if (pattern === 'loom') {
                if (y < 5) rgb = [240, 230, 200];
                else rgb = _toneRGB(base, 0.85);
            } else if (pattern === 'grindstone') {
                if (x >= 5 && x <= 10 && y >= 5 && y <= 10) rgb = [0x9e, 0x9e, 0x9e];
                else rgb = _toneRGB(base, 0.8);
            } else if (pattern === 'smithing') {
                if (x >= 5 && x <= 10 && y >= 5 && y <= 8) rgb = [0x4a, 0x4a, 0x4a];
                else rgb = _toneRGB(base, 0.85 + n2 * 0.25);
            } else if (pattern === 'fletching') {
                if (x >= 6 && x <= 9 && y >= 4 && y <= 6) rgb = [240, 240, 240];
                else rgb = _toneRGB(base, 0.85);
            } else if (pattern === 'cartography') {
                if (x >= 4 && x <= 11 && y >= 4 && y <= 11) rgb = [240, 230, 200];
                else rgb = _toneRGB(base, 0.85);
            } else if (pattern === 'jukebox') {
                if (x >= 5 && x <= 10 && y >= 5 && y <= 10) rgb = [30, 30, 30];
                else rgb = _toneRGB(base, 0.85 + n2 * 0.2);
            } else if (pattern === 'boat') {
                if (y < 5) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.9 + n2 * 0.2);
            } else if (pattern === 'bedrock') {
                rgb = _toneRGB([0x21, 0x21, 0x21], 0.7 + n2 * 0.9);
                if (n1 < 0.12) rgb = [0x8a, 0x8a, 0x8a];
            } else if (pattern === 'clay') {
                if (n2 < 0.15) rgb = _toneRGB(base, 0.75);
                else rgb = _toneRGB(base, 0.95 + n1 * 0.15);
            } else if (pattern === 'purpur') {
                if (y % 4 === 0) rgb = _toneRGB(base, 0.6);
                else rgb = _toneRGB(base, 0.9 + n2 * 0.25);
            } else if (pattern === 'ore') {
                rgb = _toneRGB([0x80, 0x80, 0x80], 0.85 + n2 * 0.3);
                if (n1 < 0.08) rgb = _toneRGB([0x80, 0x80, 0x80], 0.55);
            }

            
            const sat = _satRGB(rgb[0], rgb[1], rgb[2], 1.3);
            ctx.fillStyle = `rgb(${sat[0]},${sat[1]},${sat[2]})`;
            ctx.fillRect(x, y, 1, 1);
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
}





function createGrassSideTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const seed = hashString('grass-side');
    const DIRT = [[0x8a, 0x64, 0x45], [0x6e, 0x4e, 0x32], [0xa3, 0x7a, 0x52], [0x7d, 0x5c, 0x3c]];
    const GRASS = [[0x55, 0xa0, 0x32], [0x68, 0xbd, 0x45], [0x84, 0xcf, 0x55], [0x74, 0xc2, 0x40]];
    for (let x = 0; x < 16; x++) {
        const greenDepth = 3 + Math.floor(texHash2(x, 0, seed) * 3); 
        for (let y = 0; y < 16; y++) {
            const n1 = texHash2(x, y, seed);
            const n2 = texHash2(x >> 1, y >> 1, seed + 7);
            const isGrass = y < greenDepth || (y === greenDepth && n1 < 0.3);
            const pal = isGrass ? GRASS[Math.floor(n2 * 4) % 4] : DIRT[Math.floor(n2 * 4) % 4];
            let f = 0.9 + (n1 - 0.5) * 0.3;
            if (!isGrass && n2 < 0.13) f *= 0.7; 
            const pr = Math.min(255, Math.max(0, Math.floor(pal[0] * f)));
            const pg = Math.min(255, Math.max(0, Math.floor(pal[1] * f)));
            const pb = Math.min(255, Math.max(0, Math.floor(pal[2] * f)));
            ctx.fillStyle = `rgb(${pr},${pg},${pb})`;
            ctx.fillRect(x, y, 1, 1);
        }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
}

function createTNTTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');

    for (let x = 0; x < 16; x++) {
        for (let y = 0; y < 16; y++) {
            const rng = mulberry32(1337);
            const factor = 1 + (rng() * 2 - 1) * 0.12;
            const r = Math.min(255, Math.floor(192 * factor));
            const g = Math.min(255, Math.floor(57 * factor));
            const b = Math.min(255, Math.floor(43 * factor));
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.fillRect(x, y, 1, 1);
        }
    }

    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(1, 5, 14, 6);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(1, 5, 14, 1);
    ctx.fillRect(1, 10, 14, 1);
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TNT', 8, 8);

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
}

function createOreTexture(baseColorHex, oreColorHex, noiseAmount = 0.2) {
    const rng = mulberry32(hashString(baseColorHex + '|' + oreColorHex));
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const baseRGB = parseInt(baseColorHex.replace('#', ''), 16);
    const br = (baseRGB >> 16) & 255, bg = (baseRGB >> 8) & 255, bb = baseRGB & 255;
    const oreRGB = parseInt(oreColorHex.replace('#', ''), 16);
    const or = (oreRGB >> 16) & 255, og = (oreRGB >> 8) & 255, ob = oreRGB & 255;
    
    for (let x = 0; x < 16; x++) {
        for (let y = 0; y < 16; y++) {
            const n2 = texHash2(x >> 1, y >> 1, hashString(baseColorHex));
            const tones = [0.6, 0.85, 1.0, 1.2];
            const f = tones[Math.floor(n2 * 4) % 4] * (1 + (rng() - 0.5) * 0.12);
            ctx.fillStyle = `rgb(${Math.min(255, Math.floor(br * f))},${Math.min(255, Math.floor(bg * f))},${Math.min(255, Math.floor(bb * f))})`;
            ctx.fillRect(x, y, 1, 1);
        }
    }
    
    
    const spots = 5 + Math.floor(rng() * 2);
    for (let i = 0; i < spots; i++) {
        const sx = 1 + Math.floor(rng() * 11);
        const sy = 1 + Math.floor(rng() * 11);
        const size = 2 + Math.floor(rng() * 2);
        for (let dx = 0; dx < size; dx++) {
            for (let dy = 0; dy < size; dy++) {
                const bright = (dx === 0 && dy === 0) ? 1.5 : 0.85 + rng() * 0.4;
                ctx.fillStyle = `rgb(${Math.min(255, Math.floor(or * bright))},${Math.min(255, Math.floor(og * bright))},${Math.min(255, Math.floor(ob * bright))})`;
                ctx.fillRect(Math.min(15, sx + dx), Math.min(15, sy + dy), 1, 1);
            }
        }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
}

const materials = {};
function initMaterials() {
    if (materials[BLOCK_TYPES.GRASS]) return;

    const grassTop = new THREE.MeshLambertMaterial({ map: createPixelTexture('#5fae3f', 0.22, 'grass_top') });
    const grassSide = new THREE.MeshLambertMaterial({ map: createGrassSideTexture() });
    const grassBottom = new THREE.MeshLambertMaterial({ map: createPixelTexture('#866043', 0.15, 'dirt') });
    materials[BLOCK_TYPES.GRASS] = [grassSide, grassSide, grassTop, grassBottom, grassSide, grassSide];

    materials[BLOCK_TYPES.DIRT] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#866043', 0.2, 'dirt') });
    materials[BLOCK_TYPES.STONE] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#8a8a8a', 0.22, 'stone') });

    const woodSide = new THREE.MeshLambertMaterial({ map: createPixelTexture('#6b5233', 0.14, 'bark') });
    const woodTop = new THREE.MeshLambertMaterial({ map: createPixelTexture('#b09a72', 0.15, 'wood_rings') });
    materials[BLOCK_TYPES.WOOD] = [woodSide, woodSide, woodTop, woodTop, woodSide, woodSide];

    materials[BLOCK_TYPES.LEAVES] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#2f7d33', 0.3, 'leaves'),
        transparent: true,
        opacity: 0.9
    });

    materials[BLOCK_TYPES.BRICK] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#c0392b', 0.15, 'brick') });
    materials[BLOCK_TYPES.SAND] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#dcd29b', 0.14, 'sand') });
    materials[BLOCK_TYPES.GLASS] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#d6ecff', 0.05, 'glass'),
        transparent: true,
        opacity: 0.35
    });
    materials[BLOCK_TYPES.TNT] = new THREE.MeshLambertMaterial({ map: createTNTTexture() });

    materials[BLOCK_TYPES.COBBLESTONE] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#8f8f8f', 0.22, 'cobble') });
    materials[BLOCK_TYPES.PLANKS] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#b0824e', 0.14, 'planks') });
    materials[BLOCK_TYPES.OBSIDIAN] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#2b1b3d', 0.18, 'obsidian') });
    materials[BLOCK_TYPES.COAL_ORE] = new THREE.MeshLambertMaterial({ map: createOreTexture('#808080', '#1a1a1a') });
    materials[BLOCK_TYPES.IRON_ORE] = new THREE.MeshLambertMaterial({ map: createOreTexture('#808080', '#d8b98a') });
    materials[BLOCK_TYPES.GOLD_ORE] = new THREE.MeshLambertMaterial({ map: createOreTexture('#808080', '#ffd54f') });
    materials[BLOCK_TYPES.DIAMOND_ORE] = new THREE.MeshLambertMaterial({ map: createOreTexture('#808080', '#4dd0e1') });
    materials[BLOCK_TYPES.SNOW] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#eef4f6', 0.1, 'snow') });
    materials[BLOCK_TYPES.ICE] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#a8d8ea', 0.08, 'ice'),
        transparent: true,
        opacity: 0.55
    });
    materials[BLOCK_TYPES.GLOWSTONE] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#ffd54f', 0.15, 'glow'),
        emissive: new THREE.Color(0x6b4f00)
    });
    materials[BLOCK_TYPES.CRAFTING_TABLE] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#a1763f', 0.1, 'crafting') });
    materials[BLOCK_TYPES.TORCH] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#8d6e63', 0.12, 'torch'),
        emissive: new THREE.Color(0x6b3f00)
    });
    materials[BLOCK_TYPES.LANTERN] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#ffd54f', 0.08, 'lantern'),
        emissive: new THREE.Color(0x8a5f00)
    });
    materials[BLOCK_TYPES.PUMPKIN] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#e67e22', 0.1, 'pumpkin') });
    materials[BLOCK_TYPES.MELON] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#4caf50', 0.12, 'melon') });
    materials[BLOCK_TYPES.HAY] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#e6c34a', 0.1, 'hay') });
    materials[BLOCK_TYPES.BOOKSHELF] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#8d6e63', 0.08, 'bookshelf') });
    materials[BLOCK_TYPES.WOOL] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#f5f5f5', 0.08, 'wool') });
    materials[BLOCK_TYPES.MOSSY_COBBLESTONE] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#6f8a58', 0.2, 'moss') });
    materials[BLOCK_TYPES.CAMPFIRE] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#6d4c41', 0.12, 'campfire'),
        emissive: new THREE.Color(0x7a2f00)
    });
    materials[BLOCK_TYPES.BED] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#c62828', 0.08, 'bed') });
    materials[BLOCK_TYPES.WATER] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#2f66d0', 0.1, 'waves'),
        transparent: true, opacity: 0.65
    });
    materials[BLOCK_TYPES.LAVA] = new THREE.MeshLambertMaterial({
        map: createPixelTexture('#ff6d00', 0.15, 'lava'),
        emissive: new THREE.Color(0x7a2d00)
    });
    materials[BLOCK_TYPES.CACTUS] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#2e7d32', 0.12, 'cactus') });
    const M = (id, hex, pat) => { materials[id] = new THREE.MeshLambertMaterial({ map: createPixelTexture(hex, 0.16, pat || 'noise') }); };
    const ORE = (id, oreHex) => { materials[id] = new THREE.MeshLambertMaterial({ map: createOreTexture('#808080', oreHex) }); };
    M(34, '#5d4037', 'netherrack'); M(35, '#4e342e', 'soul'); M(36, '#3e2723', 'soul'); M(37, '#5d4037', 'brick');
    ORE(38, '#e8e0d0'); M(39, '#4a4a4a', 'basalt'); M(40, '#2e2e2e', 'blackstone');
    M(41, '#7b1f2b', 'bark'); M(42, '#2e7d6b', 'bark'); M(43, '#c62828', 'grass_top'); M(44, '#00897b', 'grass_top');
    M(45, '#bf360c', 'magma'); M(46, '#d7d7a0', 'endstone'); M(47, '#cfcf9a', 'brick'); M(48, '#b39ddb', 'purpur'); M(49, '#b39ddb', 'purpur');
    M(50, '#8e7cc3', 'chorus'); M(51, '#ce93d8', 'chorus'); M(52, '#212121', 'obsidian'); M(53, '#212121', 'bedrock');
    M(54, '#9e9e9e', 'gravel'); M(55, '#a1887f', 'clay'); M(56, '#7a5a3a', 'dirt'); M(57, '#5d4037', 'dirt'); M(58, '#7b6d8a', 'dirt');
    M(59, '#d7ccc8', 'bark'); M(60, '#5d4037', 'bark'); M(61, '#795548', 'bark'); M(62, '#a1887f', 'bark'); M(63, '#4e342e', 'bark');
    M(64, '#7a7a7a', 'brick'); M(65, '#6f8a58', 'moss'); M(66, '#757575', 'brick');
    M(67, '#8a8a8a', 'stone'); M(68, '#cfcfcf', 'stone'); M(69, '#9c7a6a', 'stone'); M(70, '#e0c279', 'sandstone'); M(71, '#b5651d', 'sandstone');
    M(72, '#c97b4a', 'sand'); M(73, '#d32f2f', 'wool'); M(74, '#1e88e5', 'wool'); M(75, '#2e7d32', 'wool');
    M(76, '#fdd835', 'wool'); M(77, '#212121', 'wool');
    ORE(78, '#1e88e5'); ORE(79, '#2ecc71'); ORE(80, '#e53935');
    M(81, '#5d4037', 'obsidian'); M(82, '#4a4a4a', 'metal'); M(83, '#ffd54f', 'metal'); M(84, '#d8d8d8', 'metal'); M(85, '#4dd0e1', 'metal');
    M(86, '#2ecc71', 'metal'); M(87, '#1e88e5', 'metal'); M(88, '#1a1a1a', 'metal'); M(89, '#e53935', 'redstone');
    M(90, '#7cb342', 'slime'); M(91, '#ffb300', 'honey'); M(92, '#c9a227', 'sponge'); M(93, '#4dd0e1', 'sealantern');
    M(94, '#4db6ac', 'prismarine'); M(95, '#00695c', 'prismarine'); M(96, '#e8e0d0', 'quartz'); M(97, '#ce93d8', 'amethyst');
    M(98, '#4a4a4a', 'deepslate'); M(99, '#8a8a8a', 'stone'); M(100, '#e8e0d0', 'stone');
    materials[1001] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#7b1fa2', 0.2, 'glow'), transparent: true, opacity: 0.75, emissive: 0x7b1fa2 });
    materials[1002] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#212121', 0.2, 'glow'), transparent: true, opacity: 0.75, emissive: 0x111111 });
    materials[1003] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#7cb342', 0.15, 'brick') });
    materials[1004] = new THREE.MeshLambertMaterial({ map: createPixelTexture('#ff5a8a', 0.2, 'glow'), transparent: true, opacity: 0.9, emissive: 0xff2d78 });
    
    
    
    for (const m of Object.values(materials)) {
        const arr = Array.isArray(m) ? m : [m];
        arr.forEach(x => { x.vertexColors = true; });
    }
}

const ACHIEVEMENT_NAMES = {
    first_break: 'Đào block đầu tiên',
    first_night: 'Sống sót qua đêm đầu tiên',
    first_rain: 'Gặp cơn mưa đầu tiên',
    first_animal: 'Săn được động vật đầu tiên',
    first_zombie: 'Hạ gục Zombie đầu tiên',
    first_eat: 'Ăn lần đầu tiên',
    first_sleep: 'Ngủ qua đêm đầu tiên'
};
const unlockedAchievements = new Set();
try {
    const saved = JSON.parse(localStorage.getItem('mc_achievements') || '[]');
    if (Array.isArray(saved)) saved.forEach(id => unlockedAchievements.add(id));
} catch (e) {  }



function unlockAchievement(id) {
    if (!id || unlockedAchievements.has(id)) return;
    unlockedAchievements.add(id);
    try { localStorage.setItem('mc_achievements', JSON.stringify(Array.from(unlockedAchievements))); } catch (e) {}
    showNotice(`🏆 Thành tựu: ${ACHIEVEMENT_NAMES[id] || id}!`);
}





const ADVANCEMENT_TABS = {
    minecraft: '⛏️ Minecraft',
    nether: '🔥 Nether',
    end: '🐉 The End',
    adventure: '🗺️ Phiêu lưu',
    husbandry: '🌾 Chăn nuôi',
};
const ADVANCEMENTS = {
    
    minecraft: { tab: 'minecraft', name: 'Minecraft', desc: 'Mở kho đồ (phím E).', icon: '🎒', xp: 5 },
    stone_age: { tab: 'minecraft', name: 'Stone Age', desc: 'Đào đá bằng cúp.', icon: '🪨', parent: 'minecraft', xp: 5 },
    getting_an_upgrade: { tab: 'minecraft', name: 'Getting an Upgrade', desc: 'Chế cúp đá.', icon: '⛏️', parent: 'stone_age', xp: 5 },
    acquire_hardware: { tab: 'minecraft', name: 'Acquire Hardware', desc: 'Nung được thỏi sắt.', icon: '🔩', parent: 'getting_an_upgrade', xp: 10 },
    suit_up: { tab: 'minecraft', name: 'Suit Up', desc: 'Mặc một món giáp sắt.', icon: '🛡️', parent: 'acquire_hardware', xp: 10 },
    hot_stuff: { tab: 'minecraft', name: 'Hot Stuff', desc: 'Múc dung nham bằng xô.', icon: '🪣', parent: 'acquire_hardware', xp: 10 },
    we_need_to_go_deeper: { tab: 'minecraft', name: 'We Need to Go Deeper', desc: 'Lấy được Obsidian.', icon: '⬛', parent: 'hot_stuff', xp: 10 },
    diamonds: { tab: 'minecraft', name: 'Diamonds!', desc: 'Có được kim cương.', icon: '💎', parent: 'we_need_to_go_deeper', xp: 20 },
    cover_me_with_diamonds: { tab: 'minecraft', name: 'Cover Me with Diamonds', desc: 'Mặc đủ bộ giáp kim cương.', icon: '💠', parent: 'diamonds', xp: 20 },
    enchanter: { tab: 'minecraft', name: 'Enchanter', desc: 'Phù phép một món đồ.', icon: '✨', parent: 'diamonds', xp: 10 },
    overpowered: { tab: 'minecraft', name: 'Overpowered', desc: 'Ăn một quả táo vàng phù phép.', icon: '🌟', parent: 'diamonds', xp: 10 },
    sweet_dreams: { tab: 'minecraft', name: 'Sweet Dreams', desc: 'Ngủ trên giường qua đêm.', icon: '🛏️', parent: 'minecraft', xp: 5 },
    
    nether: { tab: 'nether', name: 'Nether', desc: 'Bước vào Địa Ngục.', icon: '🔥', parent: 'we_need_to_go_deeper', xp: 10 },
    return_to_sender: { tab: 'nether', name: 'Return to Sender', desc: 'Giết một con Ghast bằng chính cầu lửa của nó.', icon: '🎯', parent: 'nether', xp: 20 },
    into_fire: { tab: 'nether', name: 'Into Fire', desc: 'Nhặt được gậy Blaze.', icon: '🔥', parent: 'nether', xp: 10 },
    local_brewery: { tab: 'nether', name: 'Local Brewery', desc: 'Pha được một lọ thuốc.', icon: '🧪', parent: 'into_fire', xp: 10 },
    
    the_end: { tab: 'end', name: 'The End', desc: 'Bước vào The End.', icon: '🌌', parent: 'nether', xp: 10 },
    free_the_end: { tab: 'end', name: 'Free the End', desc: 'Đánh bại Rồng Ender!', icon: '🐉', parent: 'the_end', xp: 100 },
    the_end_again: { tab: 'end', name: 'The End... Again...', desc: 'Hồi sinh rồi đánh bại rồng lần nữa.', icon: '🥚', parent: 'free_the_end', xp: 100 },
    the_next_generation: { tab: 'end', name: 'The Next Generation', desc: 'Nhặt được trứng rồng.', icon: '🥚', parent: 'free_the_end', xp: 20 },
    
    adventure_time: { tab: 'adventure', name: 'Adventure Time', desc: 'Đặt chân tới mọi biome (11 biome Overworld).', icon: '🗺️', parent: 'minecraft', xp: 50 },
    monsters_hunted: { tab: 'adventure', name: 'Monsters Hunted', desc: 'Giết đủ mọi loại quái thù địch.', icon: '⚔️', parent: 'minecraft', xp: 50 },
    sniper_duel: { tab: 'adventure', name: 'Sniper Duel', desc: 'Bắn chết Skeleton từ cách 50 block.', icon: '🏹', parent: 'monsters_hunted', xp: 20 },
    
    a_seedy_place: { tab: 'husbandry', name: 'A Seedy Place', desc: 'Gieo một hạt giống.', icon: '🌱', parent: 'minecraft', xp: 5 },
    husbandry: { tab: 'husbandry', name: 'Husbandry', desc: 'Lai giống hai con vật.', icon: '❤️', parent: 'a_seedy_place', xp: 10 },
    fishy_business: { tab: 'husbandry', name: 'Fishy Business', desc: 'Câu được một con cá.', icon: '🎣', parent: 'a_seedy_place', xp: 5 },
};
const OVERWORLD_BIOMES = ['ocean', 'beach', 'mountains', 'desert', 'savanna', 'jungle', 'snow', 'taiga', 'swamp', 'forest', 'plains'];
const HOSTILE_SET = ['zombie', 'creeper', 'skeleton', 'spider', 'enderman', 'blaze', 'ghast', 'piglin', 'slime', 'magma_cube', 'phantom', 'guardian', 'vex', 'bogged'];
const BREED_FOOD = { cow: 'wheat_item', sheep: 'wheat_item', pig: 'carrot', chicken: 'wheat_seeds', horse: 'golden_apple', rabbit: 'carrot', fox: 'berries', wolf: 'rawMeat', cat: 'raw_fish', panda: 'bamboo', bee: 'flower', frog: 'slimeball', axolotl: 'raw_fish' };
let unlockedAdvancements = new Set();
try { unlockedAdvancements = new Set(JSON.parse(localStorage.getItem('mc_advancements') || '[]')); } catch (e) {}
let visitedBiomes = new Set();
try { visitedBiomes = new Set(JSON.parse(localStorage.getItem('mc_biomes') || '[]')); } catch (e) {}
let killedHostiles = new Set();
try { killedHostiles = new Set(JSON.parse(localStorage.getItem('mc_kills') || '[]')); } catch (e) {}
let dragonKillCount = 0;
let biomeTrackAcc = 0; 
let advToastTimer = null;
function showAdvancementToast(adv) {
    let el = document.getElementById('adv-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'adv-toast';
        el.style.cssText = 'position:fixed;top:14px;right:14px;z-index:120;max-width:320px;background:linear-gradient(135deg,#3b2d00,#5d4a00);border:2px solid #ffd54f;border-radius:8px;color:#fff;padding:10px 14px;font-family:monospace;box-shadow:0 4px 16px rgba(0,0,0,.5);transform:translateX(120%);transition:transform .35s ease;pointer-events:none;';
        document.body.appendChild(el);
    }
    el.innerHTML = `<div style="font-size:12px;color:#ffd54f">🏆 Tiến bộ đã đạt được!</div><div style="font-size:16px;font-weight:bold;margin:2px 0">${adv.icon} ${adv.name}</div><div style="font-size:12px;color:#ffe082">${adv.desc}</div>`;
    requestAnimationFrame(() => { el.style.transform = 'translateX(0)'; });
    clearTimeout(advToastTimer);
    advToastTimer = setTimeout(() => { el.style.transform = 'translateX(120%)'; }, 6000);
    playSound('levelup');
}
function unlockAdvancement(id) {
    if (!id || !ADVANCEMENTS[id] || unlockedAdvancements.has(id)) return;
    const adv = ADVANCEMENTS[id];
    
    if (adv.parent && !unlockedAdvancements.has(adv.parent)) {
        unlockedAdvancements.add(adv.parent);
        try { localStorage.setItem('mc_advancements', JSON.stringify(Array.from(unlockedAdvancements))); } catch (e) {}
    }
    unlockedAdvancements.add(id);
    try { localStorage.setItem('mc_advancements', JSON.stringify(Array.from(unlockedAdvancements))); } catch (e) {}
    showAdvancementToast(adv);
    if (adv.xp) gainXP(adv.xp);
    showNotice(`🏆 Tiến bộ: ${adv.name}! (+${adv.xp} XP)`);
}
function trackBiome() {
    if (!gameStarted || isDead || currentDimension !== 'overworld') return;
    const b = biomeAt(Math.round(player.position.x), Math.round(player.position.z));
    if (OVERWORLD_BIOMES.includes(b) && !visitedBiomes.has(b)) {
        visitedBiomes.add(b);
        try { localStorage.setItem('mc_biomes', JSON.stringify(Array.from(visitedBiomes))); } catch (e) {}
        if (visitedBiomes.size >= OVERWORLD_BIOMES.length) unlockAdvancement('adventure_time');
        else showNotice(`🗺️ Biome mới: ${b} (${visitedBiomes.size}/${OVERWORLD_BIOMES.length})`);
    }
}
function trackHostileKill(type) {
    if (!HOSTILE_SET.includes(type)) return;
    if (!killedHostiles.has(type)) {
        killedHostiles.add(type);
        try { localStorage.setItem('mc_kills', JSON.stringify(Array.from(killedHostiles))); } catch (e) {}
        if (HOSTILE_SET.every(t => killedHostiles.has(t))) unlockAdvancement('monsters_hunted');
    }
}

function clampBlockType(type) {
    const t = Math.round(Number(type));
    return BLOCK_DEFS[t] ? t : BLOCK_TYPES.STONE;
}


const _genTexCache = new Map();
function getBlockMaterial(type) {
    if (materials[type]) return materials[type];
    const def = BLOCK_DEFS[type];
    if (!def) return materials[BLOCK_TYPES.STONE];
    
    if (BLOCK_FAM[type] === 'ore') {
        const cacheKey = 'ore|' + def.color;
        let tex = _genTexCache.get(cacheKey);
        if (!tex) { tex = createOreTexture('#808080', def.color); _genTexCache.set(cacheKey, tex); }
        const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: !!(def.transparent), opacity: def.opacity || 1, vertexColors: true });
        materials[type] = mat;
        return mat;
    }
    
    
    
    const FAM_PATTERN = { concrete: 'concrete', powder: 'powder', terracotta: 'terracotta', glazed: 'glazed', glass: 'glass', carpet: 'carpet', candle: 'candle', banner: 'banner', wood: 'bark', leaves: 'leaves', slab: 'stone', stairs: 'stone', fence: 'fence', door: 'door', sapling: 'sapling', stone: 'stone', wall: 'cobble', bed: 'bed', chest: 'chest', metal: 'metal', coral: 'coral', plant: 'plant', crop: 'crop', furnace: 'furnace', enchant: 'enchant', anvil: 'anvil', grindstone: 'grindstone', smithing: 'smithing', fletching: 'fletching', cartography: 'cartography', loom: 'loom', stonecutter: 'stonecutter', composter: 'composter', cauldron: 'cauldron', brewing: 'brewing', beacon: 'beacon', jukebox: 'jukebox', note: 'note', dispenser: 'dispenser', dropper: 'dispenser', hopper: 'hopper', observer: 'observer', piston: 'piston', lamp: 'lantern', redstone: 'redstone', lever: 'lever', button: 'button', plate: 'plate', lectern: 'lectern', light: 'glow', functional: 'noise', rail: 'rail', crafting: 'crafting', sign: 'sign', boat: 'boat', sculk: 'sculk', ice: 'ice', sponge: 'sponge', pot: 'pot' };
    let pat = GENERATED_FAM_PAT[type];
    if (!pat || pat === 'noise') pat = FAM_PATTERN[BLOCK_FAM[type]] || 'noise';
    const cacheKey = def.color + '|' + pat;
    let tex = _genTexCache.get(cacheKey);
    if (!tex) { tex = createPixelTexture(def.color, 0.15, pat); _genTexCache.set(cacheKey, tex); }
    const fam = BLOCK_FAM[type];
    const mat = new THREE.MeshLambertMaterial({ map: tex,
        transparent: !!(def.transparent), opacity: def.opacity || 1, vertexColors: true });
    if (fam === 'light' || fam === 'lamp' || fam === 'candle') mat.emissive = new THREE.Color(def.color);
    materials[type] = mat;
    return mat;
}


let audioCtx = null;

let masterGainNode = null;
function getAudioContext() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtx) {
        audioCtx = new AudioCtor();
        masterGainNode = audioCtx.createGain();
        let vol = 0.8;
        try { vol = gameSettings.volume; } catch (e) {  }
        masterGainNode.gain.value = vol;
        masterGainNode.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}
function setMasterVolume(v) {
    gameSettings.volume = v;
    saveGameSettings();
    if (masterGainNode) masterGainNode.gain.value = v;
}


function applyAccessibilitySettings() {
    document.body.style.fontSize = (gameSettings.fontSize || 14) + 'px';
    document.body.classList.toggle('colorblind-mode', !!gameSettings.colorblind);
    document.body.classList.toggle('reduce-motion', !!gameSettings.reduceMotion);
    if (gameSettings.reduceMotion) { comfortSettings.shake = false; comfortSettings.headBob = false; }
}



let musicTimer = null;
function stopMusicLoop() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
function startMusicLoop() {
    if (musicTimer) return;
    musicTimer = setInterval(() => {
        if (!gameSettings.music || !gameStarted || document.hidden) return;
        const ctx = getAudioContext();
        if (!ctx || !masterGainNode) return;
        const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
        const f = scale[Math.floor(Math.random() * scale.length)];
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = f;
        g.gain.setValueAtTime(0.05, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
        osc.connect(g); g.connect(masterGainNode);
        osc.start(); osc.stop(ctx.currentTime + 1.4);
    }, 2600);
}

function playSound(type) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(masterGainNode || ctx.destination);

    const now = ctx.currentTime;
    if (type === 'break') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } else if (type === 'place') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
    } else if (type === 'pickup') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.07);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
    } else if (type === 'jump') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(300, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
    } else if (type === 'punch') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
    } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.18);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
    } else if (type === 'craft') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.linearRampToValueAtTime(660, now + 0.12);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
    } else if (type === 'oink') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.12);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } else if (type === 'moo') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.linearRampToValueAtTime(85, now + 0.35);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
    } else if (type === 'cluck') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
    } else if (type === 'baa') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.linearRampToValueAtTime(300, now + 0.25);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
    } else if (type === 'reset') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(550, now + 0.25);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
    } else if (type === 'fly_toggle') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(700, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
    } else if (type === 'ignite') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(700, now);
        osc.frequency.exponentialRampToValueAtTime(1400, now + 0.1);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } else if (type === 'explosion') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.55);
    } else if (type === 'sand') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.15);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
    } else if (type === 'inventory') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.linearRampToValueAtTime(380, now + 0.08);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
    } else if (type === 'eat') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
    } else if (type === 'cook') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.linearRampToValueAtTime(640, now + 0.18);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
    } else if (type === 'sleep') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.5);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.55);
    } else if (type === 'thunder') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(55, now);
        osc.frequency.exponentialRampToValueAtTime(20, now + 0.9);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.95);
        osc.start(now);
        osc.stop(now + 0.95);
    } else if (type === 'zombie') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.linearRampToValueAtTime(60, now + 0.35);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
    } else if (type === 'squeak') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(820, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.1);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } else if (type === 'yip') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.18);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
    } else if (type === 'step') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.06);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
    } else if (type === 'hiss') {
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(3000, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.5);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.55);
    } else if (type === 'levelup') {
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.setValueAtTime(659, now + 0.12);
        osc.frequency.setValueAtTime(784, now + 0.24);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
    } else {
        osc.start(now);
        osc.stop(now + 0.01);
    }
}


const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 40, 110);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 300);

const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: 'high-performance',
    precision: 'mediump'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 1 : Math.min(window.devicePixelRatio, 1.2));
document.body.appendChild(renderer.domElement);



scene.add(camera);
const heldItemMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshLambertMaterial({ color: 0xffffff })
);
heldItemMesh.scale.setScalar(0.32);
heldItemMesh.position.set(0.42, -0.38, -0.75);
heldItemMesh.rotation.set(0.3, 0.6, 0);
camera.add(heldItemMesh);
let heldSwing = 0;


const localAvatar = new THREE.Group();
const localAvatarMats = {};
(function initLocalAvatar() {
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xffcc80 });
    const shirtMat = new THREE.MeshLambertMaterial({ color: 0x3498db });
    const pantsMat = new THREE.MeshLambertMaterial({ color: 0x3f51b5 });
    localAvatarMats.head = skinMat; localAvatarMats.body = shirtMat; localAvatarMats.legs = pantsMat;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), skinMat); head.position.y = 1.45; localAvatar.add(head);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.75, 0.3), shirtMat); body.position.y = 0.85; localAvatar.add(body);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, 0.3), pantsMat); legL.position.set(-0.15, 0.35, 0); localAvatar.add(legL);
    const legR = legL.clone(); legR.position.x = 0.15; localAvatar.add(legR);
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), new THREE.MeshLambertMaterial({ color: 0xe0e0e0 }));
    helm.position.y = 1.45; helm.visible = false; helm.name = 'local-helmet'; localAvatar.add(helm);
    localAvatar.visible = false;
    scene.add(localAvatar);
})();
function updateLocalAvatarArmor() {
    if (!localAvatarMats.body) return;
    const c = armorSlots.chestplate && SPECIAL_ITEMS[armorSlots.chestplate];
    localAvatarMats.body.color.set(c ? c.color : '#3498db');
    const l = armorSlots.leggings && SPECIAL_ITEMS[armorSlots.leggings];
    localAvatarMats.legs.color.set(l ? l.color : '#3f51b5');
    const h = armorSlots.helmet && SPECIAL_ITEMS[armorSlots.helmet];
    const helm = localAvatar.getObjectByName('local-helmet');
    if (helm) { helm.visible = !!h; if (h) helm.material.color.set(SPECIAL_ITEMS[armorSlots.helmet].color); }
}
function updateLocalAvatar() {
    if (!localAvatar) return;
    const show = cameraMode !== 0 && !isDead && gameStarted;
    localAvatar.visible = show;
    if (!show) return;
    localAvatar.position.set(player.position.x, player.position.y - PLAYER_HEIGHT, player.position.z);
    localAvatar.rotation.y = euler.y + Math.PI;
}
function updateHeldItem() {
    if (!heldItemMesh) return;
    const item = currentItemKey();
    heldItemMesh.visible = item !== null && item !== undefined;
    if (!heldItemMesh.visible) return;
    const def = getItemDef(item);
    if (BLOCK_DEFS[Number(item)]) {
        shadeBoxGeometry(heldItemMesh.geometry);
        const mat = materials[Number(item)];
        heldItemMesh.material = Array.isArray(mat) ? mat[0] : mat;
    } else {
        heldItemMesh.material = new THREE.MeshLambertMaterial({ color: def.color });
    }
}
function swingHeldItem() { heldSwing = 1; }

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(new THREE.HemisphereLight(0xbfd9ff, 0x8a6a45, 0.5));
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfffaed, 0.85);
sunLight.position.set(25, 45, 15);
scene.add(sunLight);
scene.add(sunLight.target);

const moonLight = new THREE.DirectionalLight(0x9db4ff, 0.0);
moonLight.position.set(-25, -45, -15);
scene.add(moonLight);
scene.add(moonLight.target);

const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(5, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff2a8, fog: false })
);
scene.add(sunMesh);

const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3.6, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xdfe8ff, fog: false })
);
scene.add(moonMesh);

const starsGeometry = new THREE.BufferGeometry();
const STAR_COUNT = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 200 : 450;
const starPositions = new Float32Array(STAR_COUNT * 3);
for (let i = 0; i < STAR_COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = 210;
    starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
    starPositions[i * 3 + 1] = Math.abs(Math.cos(phi)) * radius;
    starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
}
starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starsMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.5,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false
});
const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);

const skyDayColor = new THREE.Color(0x7cb5e8);
const skySunsetColor = new THREE.Color(0xff9a5c);
const skyNightColor = new THREE.Color(0x0b1226);
const sunDayColor = new THREE.Color(0xfffaed);
const sunSetColor = new THREE.Color(0xff9a5c);
const ambientDayColor = new THREE.Color(0xffffff);
const ambientNightColor = new THREE.Color(0x6f86c9);
const cloudDayColor = new THREE.Color(0xffffff);
const cloudNightColor = new THREE.Color(0x2a3550);
const dayNightScratch = new THREE.Color();
const dayNightDir = new THREE.Vector3();
const timeVal = document.getElementById('time-val');
let lastClockText = '';

const weather = {
    raining: false,
    timer: 300,
    lightningTimer: 7,
    rainPoints: null,
    rainPositions: null,
    rainLevel: 0 
};


function nextWeatherDuration(raining) {
    return raining ? 60 + Math.random() * 90 : 300 + Math.random() * 420;
}
const weatherSkyColor = new THREE.Color(0x485462);
const weatherHudEl = document.getElementById('weather-val');
const lightningFlashEl = document.getElementById('lightning-flash');

function smoothstep01(edge0, edge1, value) {
    const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
}

let currentDimension = 'overworld';
const dimensionSpawns = { overworld: { x: 0, y: 20, z: 0 }, nether: { x: 0, y: 40, z: 0 }, end: { x: 0, y: 36, z: 0 } };
const dimensionDeltas = { overworld: null, nether: new Map(), end: new Map() };
const villages = []; 
let portalTimer = 0; let portalCooldown = 0; let dragonDefeated = false; let endPortalOpen = false;
function applyDayPhase() {
    if (currentDimension === 'nether') {
        scene.background.set(0x3a0a0a); scene.fog.color.set(0x3a0a0a);
        ambientLight.intensity = 0.5; ambientLight.color.set(0xff8a5c);
        sunLight.intensity = 0.1; moonLight.intensity = 0.05; starsMaterial.opacity = 0; stars.visible = false;
        sunMesh.visible = false; moonMesh.visible = false; return;
    }
    if (currentDimension === 'end') {
        scene.background.set(0x0b0b1a); scene.fog.color.set(0x0b0b1a);
        ambientLight.intensity = 0.45; ambientLight.color.set(0xb39ddb);
        sunLight.intensity = 0.15; moonLight.intensity = 0.1; starsMaterial.opacity = 0.9; stars.visible = true;
        sunMesh.visible = false; moonMesh.visible = false; return;
    }
    const angle = dayPhase * Math.PI * 2;
    const elevation = Math.sin(angle);
    const daylight = smoothstep01(-0.12, 0.22, elevation);
    const night = 1 - daylight;

    if (elevation >= 0) {
        dayNightScratch.copy(skySunsetColor).lerp(skyDayColor, smoothstep01(0, 0.38, elevation));
    } else {
        dayNightScratch.copy(skySunsetColor).lerp(skyNightColor, smoothstep01(0, 0.35, -elevation));
    }
    if (weather.rainLevel > 0) dayNightScratch.lerp(weatherSkyColor, 0.45 * weather.rainLevel);
    scene.background.copy(dayNightScratch);
    scene.fog.color.copy(dayNightScratch);

    ambientLight.intensity = (0.2 + 0.55 * daylight) * (1 - 0.38 * weather.rainLevel);
    ambientLight.color.copy(ambientNightColor).lerp(ambientDayColor, daylight);
    sunLight.intensity = 1.15 * daylight * (1 - 0.65 * weather.rainLevel);
    sunLight.color.copy(sunSetColor).lerp(sunDayColor, daylight);
    moonLight.intensity = 0.4 * night;

    dayNightDir.set(Math.cos(angle), elevation, 0.35).normalize();
    sunLight.position.set(
        player.position.x + dayNightDir.x * 70,
        player.position.y + Math.max(6, dayNightDir.y * 70),
        player.position.z + dayNightDir.z * 70
    );
    sunLight.target.position.copy(player.position);
    sunLight.target.updateMatrixWorld();

    moonLight.position.set(
        player.position.x - dayNightDir.x * 70,
        player.position.y + Math.max(6, -dayNightDir.y * 70),
        player.position.z - dayNightDir.z * 70
    );
    moonLight.target.position.copy(player.position);
    moonLight.target.updateMatrixWorld();

    sunMesh.position.copy(player.position).addScaledVector(dayNightDir, 180);
    moonMesh.position.copy(player.position).addScaledVector(dayNightDir, -180);
    sunMesh.visible = elevation > -0.18;
    moonMesh.visible = elevation < 0.18;

    stars.position.copy(player.position);
    starsMaterial.opacity = night * 0.9 * (1 - 0.85 * weather.rainLevel);
    stars.visible = starsMaterial.opacity > 0.02;

    if (cloudsMaterial) {
        cloudsMaterial.color.copy(cloudNightColor).lerp(cloudDayColor, daylight);
        cloudsMaterial.opacity = 0.25 + 0.6 * daylight;
    }

    if (timeVal) {
        const totalMinutes = Math.floor((((dayPhase * 24) + 6) % 24) * 60);
        const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
        const mm = String(totalMinutes % 60).padStart(2, '0');
        let icon = '☀';
        if (elevation < -0.12) icon = '🌙';
        else if (elevation < 0.12) icon = '🌅';
        const text = `${icon} ${hh}:${mm}`;
        if (text !== lastClockText) {
            lastClockText = text;
            timeVal.innerText = text;
        }
    }
    updateDayHud();
}

function getMoonPhaseIndex() {
    return (dayCount - 1) % 8;
}

function getMoonPhaseEmoji() {
    return ['🌕', '🌖', '🌗', '🌘', '🌑', '🌒', '🌓', '🌔'][getMoonPhaseIndex()];
}

function updateDayHud() {
    const dayVal = document.getElementById('day-val');
    const moonVal = document.getElementById('moon-val');
    if (dayVal) dayVal.innerText = String(dayCount);
    if (moonVal) moonVal.innerText = getMoonPhaseEmoji();
}

function setDayPhase(phase) {
    dayPhase = ((phase % 1) + 1) % 1;
    applyDayPhase();
}

function updateDayNight(delta) {
    const previous = dayPhase;
    dayPhase = (dayPhase + delta / DAY_CYCLE_SECONDS) % 1;
    if (previous > 0.82 && dayPhase < 0.18) {
        dayCount++;
        lastDayPhaseForCount = dayPhase;
        showNotice(`🌅 Ngày ${dayCount} bắt đầu! ${getMoonPhaseEmoji()} Mặt trăng đổi pha.`);
        unlockAchievement('first_night');
    }
    lastDayPhaseForCount = dayPhase;
    applyDayPhase();
}

function getDaylightInfo() {
    const elevation = Math.sin(dayPhase * Math.PI * 2);
    return {
        phase: dayPhase,
        elevation,
        daylight: smoothstep01(-0.12, 0.22, elevation),
        ambient: ambientLight.intensity,
        sky: '#' + scene.background.getHexString()
    };
}

function initWeather() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 34;
        positions[i * 3 + 1] = Math.random() * 24;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
        color: 0xaad4ff,
        size: 0.13,
        transparent: true,
        opacity: 0.75,
        depthWrite: false
    });
    const points = new THREE.Points(geometry, material);
    points.visible = false;
    scene.add(points);
    weather.rainPoints = points;
    weather.rainPositions = positions;
    updateWeatherHud();
}

function isWeatherlessDimension() { return currentDimension === 'nether' || currentDimension === 'end'; }
function updateWeatherHud() {
    if (!weatherHudEl) return;
    if (currentDimension === 'nether') { weatherHudEl.innerText = '🔥 Khô nóng'; return; }
    if (currentDimension === 'end') { weatherHudEl.innerText = '🌌 Không thời tiết'; return; }
    weatherHudEl.innerText = weather.raining ? '🌧 Mưa' : '☀ Quang';
}

function triggerLightningFlash() {
    if (isWeatherlessDimension()) return; 
    if (lightningFlashEl) {
        lightningFlashEl.style.opacity = comfortSettings.flashes ? '0.85' : '0.3';
        setTimeout(() => { lightningFlashEl.style.opacity = '0'; }, 120);
    }
    playSound('thunder');
}

function setWeather(raining, silent = false) {
    if (raining && isWeatherlessDimension()) {
        if (!silent) showNotice('🔥 Địa Ngục / The End không có mưa!');
        return;
    }
    weather.raining = Boolean(raining);
    weather.timer = nextWeatherDuration(weather.raining);
    weather.lightningTimer = 3 + Math.random() * 5;
    if (silent) weather.rainLevel = weather.raining ? 1 : 0; 
    if (weather.rainPoints) weather.rainPoints.visible = weather.rainLevel > 0.02;
    applyDayPhase();
    updateWeatherHud();
    if (weather.raining) {
        unlockAchievement('first_rain');
        if (!silent) showNotice('🌧 Trời bắt đầu mưa! Hãy tìm nơi trú ẩn.');
    } else if (!silent) {
        showNotice('🌤 Mưa đã tạnh.');
    }
}

function updateWeatherVisual(delta) {
    
    
    const target = isWeatherlessDimension() ? 0 : (weather.raining ? 1 : 0);
    const prev = weather.rainLevel;
    weather.rainLevel += Math.sign(target - weather.rainLevel) * Math.min(Math.abs(target - weather.rainLevel), delta * 0.12);
    if (weather.rainLevel !== prev) applyDayPhase();
    if (weather.rainPoints) {
        weather.rainPoints.visible = weather.rainLevel > 0.02;
        weather.rainPoints.material.opacity = 0.75 * weather.rainLevel;
    }
    if (weather.rainLevel > 0.02 && weather.rainPositions && weather.rainPoints) {
        const positions = weather.rainPositions;
        const dropSpeed = 26 * delta;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i + 1] -= dropSpeed;
            if (positions[i + 1] < -4) {
                positions[i] = (Math.random() - 0.5) * 34;
                positions[i + 1] = 20 + Math.random() * 8;
                positions[i + 2] = (Math.random() - 0.5) * 34;
            }
        }
        weather.rainPoints.position.set(player.position.x, player.position.y - 6, player.position.z);
        weather.rainPoints.geometry.attributes.position.needsUpdate = true;
    }
    if (weather.raining && weather.rainLevel > 0.5) {
        weather.lightningTimer -= delta;
        if (weather.lightningTimer <= 0) {
            weather.lightningTimer = 7 + Math.random() * 11;
            triggerLightningFlash();
        }
    }
}

function updateWeather(delta) {
    
    if (isWeatherlessDimension()) {
        if (weather.raining) setWeather(false, true);
        updateWeatherVisual(delta);
        return;
    }
    weather.timer -= delta;
    if (weather.timer <= 0) {
        if (weather.raining) setWeather(false);
        else if (Math.random() < 0.35) setWeather(true);
        else weather.timer = nextWeatherDuration(false); 
    }
    updateWeatherVisual(delta);
}






let worldSeedX = 0, worldSeedZ = 0;
let lastServerChecksum = null;
let checksumMismatchStreak = 0;
function applyWorldSeed(seed) {
    worldSeedX = (seed.x | 0) || 0;
    worldSeedZ = (seed.z | 0) || 0;
}
function deltaHashClient(d) {
    let h = 2166136261;
    const s = `${d.dimension || 'overworld'}|${d.x},${d.y},${d.z}|${d.action}|${d.blockType}`;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
}
function computeLocalChecksum() {
    let c = 0;
    const add = (map) => { for (const d of map.values()) c = (c + deltaHashClient(d)) >>> 0; };
    add(worldDeltas);
    if (dimensionDeltas) for (const k of Object.keys(dimensionDeltas)) {
        if (k === currentDimension) continue; 
        const m = dimensionDeltas[k];
        if (m) add(m);
    }
    return c;
}
function checkWorldChecksum(serverChecksum) {
    if (serverChecksum === lastServerChecksum && checksumMismatchStreak === 0) return;
    lastServerChecksum = serverChecksum;
    const local = computeLocalChecksum();
    if (local === serverChecksum) { checksumMismatchStreak = 0; return; }
    checksumMismatchStreak++;
    if (checksumMismatchStreak >= 2) {
        checksumMismatchStreak = 0;
        if (socket && socket.readyState === WebSocket.OPEN) sendNetwork({ type: 'resync_request' });
    }
}

const animalGroup = new THREE.Group();
scene.add(animalGroup);
const animals = [];
const animalById = new Map();
const animalMaterials = new Map();
let nextAnimalId = 1;
let animalSpawnTimer = 3;
let zombieSpawnTimer = 12;
const ANIMAL_MAX = 28; 

const ANIMAL_TYPES = {
    pig: { name: 'Lợn', color: '#f2a0b5', speed: 1.5, health: 10, sound: 'oink' },
    cow: { name: 'Bò', color: '#e8e2d4', speed: 1.2, health: 10, sound: 'moo' },
    chicken: { name: 'Gà', color: '#f7f3e8', speed: 1.9, health: 4, sound: 'cluck' },
    sheep: { name: 'Cừu', color: '#f0efe8', speed: 1.4, health: 8, sound: 'baa' },
    rabbit: { name: 'Thỏ', color: '#e8dcc8', speed: 2.2, health: 3, sound: 'squeak' },
    fox: { name: 'Cáo', color: '#e67e22', speed: 2.4, health: 10, sound: 'yip' },
    zombie: { name: 'Zombie', color: '#4c7a3d', speed: 1.7, health: 20, sound: 'zombie', hostile: true },
    creeper: { name: 'Creeper', color: '#4caf50', speed: 1.9, health: 20, sound: 'hiss', hostile: true, creeper: true },
    skeleton: { name: 'Skeleton', color: '#e8e8e8', speed: 1.6, health: 20, sound: 'zombie', hostile: true, ranged: true },
    enderman: { name: 'Enderman', color: '#1a1a1a', speed: 2.6, health: 40, sound: 'zombie', hostile: true, teleporter: true },
    spider: { name: 'Nhện', color: '#3e2723', speed: 2.2, health: 16, sound: 'squeak', hostile: true, nightOnly: true },
    blaze: { name: 'Blaze', color: '#ff8a3d', speed: 2.0, health: 20, sound: 'hiss', hostile: true, flying: true, ranged: true, netherOnly: true },
    ghast: { name: 'Ghast', color: '#f5f5f5', speed: 1.4, health: 10, sound: 'moo', hostile: true, flying: true, ranged: true, netherOnly: true },
    piglin: { name: 'Piglin thây ma', color: '#d9a6a6', speed: 1.8, health: 16, sound: 'oink', hostile: false, netherOnly: true },
    
    villager: { name: 'Dân làng', color: '#8d6e63', speed: 1.0, health: 20, sound: 'moo', villager: true },
    fish: { name: 'Cá', color: '#4fc3f7', speed: 2.0, health: 3, sound: 'squeak', aquatic: true },
    squid: { name: 'Mực', color: '#37474f', speed: 1.5, health: 10, sound: 'squeak', aquatic: true },
    glow_squid: { name: 'Mực phát sáng', color: '#4dd0e1', speed: 1.5, health: 10, sound: 'squeak', aquatic: true },
    pufferfish: { name: 'Cá nóc', color: '#fdd835', speed: 1.2, health: 3, sound: 'squeak', aquatic: true },
    tropical_fish: { name: 'Cá nhiệt đới', color: '#ff7043', speed: 2.2, health: 3, sound: 'squeak', aquatic: true },
    axolotl: { name: 'Axolotl', color: '#f48fb1', speed: 1.5, health: 14, sound: 'squeak', aquatic: true },
    wolf: { name: 'Sói', color: '#9e9e9e', speed: 2.4, health: 8, sound: 'yip' },
    horse: { name: 'Ngựa', color: '#8d6e63', speed: 2.8, health: 15, sound: 'moo', rideable: true },
    cat: { name: 'Mèo', color: '#ffcc80', speed: 2.2, health: 10, sound: 'squeak' },
    bee: { name: 'Ong', color: '#fdd835', speed: 2.5, health: 10, sound: 'squeak', flying: true },
    frog: { name: 'Ếch', color: '#558b2f', speed: 1.8, health: 10, sound: 'squeak' },
    panda: { name: 'Gấu trúc', color: '#f5f5f5', speed: 1.3, health: 20, sound: 'moo' },
    polar_bear: { name: 'Gấu Bắc cực', color: '#eceff1', speed: 1.8, health: 30, sound: 'moo' },
    mooshroom: { name: 'Bò nấm', color: '#a1887f', speed: 1.2, health: 10, sound: 'moo' },
    ocelot: { name: 'Mèo rừng', color: '#d7ccc8', speed: 2.6, health: 10, sound: 'squeak' },
    allay: { name: 'Allay', color: '#b3e5fc', speed: 2.0, health: 20, sound: 'squeak', flying: true },
    armadillo: { name: 'Tatu', color: '#8d6e63', speed: 1.2, health: 12, sound: 'squeak' },
    guardian: { name: 'Guardian', color: '#4dd0e1', speed: 1.8, health: 30, sound: 'zombie', hostile: true, aquatic: true },
    slime: { name: 'Slime', color: '#7cbf3f', speed: 1.5, health: 4, sound: 'squeak', hostile: true },
    magma_cube: { name: 'Khối magma', color: '#ff6d00', speed: 1.6, health: 16, sound: 'hiss', hostile: true, netherOnly: true },
    phantom: { name: 'Phantom', color: '#90a4ae', speed: 2.8, health: 20, sound: 'hiss', hostile: true, flying: true },
    vex: { name: 'Vex', color: '#90caf9', speed: 2.5, health: 14, sound: 'hiss', hostile: true, flying: true },
    bogged: { name: 'Bogged', color: '#a1887f', speed: 1.6, health: 16, sound: 'zombie', hostile: true, ranged: true },
    dragon: { name: 'Rồng Ender', color: '#3e2723', speed: 3.0, health: 200, sound: 'zombie', hostile: true, flying: true, boss: true, endOnly: true }
};

function getAnimalMaterial(color) {
    if (!animalMaterials.has(color)) {
        animalMaterials.set(color, new THREE.MeshLambertMaterial({ color }));
    }
    return animalMaterials.get(color);
}

function addAnimalBox(parent, w, h, d, color, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), getAnimalMaterial(color));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
}

function addAnimalLeg(parent, x, z, height, color, width = 0.18) {
    const geometry = new THREE.BoxGeometry(width, height, width);
    geometry.translate(0, -height / 2, 0);
    const leg = new THREE.Mesh(geometry, getAnimalMaterial(color));
    leg.position.set(x, height, z);
    parent.add(leg);
    return leg;
}

function buildPig() {
    const group = new THREE.Group();
    addAnimalBox(group, 1.1, 0.75, 1.5, '#f2a0b5', 0, 0.85, 0);
    const head = addAnimalBox(group, 0.65, 0.6, 0.6, '#f2a0b5', 0, 1.0, 0.95);
    addAnimalBox(group, 0.34, 0.24, 0.16, '#e08aa0', 0, 0.9, 1.3);
    addAnimalBox(group, 0.18, 0.2, 0.12, '#e08aa0', -0.22, 1.32, 0.78);
    addAnimalBox(group, 0.18, 0.2, 0.12, '#e08aa0', 0.22, 1.32, 0.78);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#1a1a1a', -0.2, 1.1, 1.26);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#1a1a1a', 0.2, 1.1, 1.26);
    addAnimalBox(group, 0.12, 0.12, 0.2, '#e08aa0', 0, 1.0, -0.82);
    const legs = [
        addAnimalLeg(group, -0.34, 0.5, 0.5, '#d98a9f'),
        addAnimalLeg(group, 0.34, 0.5, 0.5, '#d98a9f'),
        addAnimalLeg(group, -0.34, -0.5, 0.5, '#d98a9f'),
        addAnimalLeg(group, 0.34, -0.5, 0.5, '#d98a9f')
    ];
    return { group, legs, head };
}

function buildCow() {
    const group = new THREE.Group();
    addAnimalBox(group, 1.15, 0.8, 1.7, '#f2efe6', 0, 0.9, 0);
    const head = addAnimalBox(group, 0.7, 0.65, 0.6, '#f2efe6', 0, 1.05, 1.05);
    addAnimalBox(group, 0.4, 0.26, 0.16, '#d9a6a6', 0, 0.95, 1.4);
    addAnimalBox(group, 0.12, 0.18, 0.12, '#d8d0c0', -0.28, 1.4, 0.95);
    addAnimalBox(group, 0.12, 0.18, 0.12, '#d8d0c0', 0.28, 1.4, 0.95);
    addAnimalBox(group, 0.18, 0.14, 0.2, '#e0d8c8', -0.4, 1.2, 1.0);
    addAnimalBox(group, 0.18, 0.14, 0.2, '#e0d8c8', 0.4, 1.2, 1.0);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#1a1a1a', -0.22, 1.15, 1.36);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#1a1a1a', 0.22, 1.15, 1.36);
    addAnimalBox(group, 0.42, 0.3, 0.02, '#7a4f35', -0.58, 0.95, 0.35);
    addAnimalBox(group, 0.42, 0.3, 0.02, '#7a4f35', 0.58, 0.95, -0.25);
    addAnimalBox(group, 0.5, 0.02, 0.4, '#7a4f35', 0, 1.31, 0.1);
    addAnimalBox(group, 0.1, 0.45, 0.1, '#d8d0c0', 0, 0.7, -0.85);
    const legs = [
        addAnimalLeg(group, -0.38, 0.6, 0.55, '#d8d0c0', 0.2),
        addAnimalLeg(group, 0.38, 0.6, 0.55, '#d8d0c0', 0.2),
        addAnimalLeg(group, -0.38, -0.6, 0.55, '#d8d0c0', 0.2),
        addAnimalLeg(group, 0.38, -0.6, 0.55, '#d8d0c0', 0.2)
    ];
    return { group, legs, head };
}

function buildChicken() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.5, 0.45, 0.6, '#f7f3e8', 0, 0.55, 0);
    const head = addAnimalBox(group, 0.32, 0.32, 0.32, '#f7f3e8', 0, 0.9, 0.3);
    addAnimalBox(group, 0.14, 0.1, 0.16, '#ffb300', 0, 0.86, 0.52);
    addAnimalBox(group, 0.12, 0.14, 0.2, '#e53935', 0, 1.08, 0.28);
    addAnimalBox(group, 0.08, 0.1, 0.06, '#e53935', 0, 0.78, 0.5);
    addAnimalBox(group, 0.08, 0.3, 0.35, '#e8e0d0', -0.29, 0.6, 0);
    addAnimalBox(group, 0.08, 0.3, 0.35, '#e8e0d0', 0.29, 0.6, 0);
    addAnimalBox(group, 0.2, 0.3, 0.2, '#e8e0d0', 0, 0.68, -0.4);
    addAnimalBox(group, 0.06, 0.06, 0.04, '#1a1a1a', -0.1, 0.95, 0.46);
    addAnimalBox(group, 0.06, 0.06, 0.04, '#1a1a1a', 0.1, 0.95, 0.46);
    const legs = [
        addAnimalLeg(group, -0.14, 0.05, 0.3, '#ffb300', 0.08),
        addAnimalLeg(group, 0.14, 0.05, 0.3, '#ffb300', 0.08)
    ];
    return { group, legs, head };
}

function buildSheep() {
    const group = new THREE.Group();
    addAnimalBox(group, 1.05, 0.8, 1.35, '#f0efe8', 0, 0.85, 0);
    const head = addAnimalBox(group, 0.5, 0.5, 0.55, '#e8e2d4', 0, 0.95, 0.85);
    addAnimalBox(group, 0.42, 0.35, 0.08, '#3e3a36', 0, 0.95, 1.14);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#f7f3e8', -0.15, 1.08, 1.16);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#f7f3e8', 0.15, 1.08, 1.16);
    addAnimalBox(group, 0.18, 0.14, 0.2, '#e8e2d4', -0.32, 1.05, 0.85);
    addAnimalBox(group, 0.18, 0.14, 0.2, '#e8e2d4', 0.32, 1.05, 0.85);
    addAnimalBox(group, 0.35, 0.25, 0.35, '#f7f5ec', -0.28, 1.32, 0.3);
    addAnimalBox(group, 0.35, 0.25, 0.35, '#f7f5ec', 0.28, 1.32, -0.2);
    addAnimalBox(group, 0.35, 0.25, 0.35, '#f7f5ec', 0, 1.32, -0.45);
    const legs = [
        addAnimalLeg(group, -0.34, 0.45, 0.5, '#3e3a36', 0.16),
        addAnimalLeg(group, 0.34, 0.45, 0.5, '#3e3a36', 0.16),
        addAnimalLeg(group, -0.34, -0.45, 0.5, '#3e3a36', 0.16),
        addAnimalLeg(group, 0.34, -0.45, 0.5, '#3e3a36', 0.16)
    ];
    return { group, legs, head };
}

function buildRabbit() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.48, 0.38, 0.62, '#e8dcc8', 0, 0.42, 0);
    const head = addAnimalBox(group, 0.34, 0.32, 0.34, '#e8dcc8', 0, 0.66, 0.36);
    addAnimalBox(group, 0.08, 0.42, 0.08, '#e8dcc8', -0.12, 1.0, 0.34);
    addAnimalBox(group, 0.08, 0.42, 0.08, '#e8dcc8', 0.12, 1.0, 0.34);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#1a1a1a', -0.1, 0.7, 0.54);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#1a1a1a', 0.1, 0.7, 0.54);
    addAnimalBox(group, 0.16, 0.16, 0.16, '#f5f0e4', 0, 0.5, -0.36);
    const legs = [
        addAnimalLeg(group, -0.18, 0.2, 0.26, '#d8ccb8', 0.1),
        addAnimalLeg(group, 0.18, 0.2, 0.26, '#d8ccb8', 0.1),
        addAnimalLeg(group, -0.18, -0.2, 0.3, '#d8ccb8', 0.1),
        addAnimalLeg(group, 0.18, -0.2, 0.3, '#d8ccb8', 0.1)
    ];
    return { group, legs, head };
}

function buildFox() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.62, 0.44, 1.0, '#e67e22', 0, 0.52, 0);
    const head = addAnimalBox(group, 0.44, 0.4, 0.42, '#e67e22', 0, 0.7, 0.62);
    addAnimalBox(group, 0.22, 0.18, 0.2, '#f5f0e4', 0, 0.58, 0.84);
    addAnimalBox(group, 0.12, 0.3, 0.1, '#e67e22', -0.16, 1.0, 0.58);
    addAnimalBox(group, 0.12, 0.3, 0.1, '#e67e22', 0.16, 1.0, 0.58);
    addAnimalBox(group, 0.07, 0.07, 0.04, '#1a1a1a', -0.12, 0.75, 0.84);
    addAnimalBox(group, 0.07, 0.07, 0.04, '#1a1a1a', 0.12, 0.75, 0.84);
    addAnimalBox(group, 0.3, 0.24, 0.7, '#e67e22', 0, 0.62, -0.78);
    addAnimalBox(group, 0.16, 0.14, 0.2, '#f5f0e4', 0, 0.62, -1.1);
    const legs = [
        addAnimalLeg(group, -0.22, 0.32, 0.4, '#c96517', 0.12),
        addAnimalLeg(group, 0.22, 0.32, 0.4, '#c96517', 0.12),
        addAnimalLeg(group, -0.22, -0.32, 0.4, '#c96517', 0.12),
        addAnimalLeg(group, 0.22, -0.32, 0.4, '#c96517', 0.12)
    ];
    return { group, legs, head };
}

function buildZombie() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.62, 0.85, 0.34, '#4c7a3d', 0, 0.95, 0);
    const head = addAnimalBox(group, 0.46, 0.46, 0.42, '#5d8f4a', 0, 1.55, 0.04);
    addAnimalBox(group, 0.09, 0.1, 0.04, '#1a1a1a', -0.11, 1.58, 0.26);
    addAnimalBox(group, 0.09, 0.1, 0.04, '#1a1a1a', 0.11, 1.58, 0.26);
    addAnimalBox(group, 0.16, 0.7, 0.16, '#4c7a3d', -0.42, 1.05, 0.28);
    addAnimalBox(group, 0.16, 0.7, 0.16, '#4c7a3d', 0.42, 1.05, 0.28);
    addAnimalBox(group, 0.16, 0.7, 0.16, '#3f6634', -0.18, 0.45, 0);
    addAnimalBox(group, 0.16, 0.7, 0.16, '#3f6634', 0.18, 0.45, 0);
    const legs = [
        addAnimalLeg(group, -0.18, 0, 0.45, '#3f6634', 0.16),
        addAnimalLeg(group, 0.18, 0, 0.45, '#3f6634', 0.16)
    ];
    return { group, legs, head };
}

function buildCreeper() {
    const group = new THREE.Group();
    const body = addAnimalBox(group, 0.6, 1.1, 0.6, '#4caf50', 0, 1.0, 0);
    const head = addAnimalBox(group, 0.62, 0.62, 0.62, '#4caf50', 0, 1.85, 0);
    addAnimalBox(group, 0.16, 0.16, 0.04, '#1a1a1a', -0.14, 1.95, 0.32);
    addAnimalBox(group, 0.16, 0.16, 0.04, '#1a1a1a', 0.14, 1.95, 0.32);
    addAnimalBox(group, 0.1, 0.24, 0.04, '#1a1a1a', 0, 1.72, 0.32);
    const legs = [
        addAnimalLeg(group, -0.2, 0.2, 0.45, '#388e3c', 0.2),
        addAnimalLeg(group, 0.2, 0.2, 0.45, '#388e3c', 0.2),
        addAnimalLeg(group, -0.2, -0.2, 0.45, '#388e3c', 0.2),
        addAnimalLeg(group, 0.2, -0.2, 0.45, '#388e3c', 0.2)
    ];
    return { group, legs, head };
}

function buildSkeleton() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.55, 0.8, 0.3, '#e8e8e8', 0, 0.95, 0);
    const head = addAnimalBox(group, 0.45, 0.45, 0.42, '#f5f5f5', 0, 1.55, 0);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#1a1a1a', -0.1, 1.58, 0.22);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#1a1a1a', 0.1, 1.58, 0.22);
    const legs = [addAnimalLeg(group, -0.15, 0, 0.55, '#e8e8e8', 0.14), addAnimalLeg(group, 0.15, 0, 0.55, '#e8e8e8', 0.14)];
    return { group, legs, head };
}
function buildEnderman() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.6, 1.4, 0.35, '#1a1a1a', 0, 1.3, 0);
    const head = addAnimalBox(group, 0.5, 0.5, 0.45, '#1a1a1a', 0, 2.25, 0);
    addAnimalBox(group, 0.14, 0.05, 0.04, '#b39ddb', -0.12, 2.3, 0.24);
    addAnimalBox(group, 0.14, 0.05, 0.04, '#b39ddb', 0.12, 2.3, 0.24);
    addAnimalBox(group, 0.12, 1.1, 0.12, '#1a1a1a', -0.45, 1.5, 0);
    addAnimalBox(group, 0.12, 1.1, 0.12, '#1a1a1a', 0.45, 1.5, 0);
    const legs = [addAnimalLeg(group, -0.18, 0, 0.9, '#1a1a1a', 0.14), addAnimalLeg(group, 0.18, 0, 0.9, '#1a1a1a', 0.14)];
    group.scale.setScalar(1.0);
    return { group, legs, head };
}
function buildSpider() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.9, 0.5, 0.9, '#3e2723', 0, 0.6, 0);
    const head = addAnimalBox(group, 0.55, 0.4, 0.5, '#3e2723', 0, 0.65, 0.6);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#e53935', -0.14, 0.7, 0.86);
    addAnimalBox(group, 0.08, 0.08, 0.04, '#e53935', 0.14, 0.7, 0.86);
    const legs = [];
    for (let i = 0; i < 4; i++) legs.push(addAnimalLeg(group, i % 2 ? 0.5 : -0.5, -0.3 + i * 0.2, 0.4, '#3e2723', 0.1));
    return { group, legs, head };
}
function buildBlaze() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.6, 0.9, 0.6, '#ff8a3d', 0, 1.4, 0);
    const head = addAnimalBox(group, 0.55, 0.55, 0.55, '#ffb300', 0, 2.1, 0);
    addAnimalBox(group, 0.1, 0.1, 0.04, '#1a1a1a', -0.13, 2.15, 0.29);
    addAnimalBox(group, 0.1, 0.1, 0.04, '#1a1a1a', 0.13, 2.15, 0.29);
    const legs = [addAnimalLeg(group, -0.3, 0, 0.5, '#ff6d00', 0.14), addAnimalLeg(group, 0.3, 0, 0.5, '#ff6d00', 0.14)];
    return { group, legs, head };
}
function buildGhast() {
    const group = new THREE.Group();
    addAnimalBox(group, 2.2, 2.2, 2.2, '#f5f5f5', 0, 1.6, 0);
    const head = addAnimalBox(group, 1.2, 0.8, 0.4, '#f5f5f5', 0, 1.2, 1.2);
    addAnimalBox(group, 0.2, 0.3, 0.05, '#1a1a1a', -0.3, 1.3, 1.42);
    addAnimalBox(group, 0.2, 0.3, 0.05, '#1a1a1a', 0.3, 1.3, 1.42);
    addAnimalBox(group, 0.3, 0.15, 0.05, '#1a1a1a', 0, 0.95, 1.42);
    const legs = [addAnimalLeg(group, -0.7, 0.7, 0.8, '#e8e8e8', 0.25), addAnimalLeg(group, 0.7, 0.7, 0.8, '#e8e8e8', 0.25)];
    return { group, legs, head };
}
function buildPiglin() {
    const group = new THREE.Group();
    addAnimalBox(group, 0.6, 0.85, 0.34, '#d9a6a6', 0, 0.95, 0);
    const head = addAnimalBox(group, 0.48, 0.48, 0.42, '#d9a6a6', 0, 1.55, 0.04);
    addAnimalBox(group, 0.3, 0.2, 0.12, '#e8b4b4', 0, 1.45, 0.26);
    addAnimalBox(group, 0.14, 0.22, 0.08, '#8d6e63', -0.28, 1.7, 0.1);
    addAnimalBox(group, 0.14, 0.22, 0.08, '#8d6e63', 0.28, 1.7, 0.1);
    const legs = [addAnimalLeg(group, -0.18, 0, 0.45, '#8d6e63', 0.16), addAnimalLeg(group, 0.18, 0, 0.45, '#8d6e63', 0.16)];
    return { group, legs, head };
}
function buildDragon() {
    const group = new THREE.Group();
    addAnimalBox(group, 2.4, 1.0, 3.4, '#3e2723', 0, 1.2, 0);
    const head = addAnimalBox(group, 1.0, 0.8, 1.2, '#3e2723', 0, 1.5, 2.2);
    addAnimalBox(group, 0.18, 0.18, 0.06, '#b39ddb', -0.25, 1.6, 2.82);
    addAnimalBox(group, 0.18, 0.18, 0.06, '#b39ddb', 0.25, 1.6, 2.82);
    addAnimalBox(group, 1.6, 0.1, 1.0, '#5d4037', -1.8, 1.8, 0);
    addAnimalBox(group, 1.6, 0.1, 1.0, '#5d4037', 1.8, 1.8, 0);
    addAnimalBox(group, 0.3, 0.3, 1.6, '#3e2723', 0, 1.1, -2.2);
    const legs = [addAnimalLeg(group, -0.8, 1.0, 0.8, '#3e2723', 0.3), addAnimalLeg(group, 0.8, 1.0, 0.8, '#3e2723', 0.3)];
    return { group, legs, head };
}

function buildSimpleAnimal(color, opts = {}) {
    const group = new THREE.Group();
    const bw = opts.bodyW || 0.55, bh = opts.bodyH || 0.6, bd = opts.bodyD || 0.9;
    const body = addAnimalBox(group, bw, bh, bd, color, 0, opts.bodyY || 0.7, 0);
    const head = addAnimalBox(group, opts.headW || 0.45, opts.headH || 0.45, opts.headD || 0.45, opts.headColor || color, 0, (opts.bodyY || 0.7) + bh / 2 + (opts.headH || 0.45) / 2, bd / 2 + 0.1);
    if (opts.eyeColor) {
        addAnimalBox(group, 0.08, 0.08, 0.04, opts.eyeColor, -0.1, (opts.bodyY || 0.7) + bh / 2 + (opts.headH || 0.45) / 2, bd / 2 + 0.1 + (opts.headD || 0.45) / 2);
        addAnimalBox(group, 0.08, 0.08, 0.04, opts.eyeColor, 0.1, (opts.bodyY || 0.7) + bh / 2 + (opts.headH || 0.45) / 2, bd / 2 + 0.1 + (opts.headD || 0.45) / 2);
    }
    const legs = [];
    if (!opts.noLegs) {
        for (const [lx, lz] of [[-0.18, 0.3], [0.18, 0.3], [-0.18, -0.3], [0.18, -0.3]])
            legs.push(addAnimalLeg(group, lx, lz, 0.45, opts.legColor || color, 0.14));
    }
    if (opts.extra) opts.extra(group);
    return { group, legs, head };
}
const ANIMAL_BUILDERS = {
    pig: buildPig, cow: buildCow, chicken: buildChicken, sheep: buildSheep,
    rabbit: buildRabbit, fox: buildFox, zombie: buildZombie, creeper: buildCreeper,
    skeleton: buildSkeleton, enderman: buildEnderman, spider: buildSpider, blaze: buildBlaze,
    ghast: buildGhast, piglin: buildPiglin, dragon: buildDragon,
    villager: () => buildSimpleAnimal('#8d6e63', { bodyW: 0.6, bodyH: 1.0, bodyD: 0.4, bodyY: 0.9, headW: 0.5, headH: 0.5, headD: 0.45, eyeColor: '#1a1a1a', extra: (g) => { addAnimalBox(g, 0.62, 0.3, 0.42, '#5d4037', 0, 1.75, 0); } }),
    fish: () => buildSimpleAnimal('#4fc3f7', { bodyW: 0.25, bodyH: 0.3, bodyD: 0.7, bodyY: 0.4, headW: 0.25, headH: 0.25, headD: 0.2, noLegs: true }),
    squid: () => buildSimpleAnimal('#37474f', { bodyW: 0.7, bodyH: 0.9, bodyD: 0.7, bodyY: 0.7, headW: 0.7, headH: 0.4, headD: 0.7, eyeColor: '#ffffff', noLegs: true }),
    glow_squid: () => buildSimpleAnimal('#4dd0e1', { bodyW: 0.7, bodyH: 0.9, bodyD: 0.7, bodyY: 0.7, headW: 0.7, headH: 0.4, headD: 0.7, eyeColor: '#e1f5fe', noLegs: true }),
    pufferfish: () => buildSimpleAnimal('#fdd835', { bodyW: 0.5, bodyH: 0.5, bodyD: 0.5, bodyY: 0.5, headW: 0.4, headH: 0.4, headD: 0.4, noLegs: true }),
    tropical_fish: () => buildSimpleAnimal('#ff7043', { bodyW: 0.25, bodyH: 0.35, bodyD: 0.6, bodyY: 0.4, headW: 0.25, headH: 0.3, headD: 0.2, noLegs: true }),
    axolotl: () => buildSimpleAnimal('#f48fb1', { bodyW: 0.4, bodyH: 0.3, bodyD: 0.7, bodyY: 0.4, headW: 0.35, headH: 0.3, headD: 0.3, eyeColor: '#1a1a1a', noLegs: true }),
    wolf: () => buildSimpleAnimal('#9e9e9e', { bodyW: 0.5, bodyH: 0.55, bodyD: 0.9, bodyY: 0.65, headW: 0.45, headH: 0.45, headD: 0.45, eyeColor: '#1a1a1a' }),
    horse: () => buildSimpleAnimal('#8d6e63', { bodyW: 0.6, bodyH: 0.9, bodyD: 1.4, bodyY: 1.0, headW: 0.4, headH: 0.5, headD: 0.8, eyeColor: '#1a1a1a' }),
    cat: () => buildSimpleAnimal('#ffcc80', { bodyW: 0.4, bodyH: 0.4, bodyD: 0.7, bodyY: 0.5, headW: 0.4, headH: 0.4, headD: 0.4, eyeColor: '#4caf50' }),
    bee: () => buildSimpleAnimal('#fdd835', { bodyW: 0.5, bodyH: 0.4, bodyD: 0.5, bodyY: 1.2, headW: 0.4, headH: 0.35, headD: 0.4, eyeColor: '#1a1a1a', noLegs: true }),
    frog: () => buildSimpleAnimal('#558b2f', { bodyW: 0.5, bodyH: 0.3, bodyD: 0.6, bodyY: 0.35, headW: 0.45, headH: 0.3, headD: 0.4, eyeColor: '#1a1a1a', noLegs: true }),
    panda: () => buildSimpleAnimal('#f5f5f5', { bodyW: 0.7, bodyH: 0.8, bodyD: 1.0, bodyY: 0.8, headW: 0.6, headH: 0.55, headD: 0.55, eyeColor: '#1a1a1a' }),
    polar_bear: () => buildSimpleAnimal('#eceff1', { bodyW: 0.8, bodyH: 0.9, bodyD: 1.3, bodyY: 0.9, headW: 0.55, headH: 0.5, headD: 0.6, eyeColor: '#1a1a1a' }),
    mooshroom: () => buildSimpleAnimal('#a1887f', { bodyW: 0.6, bodyH: 0.7, bodyD: 1.0, bodyY: 0.75, headW: 0.5, headH: 0.5, headD: 0.5, eyeColor: '#1a1a1a', extra: (g) => { addAnimalBox(g, 0.25, 0.15, 0.25, '#e53935', 0, 1.35, 0); } }),
    ocelot: () => buildSimpleAnimal('#d7ccc8', { bodyW: 0.4, bodyH: 0.4, bodyD: 0.8, bodyY: 0.5, headW: 0.4, headH: 0.4, headD: 0.4, eyeColor: '#4caf50' }),
    allay: () => buildSimpleAnimal('#b3e5fc', { bodyW: 0.4, bodyH: 0.6, bodyD: 0.3, bodyY: 1.0, headW: 0.4, headH: 0.4, headD: 0.35, eyeColor: '#1a1a1a', noLegs: true }),
    armadillo: () => buildSimpleAnimal('#8d6e63', { bodyW: 0.6, bodyH: 0.4, bodyD: 0.8, bodyY: 0.4, headW: 0.35, headH: 0.3, headD: 0.35, eyeColor: '#1a1a1a' }),
    guardian: () => buildSimpleAnimal('#4dd0e1', { bodyW: 0.8, bodyH: 0.8, bodyD: 0.8, bodyY: 0.7, headW: 0.6, headH: 0.6, headD: 0.6, eyeColor: '#ff5722', noLegs: true }),
    slime: () => buildSimpleAnimal('#7cbf3f', { bodyW: 0.8, bodyH: 0.8, bodyD: 0.8, bodyY: 0.6, headW: 0.7, headH: 0.5, headD: 0.7, eyeColor: '#1a1a1a', noLegs: true }),
    magma_cube: () => buildSimpleAnimal('#ff6d00', { bodyW: 0.8, bodyH: 0.8, bodyD: 0.8, bodyY: 0.6, headW: 0.7, headH: 0.5, headD: 0.7, eyeColor: '#1a1a1a', noLegs: true }),
    phantom: () => buildSimpleAnimal('#90a4ae', { bodyW: 0.7, bodyH: 0.3, bodyD: 1.2, bodyY: 1.4, headW: 0.5, headH: 0.4, headD: 0.5, eyeColor: '#e53935', noLegs: true }),
    vex: () => buildSimpleAnimal('#90caf9', { bodyW: 0.4, bodyH: 0.6, bodyD: 0.3, bodyY: 1.0, headW: 0.4, headH: 0.4, headD: 0.35, eyeColor: '#e53935', noLegs: true }),
    bogged: () => buildSimpleAnimal('#a1887f', { bodyW: 0.55, bodyH: 0.8, bodyD: 0.3, bodyY: 0.95, headW: 0.45, headH: 0.45, headD: 0.42, eyeColor: '#1a1a1a' })
};

function getGroundSurfaceAt(x, z) {
    const rx = Math.round(x);
    const rz = Math.round(z);
    if (!chunks.has(getChunkKeyForBlock(rx, rz))) return null;
    for (let y = MAX_WORLD_HEIGHT - 1; y >= 0; y--) {
        const type = worldBlocks.get(getPosKey(rx, y, rz));
        if (!type) continue;
        if (worldBlocks.has(getPosKey(rx, y + 1, rz)) || worldBlocks.has(getPosKey(rx, y + 2, rz))) return null;
        return { x: rx, y: y + 0.5, z: rz, type };
    }
    return null;
}

function getGroundBelow(x, z, fromY) {
    const rx = Math.round(x);
    const rz = Math.round(z);
    if (!chunks.has(getChunkKeyForBlock(rx, rz))) return null;
    const startY = Math.min(MAX_WORLD_HEIGHT - 1, Math.floor(fromY + 1));
    for (let y = startY; y >= 0; y--) {
        const type = worldBlocks.get(getPosKey(rx, y, rz));
        if (!type) continue;
        if (worldBlocks.has(getPosKey(rx, y + 1, rz)) || worldBlocks.has(getPosKey(rx, y + 2, rz))) return null;
        return { x: rx, y: y + 0.5, z: rz, type };
    }
    return null;
}

function findAnimalSpawnPosition() {
    for (let attempt = 0; attempt < 28; attempt++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = 7 + Math.random() * 14;
        const x = Math.round(player.position.x + Math.cos(angle) * distance);
        const z = Math.round(player.position.z + Math.sin(angle) * distance);
        if (Math.hypot(x - player.position.x, z - player.position.z) < 5) continue;
        const ground = getGroundSurfaceAt(x, z);
        if (!ground) continue;
        const okGround = currentDimension === 'nether'
            ? [BLOCK_TYPES.NETHERRACK, BLOCK_TYPES.SOUL_SAND, BLOCK_TYPES.BASALT, BLOCK_TYPES.CRIMSON_NYLIUM, BLOCK_TYPES.WARPED_NYLIUM]
            : currentDimension === 'end' ? [BLOCK_TYPES.END_STONE]
            : [BLOCK_TYPES.GRASS, BLOCK_TYPES.DIRT, BLOCK_TYPES.SAND, BLOCK_TYPES.SNOW, BLOCK_TYPES.STONE];
        if (!okGround.includes(ground.type)) continue;
        return ground;
    }
    return null;
}




function isMobAllowedInDimension(type, dim) {
    if (dim === 'end') return ['enderman', 'dragon', 'phantom', 'vex'].includes(type);
    if (dim === 'nether') return ['blaze', 'ghast', 'piglin', 'enderman', 'magma_cube', 'bogged'].includes(type);
    const cfg = ANIMAL_TYPES[type];
    return !!cfg && !cfg.netherOnly && !cfg.endOnly;
}
function spawnAnimal(type, x, y, z, quiet = false, forcedId = null) {
    const cfg = ANIMAL_TYPES[type];
    const builder = ANIMAL_BUILDERS[type];
    if (!cfg || !builder) return null;
    if (forcedId !== null && animalById.has(forcedId)) return animalById.get(forcedId);
    if (!isMobAllowedInDimension(type, currentDimension)) {
        if (!quiet) showNotice(`⛔ ${cfg.name} không thể xuất hiện ở ${currentDimension === 'end' ? 'The End' : currentDimension === 'nether' ? 'Địa Ngục' : 'Overworld'}!`);
        return null;
    }
    const built = builder();
    const group = built.group;
    const yaw = Math.random() * Math.PI * 2;
    group.position.set(x, y, z);
    group.rotation.y = yaw;
    group.scale.setScalar(0.01);
    animalGroup.add(group);

    const animal = {
        id: forcedId !== null ? forcedId : nextAnimalId++,
        type,
        group,
        legs: built.legs,
        head: built.head,
        health: cfg.health,
        maxHealth: cfg.health,
        state: 'idle',
        stateTimer: 1 + Math.random() * 2,
        yaw,
        speed: cfg.speed,
        legPhase: Math.random() * Math.PI * 2,
        spawnScale: 0.01,
        soundTimer: 6 + Math.random() * 12,
        attackTimer: 0,
        fuseTimer: 0,
        primed: false,
        shootTimer: 1 + Math.random() * 2,
        flyY: y
    };
    group.userData.animalId = animal.id;
    if (forcedId !== null) nextAnimalId = Math.max(nextAnimalId, forcedId + 1);
    
    
    if (playMode === 'multiplayer' && isAdmin && forcedId === null) {
        sendNetwork({ type: 'animal_spawn', mob: type, id: animal.id, x, y, z, dimension: currentDimension });
    }
    group.traverse(obj => { obj.userData.animalId = animal.id; });
    animals.push(animal);
    animalById.set(animal.id, animal);
    return animal;
}

function removeAnimal(animal) {
    if (!animal) return;
    if (animal.group.parent) animal.group.parent.remove(animal.group);
    animal.group.traverse(obj => {
        if (obj.isMesh && obj.geometry) obj.geometry.dispose();
    });
    const index = animals.indexOf(animal);
    if (index >= 0) animals.splice(index, 1);
    animalById.delete(animal.id);
}

function clearAnimals() {
    for (const animal of animals.slice()) removeAnimal(animal);
    animals.length = 0;
    animalById.clear();
}

function spawnInitialAnimals() {
    
    if (villages.length) {
        const v = villages[Math.floor(Math.random() * villages.length)];
        const gy = getTerrainHeight ? getTerrainHeight(v.x, v.z) : 50;
        for (let i = 0; i < 3; i++) {
            spawnAnimal('villager', v.x + (Math.random() - 0.5) * 10, gy + 1, v.z + (Math.random() - 0.5) * 10, true);
        }
    }
    const types = currentDimension === 'nether' ? ['piglin', 'blaze'] : currentDimension === 'end' ? ['enderman'] : ['pig', 'cow', 'chicken', 'sheep', 'rabbit', 'fox', 'pig', 'cow'];
    for (const type of types) {
        const position = findAnimalSpawnPosition();
        if (position) spawnAnimal(type, position.x, position.y, position.z, true);
    }
    animalSpawnTimer = 5;
}

function getAnimalFromObject(object) {
    let current = object;
    while (current) {
        if (current.userData && current.userData.animalId) {
            return animalById.get(current.userData.animalId) || null;
        }
        current = current.parent;
    }
    return null;
}

function damageAnimal(animal, amount, dirX, dirZ) {
    if (!animal || !animalById.has(animal.id)) return false;
    if (playMode === 'multiplayer' && !isAdmin && PASSIVE_ANIMAL_TYPES.includes(animal.type)
        && isInSpawnProtection(animal.group.position.x, animal.group.position.z, animal.group.position.y, currentDimension)) {
        showNotice(`🛡 Không được làm hại ${ANIMAL_TYPES[animal.type].name} trong khu vực spawn!`);
        return false;
    }
    
    
    if (playMode === 'multiplayer' && !isAdmin) {
        sendNetwork({ type: 'animal_damage', id: animal.id, amount });
        return false;
    }
    const died = applyAnimalDamage(animal, amount, dirX, dirZ);
    if (playMode === 'multiplayer' && isAdmin) {
        sendNetwork({ type: 'animal_damage', id: animal.id, amount });
    }
    return died;
}
function lerpAngle(a, b, t) {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
}

function isPlayerLookingAt(animal) {
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const to = new THREE.Vector3(
        animal.group.position.x - player.position.x,
        animal.group.position.y + 1.5 - player.position.y,
        animal.group.position.z - player.position.z);
    const dist = to.length();
    if (dist > 32 || dist < 0.01) return false;
    return dir.dot(to.normalize()) > 0.97;
}

function hasLineOfSight(animal, targetPos) {
    const from = new THREE.Vector3(animal.group.position.x, animal.group.position.y + 1.2, animal.group.position.z);
    const dir = new THREE.Vector3(targetPos.x - from.x, (targetPos.y - 0.5) - from.y, targetPos.z - from.z);
    const dist = dir.length();
    if (dist > 32 || dist < 0.01) return false;
    const ray = new THREE.Ray(from, dir.normalize());
    return !raycastBlocks(ray, dist);
}

function findOpenGroundNear(x, z, radius) {
    for (let r = 1; r <= radius; r++) {
        for (let a = 0; a < 8; a++) {
            const nx = Math.round(x + Math.cos(a * Math.PI / 4) * r);
            const nz = Math.round(z + Math.sin(a * Math.PI / 4) * r);
            const g = getGroundBelow(nx, nz, 80);
            if (!g) continue;
            const by = Math.floor(g.y + 1);
            if (!worldBlocks.has(getPosKey(nx, by, nz)) && !worldBlocks.has(getPosKey(nx, by + 1, nz))) {
                return { x: nx, y: g.y + 1, z: nz };
            }
        }
    }
    return null;
}

function findWaterSpawnPosition() {
    for (let tries = 0; tries < 12; tries++) {
        const x = Math.round(player.position.x + (Math.random() - 0.5) * 40);
        const z = Math.round(player.position.z + (Math.random() - 0.5) * 40);
        if (worldBlocks.get(getPosKey(x, WATER_LEVEL, z)) === BLOCK_TYPES.WATER) {
            return { x, y: WATER_LEVEL, z };
        }
    }
    return null;
}
function teleportEnderman(animal) {
    const p = animal.group.position;
    spawnParticles(p.x, p.y + 1, p.z, 12, '#b39ddb', 2, 0.6);
    p.x += (Math.random() - 0.5) * 16;
    p.z += (Math.random() - 0.5) * 16;
    p.y = Math.max(1, p.y + (Math.random() - 0.5) * 4);
    spawnParticles(p.x, p.y + 1, p.z, 12, '#b39ddb', 2, 0.6);
}
function applyAnimalDamage(animal, amount, dirX, dirZ) {
    if (!animal || !animalById.has(animal.id)) return false;
    animal.health -= amount;
    playSound('hit');
    playSound(ANIMAL_TYPES[animal.type].sound);
    spawnParticles(animal.group.position.x, animal.group.position.y + 0.8, animal.group.position.z, 8, ANIMAL_TYPES[animal.type].color, 1.8, 0.5);
    const cfg = ANIMAL_TYPES[animal.type];
    animal.state = cfg.hostile ? 'chase' : 'flee';
    animal.yaw = cfg.hostile
        ? Math.atan2(player.position.x - animal.group.position.x, player.position.z - animal.group.position.z)
        : Math.atan2(animal.group.position.x - player.position.x, animal.group.position.z - player.position.z);
    animal.stateTimer = 2.2;
    animal.group.position.x += dirX * 0.6;
    animal.group.position.z += dirZ * 0.6;

    if (animal.type === 'enderman' && animal.health > 0) {
        
        
        teleportEnderman(animal);
    }
    if (animal.health <= 0) {
        spawnParticles(animal.group.position.x, animal.group.position.y + 0.8, animal.group.position.z, 20, ANIMAL_TYPES[animal.type].color, 2.6, 0.8);
        showNotice(`Bạn đã hạ gục một con ${ANIMAL_TYPES[animal.type].name.toLowerCase()}!`);
        const dp2 = animal.group.position;
        const xpVal = animal.type === 'dragon' ? 12000 : animal.type === 'blaze' ? 10 : animal.type === 'ghast' ? 5 : ANIMAL_TYPES[animal.type].hostile ? 5 : 1 + Math.floor(Math.random() * 3);
        spawnXPOrbs(dp2.x, dp2.y + 0.8, dp2.z, xpVal); 
        const dp = animal.group.position;
        
        
        if (animal.type === 'zombie') {
            spawnDrop('rottenFlesh', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
            if (Math.random() < 0.05) spawnDrop('iron_ingot', dp.x, dp.y + 0.8, dp.z, 1);
            unlockAchievement('first_zombie');
        } else if (animal.type === 'skeleton') {
            spawnDrop('bone', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2)); spawnDrop('arrow', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
        } else if (animal.type === 'enderman') {
            spawnDrop('ender_pearl', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'blaze') {
            spawnDrop('blaze_rod', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'ghast') {
            spawnDrop('ghast_tear', dp.x, dp.y + 0.8, dp.z, 1);
            spawnDrop('gunpowder', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'spider') {
            spawnDrop('string', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
            if (Math.random() < 0.33) spawnDrop('spider_eye', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'piglin') {
            spawnDrop('gold_nugget', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'creeper') {
            spawnDrop('gunpowder', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2)); 
        } else if (animal.type === 'chicken') {
            spawnDrop('feather', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
            spawnDrop('rawMeat', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'cow' || animal.type === 'mooshroom') {
            spawnDrop('leather', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2)); 
            spawnDrop('rawMeat', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
        } else if (animal.type === 'sheep') {
            spawnDrop(BLOCK_TYPES.WOOL, dp.x, dp.y + 0.8, dp.z, 1);
            spawnDrop('rawMeat', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
        } else if (animal.type === 'pig') {
            spawnDrop('rawMeat', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
        } else if (animal.type === 'rabbit') {
            spawnDrop('rawMeat', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'slime') {
            spawnDrop('slimeball', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2)); 
        } else if (animal.type === 'magma_cube') {
            spawnDrop('magma_cream', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'fish' || animal.type === 'tropical_fish') {
            spawnDrop('raw_fish', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'pufferfish') {
            spawnDrop('pufferfish_item', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'squid' || animal.type === 'glow_squid') {
            spawnDrop('ink_sac', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
        } else if (animal.type === 'phantom') {
            spawnDrop('phantom_membrane', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'guardian') {
            spawnDrop('prismarine_shard', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
            spawnDrop('raw_fish', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'wolf') {
            spawnDrop('bone', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'horse') {
            spawnDrop('leather', dp.x, dp.y + 0.8, dp.z, 1 + Math.floor(Math.random() * 2));
        } else if (animal.type === 'fox') {
            if (Math.random() < 0.5) spawnDrop('berries', dp.x, dp.y + 0.8, dp.z, 1);
        } else if (animal.type === 'dragon') {
            dragonDefeated = true; endPortalOpen = true;
            dragonKillCount++;
            unlockAdvancement('free_the_end');
            if (dragonKillCount >= 2) unlockAdvancement('the_end_again');
            
            
            
            for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
                const k2 = getPosKey(dx, 33, dz);
                if (worldBlocks.has(k2)) removeBlockAt(dx, 33, dz, false, false);
                addBlock(dx, 33, dz, BLOCK_TYPES.END_PORTAL, false, false, true);
            }
            addBlock(0, 34, 0, BLOCK_TYPES.DRAGON_EGG, false, false, true);
            showNotice('🐉 RỒNG ENDER ĐÃ BỊ ĐÁNH BẠI! Cổng về Overworld đã mở ở giữa đảo!');
            updateBossBar(null);
        } else {
            spawnDrop('rawMeat', dp.x, dp.y + 0.8, dp.z, animal.type === 'chicken' || animal.type === 'rabbit' ? 1 : 2);
            if (animal.type === 'sheep') spawnDrop(BLOCK_TYPES.WOOL, dp.x, dp.y + 0.8, dp.z, 1);
            unlockAchievement('first_animal');
        }
        trackHostileKill(animal.type);
        if (playMode === 'multiplayer' && isAdmin) sendNetwork({ type: 'animal_remove', id: animal.id });
        removeAnimal(animal);
        return true;
    }
    return false;
}

function isExposedToSky(x, y, z) {
    const bx = Math.round(x), bz = Math.round(z);
    const headY = Math.floor(y) + 1;
    for (let yy = headY; yy <= headY + 4; yy++) {
        const t = worldBlocks.get(getPosKey(bx, yy, bz));
        if (t && isSolidBlock(t)) return false; 
    }
    const atFeet = worldBlocks.get(getPosKey(bx, Math.floor(y), bz));
    if (atFeet === BLOCK_TYPES.WATER) return false; 
    return true;
}
function updateAnimals(delta, time) {
    animalSpawnTimer -= delta;
    if (animalSpawnTimer <= 0) {
        animalSpawnTimer = 5 + Math.random() * 5;
        
        if (playMode === 'multiplayer' && !isAdmin) {  }
        else if (animals.length < ANIMAL_MAX) {
            const position = findAnimalSpawnPosition();
            if (position) {
                let pool = ['pig', 'cow', 'chicken', 'sheep', 'rabbit', 'fox'];
                const biome = biomeAt(Math.round(position.x), Math.round(position.z));
                if (currentDimension === 'nether') pool = ['blaze', 'ghast', 'piglin', 'piglin', 'magma_cube'];
                else if (currentDimension === 'end') pool = ['enderman', 'enderman', 'phantom'];
                else if (getDaylightInfo().daylight < 0.35) {
                    pool = pool.concat(['zombie', 'creeper', 'skeleton', 'spider', 'enderman', 'slime']);
                    
                    if (Math.random() < 0.12) pool.push('phantom');
                } else {
                    
                    
                    if (biome === 'snow' || biome === 'taiga') pool.push('wolf', 'polar_bear');
                    if (biome === 'plains' || biome === 'savanna') pool.push('horse', 'horse');
                    if (biome === 'jungle') pool.push('panda');
                    if (biome === 'swamp') pool.push('frog', 'slime');
                    if (biome === 'forest') pool.push('bee', 'cat');
                    pool.push('mooshroom', 'ocelot');
                }
                const type = pool[Math.floor(Math.random() * pool.length)];
                
                if (ANIMAL_TYPES[type].aquatic) {
                    const wp = findWaterSpawnPosition();
                    if (wp) spawnAnimal(type, wp.x, wp.y, wp.z, true);
                } else {
                    spawnAnimal(type, position.x, position.y, position.z, true);
                }
            }
        }
    }

    for (let i = animals.length - 1; i >= 0; i--) {
        const animal = animals[i];
        const dxP = animal.group.position.x - player.position.x;
        const dzP = animal.group.position.z - player.position.z;
        
        
        const distanceToPlayer = Math.hypot(dxP, player.position.y - animal.group.position.y, dzP);
        
        
        
        const pFeetY = player.position.y - PLAYER_HEIGHT;
        const pHeadY = player.position.y - 0.2;
        const mobCenterY = animal.group.position.y + 1;
        const dyBody = mobCenterY < pFeetY ? pFeetY - mobCenterY : mobCenterY > pHeadY ? mobCenterY - pHeadY : 0;
        const distanceToBody = Math.hypot(dxP, dyBody, dzP);
        if (distanceToPlayer > 64) {
            removeAnimal(animal);
            continue;
        }

        
        if (animal.type === 'enderman') {
            const feetBlock = worldBlocks.get(getPosKey(Math.round(animal.group.position.x), Math.floor(animal.group.position.y), Math.round(animal.group.position.z)));
            if (feetBlock === BLOCK_TYPES.WATER) {
                teleportEnderman(animal);
                animal.health -= 1;
                if (animal.health <= 0) { removeAnimal(animal); continue; }
            }
        }
        
        if (ANIMAL_TYPES[animal.type].aquatic) {
            const feetBlock = worldBlocks.get(getPosKey(Math.round(animal.group.position.x), Math.floor(animal.group.position.y), Math.round(animal.group.position.z)));
            if (feetBlock !== BLOCK_TYPES.WATER) {
                animal.health -= delta * 1;
                if (animal.health <= 0) { removeAnimal(animal); continue; }
            } else {
                animal.group.position.y += (WATER_LEVEL - 0.5 - animal.group.position.y) * Math.min(1, delta * 2);
            }
        }

        if (animal.spawnScale < 1) {
            animal.spawnScale = Math.min(1, animal.spawnScale + delta * 2.5);
            animal.group.scale.setScalar(animal.spawnScale);
        }

        animal.stateTimer -= delta;
        if (animal.stateTimer <= 0) {
            
            
            let wantsChase = ANIMAL_TYPES[animal.type].hostile && distanceToPlayer < 14;
            if (animal.type === 'enderman') wantsChase = animal.aggro || isPlayerLookingAt(animal);
            if (animal.type === 'spider' && getDaylightInfo().daylight > 0.5 && !animal.aggro) wantsChase = false;
            if (wantsChase) {
                animal.state = 'chase';
                animal.stateTimer = 1.5;
            } else if (Math.random() < 0.35) {
                animal.state = 'idle';
                animal.stateTimer = 2 + Math.random() * 4;
            } else {
                animal.state = 'walk';
                
                animal.targetYaw = Math.random() * Math.PI * 2;
                animal.stateTimer = 2 + Math.random() * 4;
            }
        }

        let moving = false;
        if (animal.state === 'chase' && !animal.primed) {
            const targetYaw = Math.atan2(player.position.x - animal.group.position.x, player.position.z - animal.group.position.z);
            animal.yaw = lerpAngle(animal.yaw, targetYaw, Math.min(1, delta * 6));
        } else if (animal.targetYaw !== undefined) {
            animal.yaw = lerpAngle(animal.yaw, animal.targetYaw, Math.min(1, delta * 4));
        }
        if (animal.state === 'walk' || animal.state === 'flee' || animal.state === 'chase') {
            const speed = animal.state === 'flee' ? animal.speed * 2.4
                : animal.state === 'chase' ? animal.speed * 1.15
                : animal.speed;
            
            
            let moveYaw = animal.yaw;
            if (ANIMAL_TYPES[animal.type].ranged && distanceToPlayer > 4 && distanceToPlayer < 16 && animal.state === 'chase') {
                animal.strafeTimer = (animal.strafeTimer || 0) - delta;
                if (animal.strafeTimer <= 0) { animal.strafeTimer = 2 + Math.random() * 2; animal.strafeDir = Math.random() < 0.5 ? 1 : -1; }
                moveYaw = animal.yaw + (Math.PI / 2) * (animal.strafeDir || 1);
            }
            const nextX = animal.group.position.x + Math.sin(moveYaw) * speed * delta;
            const nextZ = animal.group.position.z + Math.cos(moveYaw) * speed * delta;
            const ground = getGroundBelow(nextX, nextZ, animal.group.position.y);
            if (ground && Math.abs(ground.y - animal.group.position.y) < 1.2) {
                const bx = Math.round(nextX);
                const bz = Math.round(nextZ);
                const bodyY = Math.floor(animal.group.position.y + 0.6);
                if (!worldBlocks.has(getPosKey(bx, bodyY, bz)) && !worldBlocks.has(getPosKey(bx, bodyY + 1, bz))) {
                    animal.group.position.x = nextX;
                    animal.group.position.z = nextZ;
                    animal.group.position.y += (ground.y - animal.group.position.y) * Math.min(1, delta * 8);
                    moving = true;
                }
            }
            if (!moving) {
                
                
                animal.stuckCount = (animal.stuckCount || 0) + 1;
                animal.targetYaw = Math.random() * Math.PI * 2;
                animal.stateTimer = 0.5 + Math.random();
                if (animal.stuckCount >= 3) {
                    animal.stuckCount = 0;
                    const open = findOpenGroundNear(animal.group.position.x, animal.group.position.z, 6);
                    if (open) animal.group.position.set(open.x, open.y, open.z);
                }
            } else {
                animal.stuckCount = 0;
            }
        }

        
        if (ANIMAL_TYPES[animal.type].flying) {
            let targetY = animal.type === 'dragon' ? 42 + Math.sin(time * 0.001) * 4 : animal.flyY + Math.sin(time * 0.002 + animal.id) * 0.5;
            let circleR = 20;
            if (animal.type === 'dragon') {
                
                
                
                animal.diveTimer = (animal.diveTimer === undefined ? 8 : animal.diveTimer) - delta;
                if (animal.diveTimer <= 0) { animal.diving = !animal.diving; animal.diveTimer = animal.diving ? 5 : 10; }
                if (animal.diving) { targetY = 36; circleR = 10; }
                
                
                animal.landTimer = (animal.landTimer === undefined ? 15 : animal.landTimer) - delta;
                if (animal.landTimer <= 0) {
                    animal.landed = !animal.landed;
                    animal.landTimer = animal.landed ? 5 : 15 + Math.random() * 10;
                }
                if (animal.landed) { targetY = 35; circleR = 0; }
                
                animal.dragonShootTimer = (animal.dragonShootTimer || 3) - delta;
                if (animal.dragonShootTimer <= 0) {
                    animal.dragonShootTimer = 3 + Math.random() * 2;
                    spawnProjectile('fireball', animal.group.position.x, animal.group.position.y + 1, animal.group.position.z,
                        player.position.x, player.position.y, player.position.z, false);
                    playSound('hit');
                }
                if (animal.landed && distanceToPlayer < 6) {
                    animal.breathAcc = (animal.breathAcc || 0) + delta;
                    if (animal.breathAcc >= 1) {
                        animal.breathAcc = 0;
                        damageLocalPlayer(2, 'Hơi thở rồng');
                        fireTimer = 5;
                        showNotice('🐉 Hơi thở rồng đang đốt bạn!');
                    }
                    if (Math.random() < delta * 12) spawnParticles(animal.group.position.x, animal.group.position.y + 1, animal.group.position.z, 2, '#ff6d00', 2, 0.5);
                }
            }
            animal.group.position.y += (targetY - animal.group.position.y) * Math.min(1, delta * 2);
            if (animal.type === 'dragon') {
                const ang = time * 0.0004;
                animal.group.position.x = Math.cos(ang) * circleR; animal.group.position.z = Math.sin(ang) * circleR;
                animal.yaw = Math.atan2(-Math.sin(ang), -Math.cos(ang));
                updateBossBar(animal);
            }
        }
        if (ANIMAL_TYPES[animal.type].ranged && distanceToPlayer < 16 && distanceToPlayer > 4) {
            animal.shootTimer -= delta;
            
            if (animal.shootTimer <= 0 && hasLineOfSight(animal, player.position)) {
                animal.shootTimer = 2 + Math.random();
                const kind = animal.type === 'skeleton' ? 'arrow' : 'fireball';
                spawnProjectile(kind, animal.group.position.x, animal.group.position.y + 1.2, animal.group.position.z,
                    player.position.x, player.position.y, player.position.z, false);
                playSound('hit');
            }
        }
        
        
        
        if ((animal.type === 'zombie' || animal.type === 'skeleton') && currentDimension === 'overworld' && getDaylightInfo().daylight > 0.5 && isExposedToSky(animal.group.position.x, animal.group.position.y, animal.group.position.z)) {
            animal.health -= delta * 1.0;
            if (Math.random() < delta * 6) spawnParticles(animal.group.position.x, animal.group.position.y + 1.2, animal.group.position.z, 2, '#ff8a3d', 1.2, 0.5);
            if (animal.health <= 0) { showNotice(`${ANIMAL_TYPES[animal.type].name} đã cháy thành tro dưới nắng!`); removeAnimal(animal); continue; }
        }
        
        if (ANIMAL_TYPES[animal.type].creeper && animal.state === 'chase' && distanceToBody < 2.4) {
            if (!animal.primed) { animal.primed = true; playSound('hiss'); }
            animal.fuseTimer += delta;
            animal.group.scale.setScalar(Math.max(0.01, animal.spawnScale) * (1 + Math.sin(time * 0.03) * 0.08));
            if (animal.fuseTimer >= 1.5) {
                const ax = Math.round(animal.group.position.x);
                const ay = Math.round(animal.group.position.y);
                const az = Math.round(animal.group.position.z);
                removeAnimal(animal);
                explodeTNT(ax, ay, az);
                continue;
            }
        } else if (animal.state === 'chase' && distanceToBody < 1.8) {
            
            
            
            animal.attackTimer -= delta;
            if (animal.attackTimer <= 0) {
                animal.attackTimer = 1.2;
                const MOB_MELEE_DAMAGE = { zombie: 3, spider: 2, enderman: 7, piglin: 5, dragon: 6 }; 
                const dmg = MOB_MELEE_DAMAGE[animal.type] || 2;
                const dx = player.position.x - animal.group.position.x;
                const dz = player.position.z - animal.group.position.z;
                const dl = Math.hypot(dx, dz) || 1;
                damageLocalPlayer(dmg, animal.type === 'dragon' ? 'Rồng Ender' : (animal.name || 'Quái vật'));
                if (!isDead) {
                    
                    
                    player.velocity.x += (dx / dl) * 3.5;
                    player.velocity.z += (dz / dl) * 3.5;
                    player.velocity.y = Math.min(player.velocity.y + 0.5, 2);
                }
                playSound('hit');
            }
        }

        
        if (animal.primed && !(ANIMAL_TYPES[animal.type].creeper && animal.state === 'chase' && distanceToBody < 2.4)) {
            animal.primed = false;
            animal.fuseTimer = 0;
        }
        
        if (animal.inLove) {
            animal.inLove -= delta;
            if (Math.random() < delta * 4) spawnParticles(animal.group.position.x, animal.group.position.y + 1.5, animal.group.position.z, 1, '#ff6b9d', 1, 0.5);
            if (animal.inLove > 0) {
                for (const other of animals) {
                    if (other === animal || other.type !== animal.type || !other.inLove) continue;
                    if (other.group.position.distanceTo(animal.group.position) < 4) {
                        animal.inLove = 0; other.inLove = 0;
                        const bx = (animal.group.position.x + other.group.position.x) / 2;
                        const bz = (animal.group.position.z + other.group.position.z) / 2;
                        const baby = spawnAnimal(animal.type, bx, animal.group.position.y + 1, bz, true);
                        if (baby) { baby.isBaby = true; baby.group.scale.setScalar(0.5); baby.speed = (baby.speed || 2) * 1.2; }
                        spawnParticles(bx, animal.group.position.y + 1.5, bz, 12, '#ff6b9d', 2, 0.8);
                        showNotice(`🐣 ${ANIMAL_TYPES[animal.type].name} con đã ra đời!`);
                        unlockAdvancement('husbandry');
                        break;
                    }
                }
            }
        }
        
        if (animal.leashed && distanceToPlayer > 5) {
            const lx = player.position.x - animal.group.position.x;
            const lz = player.position.z - animal.group.position.z;
            const ll = Math.hypot(lx, lz) || 1;
            animal.group.position.x += (lx / ll) * 3 * delta;
            animal.group.position.z += (lz / ll) * 3 * delta;
            animal.yaw = lerpAngle(animal.yaw, Math.atan2(lx, lz), Math.min(1, delta * 6));
        }

        animal.group.rotation.y = animal.yaw;
        if (moving) {
            animal.legPhase += delta * (animal.state === 'flee' ? 18 : 10);
            const swing = Math.sin(animal.legPhase) * 0.5;
            if (animal.legs[0]) animal.legs[0].rotation.x = swing;
            if (animal.legs[1]) animal.legs[1].rotation.x = -swing;
            if (animal.legs[2]) animal.legs[2].rotation.x = -swing;
            if (animal.legs[3]) animal.legs[3].rotation.x = swing;
        } else {
            for (const leg of animal.legs) {
                leg.rotation.x *= Math.max(0, 1 - delta * 10);
            }
        }
        if (animal.head) {
            animal.head.rotation.x = Math.sin(time * 0.003 + animal.legPhase) * 0.08;
        }

        animal.soundTimer -= delta;
        if (animal.soundTimer <= 0) {
            animal.soundTimer = 10 + Math.random() * 20;
            if (distanceToPlayer < 18) playSound(ANIMAL_TYPES[animal.type].sound);
        }
    }
}


const projectiles = [];
const projectileGroup = new THREE.Group();
scene.add(projectileGroup);
function spawnProjectile(kind, x, y, z, tx, ty, tz, fromPlayer) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(kind === 'arrow' ? 0.12 : 0.4, 0.12, 0.12),
        new THREE.MeshLambertMaterial({ color: kind === 'arrow' ? 0x8d6e63 : 0xff6d00 }));
    mesh.position.set(x, y, z);
    projectileGroup.add(mesh);
    const dir = new THREE.Vector3(tx - x, ty - y, tz - z).normalize();
    projectiles.push({ kind, mesh, vx: dir.x * (kind === 'arrow' ? 22 : 9), vy: dir.y * (kind === 'arrow' ? 22 : 9), vz: dir.z * (kind === 'arrow' ? 22 : 9), fromPlayer, life: 5 });
}

const droppedItems = [];
const dropsGroup = new THREE.Group();
scene.add(dropsGroup);
const MAX_DROPS = 40;
const DROP_LIFETIME = 60;
function spawnDrop(type, x, y, z, amount = 1) {
    if (type === undefined || type === null || amount <= 0) return null;
    if (droppedItems.length >= MAX_DROPS) removeDrop(droppedItems[0]);
    let mat;
    if (typeof type === 'number' && BLOCK_DEFS[type]) { mat = getBlockMaterial(type); }
    else if (FOOD_DEFS[type]) { mat = new THREE.MeshLambertMaterial({ color: FOOD_DEFS[type].color }); }
    else if (SPECIAL_ITEMS[type]) { mat = new THREE.MeshLambertMaterial({ color: SPECIAL_ITEMS[type].color }); }
    else { const md = MATERIAL_DEFS[type]; mat = new THREE.MeshLambertMaterial({ color: md ? md.color : '#cccccc' }); }
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), mat);
    mesh.position.set(x, y, z);
    dropsGroup.add(mesh);
    const drop = { type, amount, mesh, x, y, z, vx: 0, vy: 0, vz: 0, age: 0, phase: Math.random() * Math.PI * 2 };
    droppedItems.push(drop);
    return drop;
}
function removeDrop(drop) {
    const i = droppedItems.indexOf(drop);
    if (i >= 0) droppedItems.splice(i, 1);
    dropsGroup.remove(drop.mesh);
}
function collectDrop(drop) {
    const def = getItemDef(drop.type);
    if (FOOD_DEFS[drop.type]) { addFood(drop.type, drop.amount); }
    else if (SPECIAL_ITEMS[drop.type]) {
        
        
        const emptyIdx = hotbarSlots.findIndex(s => s === null || s === undefined);
        if (emptyIdx >= 0) hotbarSlots[emptyIdx] = drop.type;
        else addCraftingMaterial(drop.type, drop.amount);
    }
    else {
        addCraftingMaterial(drop.type, drop.amount);
    }
    playSound('pickup');
    showNotice(`+${drop.amount} ${def.name}`);
    updateHotbarUI();
}
function updateDroppedItems(delta) {
    if (!droppedItems.length) return;
    const px = player.position.x, py = player.position.y, pz = player.position.z;
    for (let i = droppedItems.length - 1; i >= 0; i--) {
        const d = droppedItems[i];
        d.age += delta;
        if (d.age > DROP_LIFETIME || d.y < -20) { removeDrop(d); continue; }
        const dx = px - d.x, dy = (py - 1) - d.y, dz = pz - d.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        
        
        if (dist < 1.5 && d.age >= 0.5) { collectDrop(d); removeDrop(d); continue; }
        if (dist < 3 && d.age >= 0.4) {
            const pull = (3 - dist) * 6 * delta;
            d.x += dx / dist * pull; d.z += dz / dist * pull; d.y += dy / dist * pull;
        } else {
            const below = blockAt(d.x, d.y - 0.3, d.z);
            if (!isSolidBlock(below)) { d.vy = Math.max(-6, d.vy - 18 * delta); d.y += d.vy * delta; }
            else { d.vy = 0; d.y = Math.floor(d.y) + 0.55; }
            
            d.x += (d.vx || 0) * delta; d.z += (d.vz || 0) * delta;
            if (isSolidBlock(below)) { d.vx = (d.vx || 0) * Math.max(0, 1 - 6 * delta); d.vz = (d.vz || 0) * Math.max(0, 1 - 6 * delta); }
        }
        if (blockAt(d.x, d.y - 0.3, d.z) === BLOCK_TYPES.LAVA) {
            spawnParticles(d.x, d.y, d.z, 6, '#ff6d00', 1, 0.4);
            removeDrop(d); continue;
        }
        d.mesh.position.set(d.x, d.y + Math.sin(performance.now() / 300 + d.phase) * 0.06, d.z);
        d.mesh.rotation.y += delta * 2.2;
    }
}
function updateProjectiles(delta) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= delta;
        p.mesh.position.x += p.vx * delta; p.mesh.position.y += p.vy * delta; p.mesh.position.z += p.vz * delta;
        if (p.kind === 'arrow') p.vy -= 6 * delta;
        const bx = Math.round(p.mesh.position.x), by = Math.round(p.mesh.position.y), bz = Math.round(p.mesh.position.z);
        let dead = p.life <= 0;
        if (worldBlocks.has(getPosKey(bx, by, bz))) {
            if (p.kind === 'fireball') explodeTNT(bx, by, bz);
            
            if (worldBlocks.get(getPosKey(bx, by, bz)) === BLOCK_TYPES.TARGET) {
                const tk = getPosKey(bx, by, bz);
                powerState.set(tk, true);
                setTimeout(() => powerState.delete(tk), 1000);
                showNotice('🎯 Trúng khối mục tiêu! (cấp điện 1 giây)');
            }
            dead = true;
        }
        if (!dead && !p.fromPlayer && p.mesh.position.distanceTo(player.position) < 1.0) {
            damageLocalPlayer(p.kind === 'arrow' ? 3 : 5, p.kind === 'arrow' ? 'Mũi tên' : 'Lửa'); dead = true;
        }
        if (!dead && p.fromPlayer) {
            for (const a of animals) {
                if (a.group.position.distanceTo(p.mesh.position) < 1.2) {
                    const wasAlive = animals.includes(a);
                    const dist = p.mesh.position.distanceTo(player.position);
                    damageAnimal(a, p.kind === 'arrow' ? getToolDamage() : 5, 0, 0); dead = true;
                    
                    if (wasAlive && !animals.includes(a) && p.kind === 'arrow' && a.type === 'skeleton' && dist >= 50) {
                        unlockAdvancement('sniper_duel');
                    }
                    break;
                }
            }
        }
        
        
        if (!dead && !p.fromPlayer && p.kind === 'fireball') {
            for (const a of animals) {
                if (a.type === 'ghast' && a.group.position.distanceTo(p.mesh.position) < 1.2) {
                    const wasAlive = animals.includes(a);
                    damageAnimal(a, 5, 0, 0); dead = true;
                    if (wasAlive && !animals.includes(a)) unlockAdvancement('return_to_sender');
                    break;
                }
            }
        }
        if (dead) { projectileGroup.remove(p.mesh); projectiles.splice(i, 1); }
    }
}
let xpLevel = 0, xpPoints = 0;
const toolDurability = new Map();




const MATERIAL_DURABILITY = { wood: 59, stone: 131, iron: 250, gold: 32, diamond: 1561, netherite: 2031 };
function getToolMaxDurability(tool) {
    if (!tool) return 100;
    if (tool === 'bow') return 385;
    if (tool === 'shears') return 238;
    if (tool === 'fishing_rod' || tool === 'flint_and_steel' || tool === 'lighter') return 64;
    const mat = String(tool).split('_')[0];
    if (MATERIAL_DURABILITY[mat]) return MATERIAL_DURABILITY[mat];
    if (tool === 'pickaxe' || tool === 'axe') return 131; 
    if (tool === 'sword') return 250; 
    return 100;
}
function getToolDurability(tool) { if (!toolDurability.has(tool)) toolDurability.set(tool, getToolMaxDurability(tool)); return toolDurability.get(tool); }
function damageTool(tool, amount = 1) {
    if (!tool || !SPECIAL_ITEMS[tool]) return;
    const d = getToolDurability(tool) - amount;
    toolDurability.set(tool, d);
    if (d <= 0) {
        
        toolDurability.delete(tool);
        const idx = hotbarSlots.findIndex(s => s === tool);
        if (idx >= 0) hotbarSlots[idx] = null;
        showNotice(`💥 ${SPECIAL_ITEMS[tool].name} của bạn đã hỏng!`);
        playSound('break');
        selectHotbarSlot(selectedHotbarIndex);
    } else if (d <= 20) showNotice(`⚠️ ${SPECIAL_ITEMS[tool].name} sắp hỏng (${d})!`);
    updateHotbarUI();
}


function xpForLevel(level) {
    if (level < 16) return 2 * level + 7;
    if (level < 31) return 5 * level - 38;
    return 9 * level - 158;
}
function gainXP(n) {
    xpPoints += n;
    while (xpPoints >= xpForLevel(xpLevel)) { xpPoints -= xpForLevel(xpLevel); xpLevel++; showNotice(`⭐ Lên cấp ${xpLevel}!`); playSound('levelup'); }
    updateXpHud();
}
function updateXpHud() {
    const el = document.getElementById('xp-val');
    if (el) el.innerText = `⭐ Cấp ${xpLevel} (${xpPoints}/${xpForLevel(xpLevel)} XP)`;
}


const xpOrbs = [];
let xpOrbGeo = null;
function spawnXPOrbs(x, y, z, total) {
    if (!xpOrbGeo) xpOrbGeo = new THREE.SphereGeometry(0.14, 8, 6);
    let remaining = total;
    let guard = 0;
    while (remaining > 0 && guard++ < 20) {
        const v = Math.min(remaining, Math.max(1, Math.ceil(total / 10)));
        remaining -= v;
        const mat = new THREE.MeshBasicMaterial({ color: 0xaeea00 });
        const mesh = new THREE.Mesh(xpOrbGeo, mat);
        mesh.position.set(x + (Math.random() - 0.5), y + Math.random() * 0.5, z + (Math.random() - 0.5));
        scene.add(mesh);
        xpOrbs.push({ mesh, amount: v, phase: Math.random() * Math.PI * 2 });
    }
}
function updateXPOrbs(delta, time) {
    for (let i = xpOrbs.length - 1; i >= 0; i--) {
        const o = xpOrbs[i];
        const dx = player.position.x - o.mesh.position.x;
        const dy = (player.position.y - 0.8) - o.mesh.position.y;
        const dz = player.position.z - o.mesh.position.z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        o.mesh.position.y += Math.sin(time * 0.004 + o.phase) * delta * 0.3;
        if (!isDead && d < 6 && d > 0.01) {
            const sp = 6 * delta;
            o.mesh.position.x += dx / d * sp;
            o.mesh.position.y += dy / d * sp;
            o.mesh.position.z += dz / d * sp;
        }
        if (!isDead && d < 1.3) {
            gainXP(o.amount);
            scene.remove(o.mesh); o.mesh.material.dispose();
            xpOrbs.splice(i, 1);
        }
    }
    if (xpOrbs.length > 100) {
        const extra = xpOrbs.splice(0, xpOrbs.length - 100);
        for (const o of extra) { scene.remove(o.mesh); o.mesh.material.dispose(); }
    }
}
function updateBossBar(dragon) {
    const bar = document.getElementById('boss-bar'), fill = document.getElementById('boss-fill');
    if (!bar) return;
    if (!dragon) { bar.style.display = 'none'; return; }
    bar.style.display = 'block';
    if (fill) fill.style.width = Math.max(0, dragon.health / dragon.maxHealth * 100) + '%';
}

const MAX_HUNGER = 20;
let hunger = MAX_HUNGER;
let hungerRenderAccumulator = 0;
let hungerWarningCooldown = 0;
let hungerStarveTimer = 0;
let isSprinting = false;
let campfireCookTimer = 1;

let fishingState = null; 
let boatState = null; 
let ridingEntity = null; 
let spyglassZoom = false;
let campfireFxTimer = 0;
let campfireLight = null;
let lastSleepAt = 0;
let dayCount = 1;
let lastDayPhaseForCount = DAY_START_PHASE;

const FOOD_DEFS = {
    
    apple: { name: 'Táo', icon: '🍎', restore: 4, color: '#e74c3c' },
    rawMeat: { name: 'Thịt sống', icon: '🥩', restore: 3, color: '#e57373' },
    cookedMeat: { name: 'Thịt nướng', icon: '🍖', restore: 8, color: '#a0522d' },
    rottenFlesh: { name: 'Thịt thối', icon: '🥴', restore: 4, color: '#6b7a3a' },
    bread: { name: 'Bánh mì', icon: '🍞', restore: 5, color: '#d7a756' },
    carrot: { name: 'Cà rốt', icon: '🥕', restore: 3, color: '#ff7f2a' },
    potato: { name: 'Khoai tây', icon: '🥔', restore: 1, color: '#c8a165' },
    baked_potato: { name: 'Khoai nướng', icon: '🥔', restore: 5, color: '#a67c3d' },
    golden_apple: { name: 'Táo vàng', icon: '🍏', restore: 4, color: '#ffd700' },
    enchanted_golden_apple: { name: 'Táo vàng phù phép', icon: '🌟', restore: 4, color: '#ffea00' },
    raw_fish: { name: 'Cá sống', icon: '🐟', restore: 2, color: '#7fb3d5' },
    cooked_fish: { name: 'Cá nướng', icon: '🐠', restore: 5, color: '#d98a4b' },
    chorus_fruit: { name: 'Quả Chorus', icon: '🫐', restore: 4, color: '#a06cd5' },
    honey_bottle: { name: 'Chai mật ong', icon: '🍯', restore: 6, color: '#f2b705' },
    milk_bucket: { name: 'Xô sữa', icon: '🥛', restore: 0, color: '#f5f5f5' },
    cookie: { name: 'Bánh quy', icon: '🍪', restore: 2, color: '#8d5a2b' },
    pumpkin_pie: { name: 'Bánh bí ngô', icon: '🥧', restore: 8, color: '#e07b39' },
    berries: { name: 'Quả mọng', icon: '🍇', restore: 2, color: '#c2185b' },
    dried_kelp: { name: 'Tảo khô', icon: '🌿', restore: 1, color: '#4e7a3a' },
    mushroom_stew: { name: 'Súp nấm', icon: '🍲', restore: 6, color: '#a1887f' },
    beetroot_soup: { name: 'Súp củ dền', icon: '🍲', restore: 6, color: '#ad1457' },
    pufferfish_item: { name: 'Cá nóc', icon: '🐡', restore: 1, color: '#e6c34a' }
};
const FOOD_ORDER = ['cooked_fish', 'bread', 'pumpkin_pie', 'golden_apple', 'enchanted_golden_apple', 'cookedMeat', 'apple', 'carrot', 'baked_potato', 'raw_fish', 'honey_bottle', 'mushroom_stew', 'beetroot_soup', 'potato', 'rawMeat', 'berries', 'cookie', 'dried_kelp', 'rottenFlesh', 'pufferfish_item'];
const foodInventory = new Map();
const hungerContainer = document.getElementById('hunger-container');
const foodValEl = document.getElementById('food-val');

function initFoodInventory() {
    foodInventory.clear();
    for (const type of Object.keys(FOOD_DEFS)) foodInventory.set(type, 0);
    
    
    renderHunger();
    renderFoodHud();
}

function getFoodCount(type) {
    return foodInventory.get(type) || 0;
}

function addFood(type, amount = 1) {
    
    
    
    if (gameMode !== 'creative') obtainedItems.add(type);
    if (!FOOD_DEFS[type] || !Number.isFinite(amount) || amount === 0) return 0;
    const next = Math.max(0, getFoodCount(type) + Math.round(amount));
    foodInventory.set(type, next);
    renderFoodHud();
    return next;
}

let lastHungerActive = -1;
function renderHunger() {
    if (!hungerContainer) return;
    hungerContainer.setAttribute('role', 'status');
    hungerContainer.setAttribute('aria-label', `Độ đói: ${Math.round(hunger)} trên ${MAX_HUNGER}`);
    const total = 10;
    const active = Math.ceil((hunger / MAX_HUNGER) * total);
    if (active === lastHungerActive) return;
    lastHungerActive = active;
    hungerContainer.innerHTML = '';
    for (let i = 0; i < total; i++) {
        const icon = document.createElement('span');
        icon.className = 'hunger-icon' + (i < active ? '' : ' empty');
        icon.innerText = '🍗';
        hungerContainer.appendChild(icon);
    }
}

let lastFoodHudText = '';
function renderFoodHud() {
    if (!foodValEl) return;
    const parts = FOOD_ORDER.map(type => `${FOOD_DEFS[type].icon}${getFoodCount(type)}`);
    const text = parts.join('  ');
    if (text === lastFoodHudText) return;
    lastFoodHudText = text;
    foodValEl.innerText = text;
}



let fireTimer = 0, fireTickAcc = 0;
let sessionSaveAcc = 0;
let borderDamageTimer = 0, borderWarnCooldown = 0;
function updateFireStatus(delta) {
    if (isDead) return;
    const liquid = playerLiquidState();
    if (liquid.inWater || weather.raining) fireTimer = 0;
    if (fireTimer > 0) {
        fireTimer -= delta;
        fireTickAcc += delta;
        if (Math.random() < delta * 10 && gameSettings.particles) spawnParticles(player.position.x, player.position.y - 0.5, player.position.z, 1, '#ff8a3d', 1, 0.4);
        if (fireTickAcc >= 1) { fireTickAcc = 0; if (gameMode === 'survival') damageLocalPlayer(1, 'Lửa'); }
    }
}

function updateWorldBorder(delta) {
    const d = Math.max(Math.abs(player.position.x), Math.abs(player.position.z));
    if (d > TRAVEL_LIMIT - 50) {
        borderWarnCooldown -= delta;
        if (borderWarnCooldown <= 0) {
            borderWarnCooldown = 5;
            showNotice('⚠ Bạn đang ở gần biên giới thế giới!');
        }
        if (d >= TRAVEL_LIMIT && gameMode === 'survival') {
            borderDamageTimer += delta;
            if (borderDamageTimer >= 1) { borderDamageTimer = 0; damageLocalPlayer(1, 'Biên giới thế giới'); }
        }
    } else borderDamageTimer = 0;
}
function updateHunger(delta) {
    if (isDead || isUiOpen()) return;
    
    if (gameMode !== 'survival') { if (hunger < MAX_HUNGER) { hunger = MAX_HUNGER; renderHunger(); } return; }
    const drainRate = isSprinting ? 0.16 : 0; 
    hunger = Math.max(0, hunger - drainRate * delta);
    if (poisonTimer > 0) { poisonTimer -= delta; hunger = Math.max(0, hunger - 0.25 * delta); } 
    hungerRenderAccumulator += delta;
    if (hungerRenderAccumulator >= 0.5) {
        hungerRenderAccumulator = 0;
        renderHunger();
    }
    hungerWarningCooldown -= delta;
    if (hunger <= 0) {
        if (hungerWarningCooldown <= 0) {
            hungerWarningCooldown = 25;
            showNotice('Bạn đang rất đói! Hãy ăn táo hoặc thịt (phím X).');
        }
        
        hungerStarveTimer += delta;
        if (hungerStarveTimer >= 4) {
            hungerStarveTimer = 0;
            if (myHealth > 1) damageLocalPlayer(1, 'Cơn đói');
        }
    } else {
        hungerStarveTimer = 0;
        if (hunger >= 18 && myHealth > 0 && myHealth < MAX_HEALTH && !isDead) {
            healthRegenTimer += delta;
            if (healthRegenTimer >= 4) {
                healthRegenTimer = 0;
                myHealth = Math.min(MAX_HEALTH, myHealth + 1);
                renderHearts();
            }
        }
    }
}

const airContainer = document.getElementById('air-container');
function renderAir() {
    if (!airContainer) return;
    const bubbles = Math.ceil((airSupply / 10) * 10);
    if (bubbles === lastAirBubbles) return;
    lastAirBubbles = bubbles;
    airContainer.innerHTML = '';
    const inWater = playerLiquidState().headInWater;
    airContainer.style.display = (inWater || airSupply < 10) ? 'block' : 'none';
    for (let i = 0; i < 10; i++) {
        const icon = document.createElement('span');
        icon.className = 'air-bubble' + (i < bubbles ? '' : ' empty');
        icon.innerText = '🫧';
        airContainer.appendChild(icon);
    }
}
function updateAir(delta) {
    if (isDead || isUiOpen()) return;
    if (gameMode === 'creative') { airSupply = 15; drownTimer = 0; suffocateTimer = 0; renderAir(); return; }
    const liquid = playerLiquidState();
    if (liquid.headInWater) {
        airSupply -= delta;
        if (airSupply <= 0) {
            airSupply = 0;
            drownTimer += delta;
            if (drownTimer >= 1) { drownTimer = 0; damageLocalPlayer(1, 'Chết đuối'); }
        }
    } else {
        airSupply = Math.min(15, airSupply + delta * 5);
        drownTimer = 0;
    }
    
    const headBlock = blockAt(player.position.x, player.position.y - 0.25, player.position.z);
    if (isSolidBlock(headBlock) && headBlock !== BLOCK_TYPES.LEAVES && headBlock !== BLOCK_TYPES.LEAVES2 && blockFam(headBlock) !== 'leaves') {
        suffocateTimer += delta;
        if (suffocateTimer >= 1) { suffocateTimer = 0; damageLocalPlayer(1, 'Ngạt thở'); }
    } else {
        suffocateTimer = 0;
    }
    if (airContainer) {
        airContainer.setAttribute('role', 'status');
        airContainer.setAttribute('aria-label', `Không khí dưới nước: ${Math.ceil(airSupply)} giây`);
    }
    renderAir();
}


function triggerDamageIndicator(amount) {
    let el = document.getElementById('damage-indicator');
    if (!el) {
        el = document.createElement('div');
        el.id = 'damage-indicator';
        el.setAttribute('role', 'alert');
        el.style.cssText = 'position:fixed;top:38%;left:50%;transform:translateX(-50%);font-size:42px;font-weight:bold;color:#fff;text-shadow:0 2px 8px #000;pointer-events:none;z-index:60;display:none;';
        document.body.appendChild(el);
    }
    el.innerText = `-${amount} ❤`;
    el.style.display = 'block';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.display = 'none'; }, 800);
}



function throwSelectedItem() {
    if (isDead || isUiOpen()) return false;
    const item = hotbarSlots[selectedHotbarIndex];
    if (item === null || item === undefined) { showNotice('Ô hotbar trống — không có gì để ném.'); return false; }
    const def = getItemDef(item);
    if (typeof item === 'number') {
        if (gameMode === 'survival') {
            if (getBlockCount(item) <= 0) { showNotice(`Hết ${def.name} rồi!`); return false; }
            craftingMaterials.set(item, getBlockCount(item) - 1);
            if (getBlockCount(item) <= 0) hotbarSlots[selectedHotbarIndex] = null; 
        } else {
            hotbarSlots[selectedHotbarIndex] = null; 
        }
    } else {
        
        
        if (gameMode === 'survival' && FOOD_DEFS[item]) addFood(item, -1);
        else if (gameMode === 'survival' && typeof item === 'string' && (craftingMaterials.get(item) || 0) > 0) craftingMaterials.set(item, (craftingMaterials.get(item) || 0) - 1);
        hotbarSlots[selectedHotbarIndex] = null;
    }
    const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
    const p = player.position;
    const drop = spawnDrop(item, p.x + dir.x * 1.2, p.y + dir.y * 0.5 - 0.2, p.z + dir.z * 1.2, 1);
    if (drop) { drop.vy = 2.2; drop.vx = dir.x * 3; drop.vz = dir.z * 3; } 
    selectHotbarSlot(selectedHotbarIndex);
    updateHotbarUI();
    playSound('place');
    showNotice(`Đã ném 1 ${def.name}.`);
    return true;
}

function throwStack() {
    
    if (isDead || isUiOpen()) return false;
    const item = hotbarSlots[selectedHotbarIndex];
    if (item === null || item === undefined) { showNotice('Ô hotbar trống — không có gì để ném.'); return false; }
    const def = getItemDef(item);
    let count = 1;
    if (typeof item === 'number') {
        count = gameMode === 'survival' ? getBlockCount(item) : 64;
        if (gameMode === 'survival') {
            if (count <= 0) { showNotice(`Hết ${def.name} rồi!`); return false; }
            craftingMaterials.set(item, 0);
        }
        hotbarSlots[selectedHotbarIndex] = null; 
    } else {
        if (gameMode === 'survival' && FOOD_DEFS[item]) { count = getFoodCount(item); addFood(item, -count); }
        else if (gameMode === 'survival' && typeof item === 'string') { count = craftingMaterials.get(item) || 1; craftingMaterials.set(item, 0); }
        hotbarSlots[selectedHotbarIndex] = null;
    }
    const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
    const p = player.position;
    const drop = spawnDrop(item, p.x + dir.x * 1.2, p.y + dir.y * 0.5 - 0.2, p.z + dir.z * 1.2, count);
    if (drop) { drop.vy = 2.2; drop.vx = dir.x * 3; drop.vz = dir.z * 3; }
    selectHotbarSlot(selectedHotbarIndex);
    updateHotbarUI();
    playSound('place');
    showNotice(`Đã ném ${count} ${def.name}.`);
    return true;
}




let eatingState = null; 
function startEating(preferType) {
    if (isDead || isUiOpen() || eatingState) return;
    let type = null, kind = null;
    
    if (preferType && ((FOOD_DEFS[preferType] && getFoodCount(preferType) > 0) || (preferType === 'potion' && getCraftingMaterialCount('potion') > 0))) {
        type = preferType; kind = preferType === 'potion' ? 'potion' : 'food';
    } else if (getCraftingMaterialCount('potion') > 0) { type = 'potion'; kind = 'potion'; }
    else {
        for (const t of FOOD_ORDER) {
            if (getFoodCount(t) > 0) { type = t; kind = 'food'; break; }
        }
    }
    if (!type) { showNotice('Bạn không có thức ăn hay thuốc. Phá lá cây tìm táo, săn động vật, hoặc pha thuốc.'); return; }
    eatingState = { type, kind, progress: 0 };
    playSound('eat');
    showNotice(kind === 'potion' ? '🧪 Đang uống thuốc... (giữ X)' : `🍽 Đang ăn ${FOOD_DEFS[type].name}... (giữ X)`);
}
function cancelEating() {
    if (eatingState) { eatingState = null; }
}
function updateEating(delta) {
    
    if (potionHealTimer > 0) {
        potionHealTimer -= delta;
        potionHealAcc += delta;
        if (potionHealAcc >= 1) {
            potionHealAcc = 0;
            if (myHealth > 0 && myHealth < MAX_HEALTH) { myHealth = Math.min(MAX_HEALTH, myHealth + 1); renderHearts(); }
        }
    }
    if (!eatingState) return;
    eatingState.progress += delta;
    heldSwing = Math.max(heldSwing, 0.5); 
    if (Math.random() < delta * 8) {
        const p = player.position;
        const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
        if (gameSettings.particles) spawnParticles(p.x + dir.x, p.y - 0.3 + dir.y, p.z + dir.z, 1, eatingState.kind === 'potion' ? '#e91e63' : '#a0522d', 1, 0.4);
    }
    if (eatingState.progress >= 1.2) {
        const { type, kind } = eatingState;
        eatingState = null;
        if (kind === 'potion') {
            craftingMaterials.set('potion', Math.max(0, getCraftingMaterialCount('potion') - 1));
            potionHealTimer = 6;
            potionHealAcc = 0;
            showNotice('🧪 Thuốc hồi máu: +1 máu/giây trong 6 giây!');
        } else {
            addFood(type, -1);
            hunger = Math.min(MAX_HUNGER, hunger + FOOD_DEFS[type].restore);
            renderHunger();
            if (type === 'rottenFlesh' && Math.random() < 0.3) {
                poisonTimer = 10;
                showNotice('🤢 Thịt thối! Bạn bị ngộ độc (đói nhanh trong 10 giây).');
            }
            if (type === 'pufferfish_item') {
                poisonTimer = 10;
                showNotice('🐡 Cá nóc! Bạn bị ngộ độc (đói nhanh trong 10 giây).');
            }
            if (type === 'golden_apple') {
                potionHealTimer = 6; potionHealAcc = 0;
                showNotice('🍏 Táo vàng: hồi máu dần trong 6 giây!');
            }
            if (type === 'enchanted_golden_apple') {
                
                
                potionHealTimer = 20; potionHealAcc = 0;
                unlockAdvancement('overpowered');
                showNotice('🌟 Táo vàng phù phép: hồi máu dần trong 20 giây!');
            }
            if (type === 'chorus_fruit') {
                
                const nx = player.position.x + (Math.random() - 0.5) * 16;
                const nz = player.position.z + (Math.random() - 0.5) * 16;
                const g = getGroundBelow(nx, nz, player.position.y + 8);
                if (g) { player.position.set(nx, g.y + 1, nz); player.velocity.set(0, 0, 0); flushMoveNow(); showNotice('🌀 Quả Chorus dịch chuyển bạn đi chỗ khác!'); }
            }
            if (type === 'honey_bottle' || type === 'milk_bucket') {
                poisonTimer = 0; fireTimer = 0;
                showNotice(type === 'honey_bottle' ? '🍯 Mật ong đã giải độc!' : '🥛 Sữa đã giải độc và dập lửa!');
                if (type === 'milk_bucket') { hotbarSlots[selectedHotbarIndex] = 'bucket'; selectHotbarSlot(selectedHotbarIndex); }
            }
            showNotice(`Đã ăn ${FOOD_DEFS[type].name}! Độ đói: ${Math.round(hunger)}/${MAX_HUNGER}`);
            unlockAchievement('first_eat');
        }
        playSound('eat');
        updateHotbarUI();
    }
}
function eatBestFood() { startEating(); return true; }

function trySleep(bx, by, bz) {
    if (isDead) return false;
    
    
    
    
    if (currentDimension !== 'overworld') {
        if (Number.isFinite(bx) && Number.isFinite(by) && Number.isFinite(bz)) {
            explodeTNT(bx, by, bz);
            showNotice('💥 Giường nổ tung! Ở Nether/End không ngủ được (như Minecraft thật).');
        }
        return false;
    }
    if (getDaylightInfo().daylight > 0.35) {
        showNotice('Chỉ có thể ngủ vào ban đêm.');
        return false;
    }
    const now = performance.now();
    if (now - lastSleepAt < 5000) return false;
    lastSleepAt = now;
    if (Number.isFinite(bx) && Number.isFinite(by) && Number.isFinite(bz)) {
        respawnPoint = new THREE.Vector3(bx, by + 2.2, bz);
    }
    if (playMode === 'multiplayer') {
        
        sendNetwork({ type: 'sleep_request' });
        showNotice('🛏 Bạn đã lên giường... chờ trời sáng. Điểm hồi sinh đã đặt tại giường.');
        playSound('sleep');
        unlockAchievement('first_sleep');
        unlockAdvancement('sweet_dreams');
        return true;
    }
    setDayPhase(0.0);
    dayCount++;
    lastDayPhaseForCount = dayPhase;
    showNotice(`Bạn đã ngủ qua đêm. Chào buổi sáng ngày ${dayCount}! Điểm hồi sinh đã đặt tại giường.`);
    playSound('sleep');
    unlockAchievement('first_sleep');
    unlockAdvancement('sweet_dreams');
    updateDayHud();
    return true;
}

function updateCampfireCooking(delta) {
    campfireCookTimer -= delta;
    if (campfireCookTimer > 0) return;
    campfireCookTimer = 1;
    if (getFoodCount('rawMeat') <= 0 && getFoodCount('raw_fish') <= 0) return;

    const px = Math.round(player.position.x);
    const py = Math.round(player.position.y);
    const pz = Math.round(player.position.z);
    let near = false;
    for (let x = px - 5; x <= px + 5 && !near; x++) {
        for (let y = py - 3; y <= py + 3 && !near; y++) {
            for (let z = pz - 5; z <= pz + 5; z++) {
                if (worldBlocks.get(getPosKey(x, y, z)) === BLOCK_TYPES.CAMPFIRE) {
                    near = true;
                    break;
                }
            }
        }
    }

    if (near) {
        if (getFoodCount('rawMeat') > 0) {
            addFood('rawMeat', -1);
            addFood('cookedMeat', 1);
            showNotice('🔥 Lửa trại đã nấu chín 1 thịt sống!');
        } else {
            addFood('raw_fish', -1);
            addFood('cooked_fish', 1);
            showNotice('🔥 Lửa trại đã nấu chín 1 cá sống!');
        }
        playSound('cook');
    }
}

function updateCampfireEffects(delta, time) {
    if (!campfireLight) {
        campfireLight = new THREE.PointLight(0xff8a3d, 0, 9, 2);
        scene.add(campfireLight);
    }
    campfireFxTimer -= delta;
    if (campfireFxTimer > 0) return;
    campfireFxTimer = 0.4;

    const px = Math.round(player.position.x);
    const py = Math.round(player.position.y);
    const pz = Math.round(player.position.z);
    let nearest = null;
    let best = 64;
    for (let x = px - 6; x <= px + 6; x++) {
        for (let y = py - 3; y <= py + 3; y++) {
            for (let z = pz - 6; z <= pz + 6; z++) {
                if (worldBlocks.get(getPosKey(x, y, z)) !== BLOCK_TYPES.CAMPFIRE) continue;
                const d = (x - player.position.x) ** 2 + (y - player.position.y) ** 2 + (z - player.position.z) ** 2;
                if (d < best) { best = d; nearest = { x, y, z }; }
            }
        }
    }

    if (nearest) {
        campfireLight.position.set(nearest.x, nearest.y + 1.1, nearest.z);
        campfireLight.intensity = 1.2 + Math.sin(time * 0.012) * 0.25;
        if (Math.random() < 0.65) {
            spawnParticles(nearest.x + 0.5, nearest.y + 0.8, nearest.z + 0.5, 2, '#ff8a3d', 0.9, 0.6);
        }
    } else {
        campfireLight.intensity = 0;
    }
}


let cloudsMaterial = null;
function createClouds() {
    const cloudGeo = new THREE.BoxGeometry(12, 1.8, 7);
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    cloudsMaterial = cloudMat;
    const cloudsGroup = new THREE.Group();
    const CLOUD_COUNT = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 12 : 26;
    for (let i = 0; i < CLOUD_COUNT; i++) {
        const cloud = new THREE.Mesh(cloudGeo, cloudMat);
        cloud.position.set(
            (Math.random() - 0.5) * 240,
            100 + Math.random() * 4, 
            (Math.random() - 0.5) * 240
        );
        cloudsGroup.add(cloud);
    }
    scene.add(cloudsGroup);
    return cloudsGroup;
}
const clouds = createClouds();

const highlightBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.002, 1.002, 1.002)),
    new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 })
);
highlightBox.visible = false;
scene.add(highlightBox);


const highlightFill = new THREE.Mesh(
    new THREE.BoxGeometry(1.002, 1.002, 1.002),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false })
);
highlightFill.visible = false;
scene.add(highlightFill);


const highlightHalo = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.06, 1.06, 1.06)),
    new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 })
);
highlightHalo.visible = false;
scene.add(highlightHalo);


const particleGroup = new THREE.Group();
scene.add(particleGroup);
const particleGeometry = new THREE.BoxGeometry(0.14, 0.14, 0.14);
const particleMaterials = new Map();
const activeParticles = [];

function getParticleMaterial(color) {
    if (!particleMaterials.has(color)) {
        particleMaterials.set(color, new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.9
        }));
    }
    return particleMaterials.get(color);
}

function spawnParticles(x, y, z, count, color, speed = 2.5, life = 0.7) {
    
    
    while (activeParticles.length > 300) {
        const old = activeParticles.shift();
        particleGroup.remove(old.mesh);
    }
    if (!gameSettings.particles && count > 4) count = 2;
    const material = getParticleMaterial(color);
    for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(particleGeometry, material);
        mesh.position.set(
            x + (Math.random() - 0.5) * 0.7,
            y + (Math.random() - 0.5) * 0.7,
            z + (Math.random() - 0.5) * 0.7
        );
        const scale = 0.5 + Math.random() * 0.9;
        mesh.scale.setScalar(scale);
        particleGroup.add(mesh);
        activeParticles.push({
            mesh,
            vx: (Math.random() - 0.5) * speed * 2,
            vy: Math.random() * speed + 0.5,
            vz: (Math.random() - 0.5) * speed * 2,
            life,
            maxLife: life,
            baseScale: scale
        });
    }
}

function updateParticles(delta) {
    for (let i = activeParticles.length - 1; i >= 0; i--) {
        const p = activeParticles[i];
        p.life -= delta;
        if (p.life <= 0) {
            particleGroup.remove(p.mesh);
            activeParticles.splice(i, 1);
            continue;
        }
        p.vy -= 16 * delta;
        p.mesh.position.x += p.vx * delta;
        p.mesh.position.y += p.vy * delta;
        p.mesh.position.z += p.vz * delta;
        p.mesh.scale.setScalar(p.baseScale * Math.max(0.1, p.life / p.maxLife));
    }
}

function clearParticles() {
    for (const p of activeParticles) particleGroup.remove(p.mesh);
    activeParticles.length = 0;
}


const boxGeometry = new THREE.BoxGeometry(1, 1, 1);



function shadeBoxGeometry(geo) {
    if (!geo || geo.userData.shaded) return geo;
    const faceShade = [0.88, 0.74, 1.0, 0.64, 0.88, 0.74];
    const colors = new Float32Array(24 * 3);
    for (let f = 0; f < 6; f++) {
        for (let v = 0; v < 4; v++) {
            const i = (f * 4 + v) * 3;
            colors[i] = faceShade[f]; colors[i + 1] = faceShade[f]; colors[i + 2] = faceShade[f];
        }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.userData.shaded = true;
    return geo;
}
shadeBoxGeometry(boxGeometry);
const worldBlocks = new Map();
const chunks = new Map();
const worldDeltas = new Map();
let lastChunkCx = null;
let lastChunkCz = null;

function getPosKey(x, y, z) {
    return `${Math.round(x)},${Math.round(y)},${Math.round(z)}`;
}

function getChunkKey(cx, cz) {
    return `${cx},${cz}`;
}

function getChunkKeyForBlock(x, z) {
    return getChunkKey(Math.floor(x / CHUNK_SIZE), Math.floor(z / CHUNK_SIZE));
}

function isInsideWorld(x, y, z) {
    return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) &&
           y >= 0 && y < MAX_WORLD_HEIGHT;
}

function pseudoNoise(x, z) {
    x += worldSeedX; z += worldSeedZ;
    return Math.sin(x * 0.18) * Math.cos(z * 0.18) * 2.5 +
           Math.sin(x * 0.08 + z * 0.08) * 3 +
           Math.cos(x * 0.3) * 1.0;
}


function octaveNoise(x, z, octaves) {
    x += worldSeedX; z += worldSeedZ;
    let v = 0, amp = 1, freq = 1, total = 0;
    for (let i = 0; i < octaves; i++) {
        v += (Math.sin(x * 0.18 * freq) * Math.cos(z * 0.18 * freq) * 2.5 +
              Math.sin((x * 0.08 + z * 0.08) * freq) * 3 +
              Math.cos(x * 0.3 * freq)) * amp;
        total += amp; amp *= 0.5; freq *= 2.1;
    }
    return v / total; 
}
function tempNoise(x, z) { x += worldSeedX; z += worldSeedZ; return Math.sin(x * 0.013 + 7.3) * Math.cos(z * 0.013 - 2.1) + Math.sin(x * 0.004 - 1.7) * 0.6; }
function moistNoise(x, z) { x += worldSeedX; z += worldSeedZ; return Math.sin(x * 0.011 - 1.7) * Math.cos(z * 0.011 + 4.2) + Math.sin((x + z) * 0.005 + 2.0) * 0.6; }
function mountainNoise(x, z) { 
    x += worldSeedX; z += worldSeedZ;
    const n = Math.sin(x * 0.008 + 3.1) * Math.cos(z * 0.008 - 1.2) + Math.sin(x * 0.003 - 0.7) * 0.7;
    return Math.max(0, (n - 0.55) / 0.9);
}
function oceanNoise(x, z) { x += worldSeedX; z += worldSeedZ; return Math.sin(x * 0.006 + 11.0) * Math.cos(z * 0.006 - 5.0); }

function getTerrainHeight(x, z) {
    if (currentDimension === 'nether') return 32 + Math.floor(Math.sin(x * 0.15) * Math.cos(z * 0.15) * 4 + Math.sin(x * 0.05 + z * 0.05) * 3);
    if (currentDimension === 'end') { const d = Math.hypot(x, z); return d < 42 ? 32 : 0; }
    
    
    
    const base = 48 + octaveNoise(x, z, 3) * 1.6;
    const m = mountainNoise(x, z);
    const h = base + m * m * 38;
    const hh = oceanNoise(x, z) < -0.62 ? 38 + octaveNoise(x, z, 2) * 1.5 : h;
    return Math.max(1, Math.min(MAX_WORLD_HEIGHT - 12, Math.floor(hh)));
}
function netherBiomeAt(x, z) {
    const n = Math.sin(x * 0.05 + 3.1) * Math.cos(z * 0.05 - 1.2);
    const m = Math.sin(x * 0.02 - 0.7) * Math.cos(z * 0.023 + 2.2);
    if (n > 0.55) return 'soul_sand_valley';
    if (n < -0.55) return 'basalt_deltas';
    if (m > 0.35) return 'crimson_forest';
    if (m < -0.35) return 'warped_forest';
    return 'nether_wastes';
}




function biomeAt(x, z) {
    if (currentDimension === 'nether') return netherBiomeAt(x, z);
    if (currentDimension === 'end') return 'end';
    const h = getTerrainHeight(x, z);
    if (h < WATER_LEVEL - 2) return 'ocean';
    if (h <= WATER_LEVEL + 1) return 'beach';
    if (mountainNoise(x, z) > 0.55) return 'mountains';
    const t = tempNoise(x, z), mo = moistNoise(x, z);
    if (t > 0.9 && mo < 0.1) return 'desert';
    if (t > 0.7 && mo < 0.5) return 'savanna';
    if (t > 0.4 && mo > 0.7) return 'jungle';
    if (t < -0.9) return 'snow';
    if (t < -0.55) return 'taiga';
    if (mo > 0.9 && t > -0.4 && t < 0.5) return 'swamp';
    if (mo > 0.25) return 'forest';
    return 'plains';
}

function caveValue(x, y, z) {
    return Math.sin(x * 0.14 + 1.7) * Math.sin(y * 0.22 + 0.6) * Math.sin(z * 0.14 - 2.4)
        + Math.sin(x * 0.05 + y * 0.09) * 0.45;
}

function treeLogFor(x, z) {
    const biome = biomeAt(x, z);
    if (biome === 'snow' || biome === 'taiga') return BLOCK_TYPES.SPRUCE_LOG;
    if (biome === 'swamp') return BLOCK_TYPES.DARK_OAK_LOG;
    if (biome === 'jungle') return BLOCK_TYPES.JUNGLE_LOG;
    if (biome === 'savanna') return BLOCK_TYPES.ACACIA_LOG;
    if (biome === 'forest') return hash3(x, 0, z) < 0.5 ? BLOCK_TYPES.BIRCH_LOG : BLOCK_TYPES.WOOD;
    return BLOCK_TYPES.WOOD;
}
function hasTreeAt(x, z) {
    if (Math.hypot(x - spawnPoint.x, z - spawnPoint.z) < 7) return false; 
    if (getTerrainHeight(x, z) < WATER_LEVEL) return false; 
    const biome = biomeAt(x, z);
    if (biome === 'desert' || biome === 'ocean' || biome === 'beach' || biome === 'mountains') return false;
    const density = biome === 'forest' ? 0.06 : biome === 'jungle' ? 0.09 : biome === 'taiga' ? 0.035 :
        biome === 'swamp' ? 0.025 : biome === 'savanna' ? 0.008 : 0.012;
    const seed = Math.sin((x + worldSeedX) * 12.9898 + (z + worldSeedZ) * 78.233) * 43758.5453;
    return (seed - Math.floor(seed)) < density;
}

function forEachTreeBlock(tx, tz, callback) {
    const baseY = getTerrainHeight(tx, tz) + 1;
    const topY = baseY + 4;

    const logType = treeLogFor(tx, tz);
    for (let dy = 0; dy < 4; dy++) {
        callback(tx, baseY + dy, tz, logType);
    }

    
    
    for (let lx = -2; lx <= 2; lx++) {
        for (let lz = -2; lz <= 2; lz++) {
            if (Math.abs(lx) === 2 && Math.abs(lz) === 2) continue;
            if (lx === 0 && lz === 0) continue;
            callback(tx + lx, topY - 1, tz + lz, BLOCK_TYPES.LEAVES);
        }
    }
    for (let lx = -1; lx <= 1; lx++) {
        for (let lz = -1; lz <= 1; lz++) {
            if (lx === 0 && lz === 0) continue;
            callback(tx + lx, topY, tz + lz, BLOCK_TYPES.LEAVES);
        }
    }
    callback(tx + 1, topY + 1, tz, BLOCK_TYPES.LEAVES);
    callback(tx - 1, topY + 1, tz, BLOCK_TYPES.LEAVES);
    callback(tx, topY + 1, tz + 1, BLOCK_TYPES.LEAVES);
    callback(tx, topY + 1, tz - 1, BLOCK_TYPES.LEAVES);
    callback(tx, topY + 2, tz, BLOCK_TYPES.LEAVES);
}

function loadNetherChunk(chunk, cx, cz) {
    const originX = cx * CHUNK_SIZE, originZ = cz * CHUNK_SIZE;
    for (let dx = 0; dx < CHUNK_SIZE; dx++) for (let dz = 0; dz < CHUNK_SIZE; dz++) {
        const x = originX + dx, z = originZ + dz, biome = netherBiomeAt(x, z);
        const h = 32 + Math.floor(Math.sin(x * 0.15) * Math.cos(z * 0.15) * 4 + Math.sin(x * 0.05 + z * 0.05) * 3);
        for (let y = 0; y <= h; y++) {
            let type = BLOCK_TYPES.NETHERRACK;
            if (y === 0) type = BLOCK_TYPES.BEDROCK;
            else if (biome === 'soul_sand_valley' && y >= h - 2) type = BLOCK_TYPES.SOUL_SAND;
            else if (biome === 'basalt_deltas' && y >= h - 3) type = BLOCK_TYPES.BASALT;
            else if (biome === 'crimson_forest' && y === h) type = BLOCK_TYPES.CRIMSON_NYLIUM;
            else if (biome === 'warped_forest' && y === h) type = BLOCK_TYPES.WARPED_NYLIUM;
            else if (y <= 20 && hash3(x, y, z) < 0.0005) type = BLOCK_TYPES.ANCIENT_DEBRIS; 
            else if (hash3(x, y, z) < 0.012) type = BLOCK_TYPES.NETHER_QUARTZ_ORE;
            else if (hash3(x, y, z) < 0.02) type = BLOCK_TYPES.MAGMA_BLOCK;
            else if (hash3(x, y, z) < 0.028) type = BLOCK_TYPES.BLACKSTONE;
            chunk.blocks.set(getPosKey(x, y, z), type);
        }
        
        
        if (h < 31) {
            for (let y = h + 1; y <= 31; y++) chunk.blocks.set(getPosKey(x, y, z), BLOCK_TYPES.LAVA);
        }
        
        if (hash3(x, 7, z) < 0.05 && h > 31) chunk.blocks.set(getPosKey(x, h + 1, z), BLOCK_TYPES.LAVA);
        if (hash3(x, 3, z) < 0.06 && h <= 32) chunk.blocks.set(getPosKey(x, h, z), BLOCK_TYPES.MAGMA_BLOCK);
        if (hash3(x, 60, z) < 0.03) chunk.blocks.set(getPosKey(x, 60, z), BLOCK_TYPES.GLOWSTONE);
        for (let y = 60; y <= 63; y++) chunk.blocks.set(getPosKey(x, y, z), BLOCK_TYPES.NETHERRACK);
        if ((biome === 'crimson_forest' || biome === 'warped_forest') && hash3(x, 0, z) < 0.02) {
            const stem = biome === 'crimson_forest' ? BLOCK_TYPES.CRIMSON_STEM : BLOCK_TYPES.WARPED_STEM;
            const cap = biome === 'crimson_forest' ? BLOCK_TYPES.NETHER_WART_BLOCK : BLOCK_TYPES.WARPED_WART_BLOCK;
            const stemH = 4 + Math.floor(hash3(x, 5, z) * 4); 
            for (let dy = 1; dy <= stemH; dy++) chunk.blocks.set(getPosKey(x, h + dy, z), stem);
            
            
            const topY = h + stemH;
            for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
                if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
                chunk.blocks.set(getPosKey(x + dx, topY, z + dz), cap);
            }
            for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
                if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
                chunk.blocks.set(getPosKey(x + dx, topY + 1, z + dz), cap);
            }
            chunk.blocks.set(getPosKey(x, topY + 2, z), cap);
        }
        if (hash3(x, 3, z) < 0.01) { for (let dy = 0; dy < 5; dy++) chunk.blocks.set(getPosKey(x, h + 1 + dy, z), BLOCK_TYPES.NETHER_BRICKS); }
    }
}
function loadEndChunk(chunk, cx, cz) {
    const originX = cx * CHUNK_SIZE, originZ = cz * CHUNK_SIZE;
    for (let dx = 0; dx < CHUNK_SIZE; dx++) for (let dz = 0; dz < CHUNK_SIZE; dz++) {
        const x = originX + dx, z = originZ + dz, d = Math.hypot(x, z);
        if (d > 42) continue;
        for (let y = 0; y <= 32; y++) chunk.blocks.set(getPosKey(x, y, z), y === 0 ? BLOCK_TYPES.BEDROCK : BLOCK_TYPES.END_STONE);
        if (d > 44) continue;
    }
    
    for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2, px = Math.round(Math.cos(ang) * 18), pz = Math.round(Math.sin(ang) * 18);
        if (px < originX || px >= originX + CHUNK_SIZE || pz < originZ || pz >= originZ + CHUNK_SIZE) continue;
        const ph = 36 + (i % 4) * 4;
        for (let y = 33; y <= ph; y++) chunk.blocks.set(getPosKey(px, y, pz), BLOCK_TYPES.OBSIDIAN);
        chunk.blocks.set(getPosKey(px, ph + 1, pz), BLOCK_TYPES.END_CRYSTAL); 
    }
    for (let dx = 0; dx < CHUNK_SIZE; dx++) for (let dz = 0; dz < CHUNK_SIZE; dz++) {
        const x = originX + dx, z = originZ + dz, d = Math.hypot(x, z);
        if (d > 30 && d < 42 && hash3(x, 0, z) < 0.01) {
            chunk.blocks.set(getPosKey(x, 33, z), BLOCK_TYPES.CHORUS_PLANT);
            chunk.blocks.set(getPosKey(x, 34, z), BLOCK_TYPES.CHORUS_FLOWER);
        }
    }
    if (cx === 0 && cz === 0 && !endPortalOpen) {
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++)
            chunk.blocks.set(getPosKey(dx, 33, dz), BLOCK_TYPES.BEDROCK);
    }
}
function loadChunk(cx, cz) {
    const chunkKey = getChunkKey(cx, cz);
    if (chunks.has(chunkKey)) return;

    const chunk = {
        key: chunkKey,
        cx,
        cz,
        blocks: new Map(),
        group: new THREE.Group(),
        meshes: [],
        
        box: new THREE.Box3(
            new THREE.Vector3(cx * CHUNK_SIZE, 0, cz * CHUNK_SIZE),
            new THREE.Vector3(cx * CHUNK_SIZE + CHUNK_SIZE, MAX_WORLD_HEIGHT, cz * CHUNK_SIZE + CHUNK_SIZE)
        )
    };
    scene.add(chunk.group);
    chunks.set(chunkKey, chunk);

    const originX = cx * CHUNK_SIZE;
    const originZ = cz * CHUNK_SIZE;
    if (currentDimension === 'nether' || currentDimension === 'end') {
        if (currentDimension === 'nether') loadNetherChunk(chunk, cx, cz); else loadEndChunk(chunk, cx, cz);
        for (const delta of worldDeltas.values()) {
            if (Math.floor(delta.x / CHUNK_SIZE) !== cx || Math.floor(delta.z / CHUNK_SIZE) !== cz) continue;
            const key = getPosKey(delta.x, delta.y, delta.z);
            if (delta.action === 'break') chunk.blocks.delete(key); else chunk.blocks.set(key, clampBlockType(delta.blockType));
        }
        for (const [key, type] of chunk.blocks) worldBlocks.set(key, type);
        rebuildChunkMesh(chunk);
        return;
    }

    for (let dx = 0; dx < CHUNK_SIZE; dx++) {
        const x = originX + dx;
        for (let dz = 0; dz < CHUNK_SIZE; dz++) {
            const z = originZ + dz;
            const h = getTerrainHeight(x, z);
            const isBeach = h <= WATER_LEVEL + 1;
            const biome = biomeAt(x, z);
            const snowCap = h >= 72 || biome === 'snow' || biome === 'taiga';
            for (let y = 0; y <= h; y++) {
                let type;
                if (y === h) type = isBeach ? BLOCK_TYPES.SAND : (biome === 'desert' || biome === 'savanna') ? BLOCK_TYPES.SAND : snowCap ? BLOCK_TYPES.SNOW : biome === 'mountains' ? BLOCK_TYPES.STONE : biome === 'swamp' ? (hash3(x, y, z) < 0.3 ? BLOCK_TYPES.CLAY : BLOCK_TYPES.DIRT) : BLOCK_TYPES.GRASS;
                else if (y >= h - 2) type = (isBeach || biome === 'desert' || biome === 'savanna') ? BLOCK_TYPES.SAND : biome === 'mountains' ? BLOCK_TYPES.STONE : BLOCK_TYPES.DIRT;
                else if (y === 0) type = BLOCK_TYPES.BEDROCK;
                else {
                    
                    type = y <= 12 ? BLOCK_TYPES.DEEPSLATE : BLOCK_TYPES.STONE;
                    
                    if (y <= 4 && hash3(x, y, z) < (5 - y) * 0.18) type = BLOCK_TYPES.BEDROCK;
                    else {
                        const oreRoll = hash3(x, y, z);
                        
                        
                        
                        
                        if (y <= 16 && oreRoll < 0.0015) type = BLOCK_TYPES.DIAMOND_ORE;
                        else if (biome === 'mountains' && y <= 18 && oreRoll < 0.001) type = BLOCK_TYPES.EMERALD_ORE;
                        else if (y <= 20 && oreRoll < 0.002) type = BLOCK_TYPES.LAPIS_ORE;
                        else if (y <= 16 && oreRoll < 0.005) type = BLOCK_TYPES.REDSTONE_ORE;
                        else if (y <= 25 && oreRoll < 0.001) type = BLOCK_TYPES.GOLD_ORE;
                        else if (y <= 50 && oreRoll < 0.005) type = BLOCK_TYPES.IRON_ORE;
                        else if (y <= 55 && oreRoll < 0.003 && BLOCK_TYPES.COPPER_ORE) type = BLOCK_TYPES.COPPER_ORE;
                        else if (y >= 20 && oreRoll < 0.02) type = BLOCK_TYPES.COAL_ORE;
                        else if (oreRoll < 0.085 && y <= 6) type = BLOCK_TYPES.GRAVEL;
                        else if (oreRoll < 0.095 && y <= 8) type = BLOCK_TYPES.CLAY;
                        else if (y <= 8 && oreRoll < 0.11) type = [BLOCK_TYPES.TUFF, BLOCK_TYPES.CALCITE][Math.floor(hash3(x, y, z) * 1000) % 2];
                        else if (oreRoll < 0.125) type = [BLOCK_TYPES.ANDESITE, BLOCK_TYPES.DIORITE, BLOCK_TYPES.GRANITE][Math.floor(hash3(x, y, z) * 1000) % 3];
                    }
                }
                chunk.blocks.set(getPosKey(x, y, z), type);
            }
            
            
            if (h < WATER_LEVEL) {
                for (let y = h + 1; y <= WATER_LEVEL; y++) {
                    chunk.blocks.set(getPosKey(x, y, z),
                        biome === 'snow' && y === WATER_LEVEL ? BLOCK_TYPES.ICE : BLOCK_TYPES.WATER);
                }
            }
        }
    }

    
    
    {
        const ORE_VEIN = { [BLOCK_TYPES.COAL_ORE]: 8, [BLOCK_TYPES.IRON_ORE]: 6, [BLOCK_TYPES.COPPER_ORE]: 6, [BLOCK_TYPES.GOLD_ORE]: 5, [BLOCK_TYPES.DIAMOND_ORE]: 5, [BLOCK_TYPES.EMERALD_ORE]: 2, [BLOCK_TYPES.LAPIS_ORE]: 4, [BLOCK_TYPES.REDSTONE_ORE]: 5 };
        const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
        for (const [key, t] of [...chunk.blocks]) {
            const max = ORE_VEIN[t];
            if (!max) continue;
            const [ox, oy, oz] = key.split(',').map(Number);
            if (hash3(ox, oy, oz) > 0.35) continue;
            const target = 2 + Math.floor(hash3(ox + 7, oy, oz) * (max - 1));
            let cx2 = ox, cy2 = oy, cz2 = oz, grown = 0;
            while (grown < target) {
                const d = DIRS[Math.floor(hash3(cx2, cy2, cz2) * 1000) % 6];
                cx2 += d[0]; cy2 += d[1]; cz2 += d[2];
                const k2 = getPosKey(cx2, cy2, cz2);
                const cur = chunk.blocks.get(k2);
                if (cur === BLOCK_TYPES.STONE || cur === BLOCK_TYPES.DEEPSLATE) { chunk.blocks.set(k2, t); grown++; }
                else break;
            }
        }
    }

    
    
    
    
    
    const maxH = getTerrainHeight(originX + 8, originZ + 8);
    for (let dx = 0; dx < CHUNK_SIZE; dx++) {
        const x = originX + dx;
        for (let dz = 0; dz < CHUNK_SIZE; dz++) {
            const z = originZ + dz;
            const h = getTerrainHeight(x, z);
            for (let y = 1; y <= h - 4; y++) {
                if (caveValue(x, y, z) > 0.92) {
                    chunk.blocks.delete(getPosKey(x, y, z));
                    if (y <= 5 && hash3(x, y, z) < 0.06 &&
                        chunk.blocks.has(getPosKey(x, y - 1, z))) {
                        chunk.blocks.set(getPosKey(x, y, z), BLOCK_TYPES.LAVA);
                    }
                }
            }
        }
    }
    
    const wormSeed = mulberry32((cx * 374761393 + cz * 668265263) >>> 0);
    const wormCount = 1 + Math.floor(wormSeed() * 3);
    for (let w = 0; w < wormCount; w++) {
        let wx = originX + wormSeed() * CHUNK_SIZE;
        let wy = 6 + wormSeed() * Math.max(6, maxH - 12);
        let wz = originZ + wormSeed() * CHUNK_SIZE;
        let yaw = wormSeed() * Math.PI * 2, pitch = (wormSeed() - 0.5) * 0.6;
        const steps = 30 + Math.floor(wormSeed() * 40);
        const radius = 1.5 + wormSeed() * 1.5;
        for (let s = 0; s < steps; s++) {
            const r = Math.ceil(radius);
            for (let ox = -r; ox <= r; ox++) for (let oy = -r; oy <= r; oy++) for (let oz = -r; oz <= r; oz++) {
                if (ox * ox + oy * oy + oz * oz > radius * radius) continue;
                const bx = Math.round(wx + ox), by = Math.round(wy + oy), bz = Math.round(wz + oz);
                if (by <= 0 || by >= MAX_WORLD_HEIGHT) continue;
                if (bx < originX || bx >= originX + CHUNK_SIZE || bz < originZ || bz >= originZ + CHUNK_SIZE) continue;
                chunk.blocks.delete(getPosKey(bx, by, bz));
            }
            
            if (wormSeed() < 0.08) {
                const px = Math.round(wx), py = Math.round(wy + radius + 1), pz = Math.round(wz);
                if (px >= originX && px < originX + CHUNK_SIZE && pz >= originZ && pz < originZ + CHUNK_SIZE &&
                    chunk.blocks.has(getPosKey(px, py, pz)) && !chunk.blocks.has(getPosKey(px, py - 1, pz)) &&
                    BLOCK_TYPES.POINTED_DRIPSTONE)
                    chunk.blocks.set(getPosKey(px, py - 1, pz), BLOCK_TYPES.POINTED_DRIPSTONE);
            }
            yaw += (wormSeed() - 0.5) * 0.5;
            pitch = Math.max(-0.6, Math.min(0.6, pitch + (wormSeed() - 0.5) * 0.3));
            wx += Math.cos(yaw) * 1.2; wz += Math.sin(yaw) * 1.2; wy += Math.sin(pitch) * 1.2;
            if (wy < 3) { wy = 3; pitch = Math.abs(pitch); }
            if (wy > maxH + 4) break; 
        }
    }
    
    const regionX = Math.floor(cx / 2), regionZ = Math.floor(cz / 2);
    const ravSeed = mulberry32((regionX * 974634 + regionZ * 412345 + 7) >>> 0);
    if (ravSeed() < 0.3) {
        let rx = regionX * 32 + ravSeed() * 32, rz = regionZ * 32 + ravSeed() * 32;
        let ryaw = ravSeed() * Math.PI * 2;
        const rLen = 30 + Math.floor(ravSeed() * 30);
        for (let s = 0; s < rLen; s++) {
            const wdt = 2 + ravSeed() * 1.5;
            const ry = getTerrainHeight(Math.round(rx), Math.round(rz));
            for (let ox = -3; ox <= 3; ox++) for (let oz = -3; oz <= 3; oz++) {
                const dist = Math.hypot(ox, oz);
                if (dist > wdt) continue;
                const bx = Math.round(rx + ox), bz = Math.round(rz + oz);
                if (bx < originX || bx >= originX + CHUNK_SIZE || bz < originZ || bz >= originZ + CHUNK_SIZE) continue;
                const depth = Math.max(4, ry - 30 - Math.floor(wdt - dist));
                for (let by = depth; by <= ry; by++) chunk.blocks.delete(getPosKey(bx, by, bz));
            }
            rx += Math.cos(ryaw); rz += Math.sin(ryaw); ryaw += (ravSeed() - 0.5) * 0.2;
        }
    }

    
    for (let dx = 0; dx < CHUNK_SIZE; dx++) {
        const x = originX + dx;
        for (let dz = 0; dz < CHUNK_SIZE; dz++) {
            const z = originZ + dz;
            const h = getTerrainHeight(x, z);
            const biome = biomeAt(x, z);
            if (biome === 'desert' && h >= WATER_LEVEL && hash3(x, 0, z) < 0.012) {
                chunk.blocks.set(getPosKey(x, h + 1, z), BLOCK_TYPES.CACTUS);
                if (hash3(x, 1, z) < 0.5) chunk.blocks.set(getPosKey(x, h + 2, z), BLOCK_TYPES.CACTUS);
            } else if (biome !== 'desert' && biome !== 'snow' && h >= WATER_LEVEL && hash3(x, 0, z) < 0.006) {
                const key = getPosKey(x, h + 1, z);
                if (!chunk.blocks.has(key)) chunk.blocks.set(key, BLOCK_TYPES.PUMPKIN);
            }
        }
    }

    
    if (biomeAt(originX + 8, originZ + 8) === 'plains' && hash3(cx, 0, cz) < 0.06) {
        const hx = originX + 8, hz = originZ + 8, hy = getTerrainHeight(hx, hz);
        if (!villages.some(v => v.x === hx && v.z === hz)) villages.push({ x: hx, z: hz });
        for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
            chunk.blocks.set(getPosKey(hx + dx, hy + 1, hz + dz), BLOCK_TYPES.COBBLESTONE);
            if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
                chunk.blocks.set(getPosKey(hx + dx, hy + 2, hz + dz), BLOCK_TYPES.PLANKS);
                chunk.blocks.set(getPosKey(hx + dx, hy + 3, hz + dz), BLOCK_TYPES.PLANKS);
            }
        }
        chunk.blocks.set(getPosKey(hx, hy + 4, hz), BLOCK_TYPES.BRICK);
        chunk.blocks.set(getPosKey(hx - 1, hy + 2, hz), BLOCK_TYPES.BED);
        chunk.blocks.set(getPosKey(hx + 1, hy + 2, hz), BLOCK_TYPES.TORCH);
    }
    for (let tx = originX - 2; tx <= originX + CHUNK_SIZE + 1; tx++) {
        for (let tz = originZ - 2; tz <= originZ + CHUNK_SIZE + 1; tz++) {
            if (!hasTreeAt(tx, tz)) continue;
            forEachTreeBlock(tx, tz, (x, y, z, type) => {
                if (x < originX || x >= originX + CHUNK_SIZE || z < originZ || z >= originZ + CHUNK_SIZE) return;
                if (!isInsideWorld(x, y, z)) return;
                if (y <= getTerrainHeight(x, z)) return;
                const key = getPosKey(x, y, z);
                if (!chunk.blocks.has(key)) chunk.blocks.set(key, type);
            });
        }
    }

    for (const delta of worldDeltas.values()) {
        if (Math.floor(delta.x / CHUNK_SIZE) !== cx || Math.floor(delta.z / CHUNK_SIZE) !== cz) continue;
        const key = getPosKey(delta.x, delta.y, delta.z);
        if (delta.action === 'break') chunk.blocks.delete(key);
        else chunk.blocks.set(key, clampBlockType(delta.blockType));
    }

    for (const [key, type] of chunk.blocks) {
        worldBlocks.set(key, type);
    }

    rebuildChunkMesh(chunk);
}





function isOpaqueBlock(type) {
    if (!type) return false;
    const fam = blockFam(type);
    return fam !== 'liquid' && fam !== 'glass' && fam !== 'ice';
}
function isBlockExposed(x, y, z) {
    return !isOpaqueBlock(worldBlocks.get(getPosKey(x + 1, y, z))) ||
        !isOpaqueBlock(worldBlocks.get(getPosKey(x - 1, y, z))) ||
        !isOpaqueBlock(worldBlocks.get(getPosKey(x, y + 1, z))) ||
        !isOpaqueBlock(worldBlocks.get(getPosKey(x, y - 1, z))) ||
        !isOpaqueBlock(worldBlocks.get(getPosKey(x, y, z + 1))) ||
        !isOpaqueBlock(worldBlocks.get(getPosKey(x, y, z - 1)));
}
function rebuildChunkMesh(chunk) {
    for (const mesh of chunk.meshes) {
        chunk.group.remove(mesh);
        if (mesh.dispose) mesh.dispose();
    }
    chunk.meshes.length = 0;

    const groups = new Map();
    for (const key of chunk.blocks.keys()) {
        if (doorState.get(key)) continue; 
        const parts = key.split(',');
        const x = Number(parts[0]);
        const y = Number(parts[1]);
        const z = Number(parts[2]);
        const type = chunk.blocks.get(key);
        if (!isBlockExposed(x, y, z)) continue; 
        let list = groups.get(type);
        if (!list) {
            list = [];
            groups.set(type, list);
        }
        list.push({ x, y, z });
    }

    for (const [type, list] of groups) {
        const mesh = new THREE.InstancedMesh(
            boxGeometry,
            getBlockMaterial(type),
            list.length
        );
        const matrix = new THREE.Matrix4();
        for (let i = 0; i < list.length; i++) {
            matrix.makeTranslation(list[i].x, list[i].y, list[i].z);
            mesh.setMatrixAt(i, matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
        mesh.frustumCulled = false;
        mesh.userData = { type, chunk };
        chunk.group.add(mesh);
        chunk.meshes.push(mesh);
    }
    
    
    
    for (const key of chunk.blocks.keys()) {
        if (!doorState.get(key)) continue;
        const parts = key.split(',');
        const x = Number(parts[0]), y = Number(parts[1]), z = Number(parts[2]);
        const type = chunk.blocks.get(key);
        const geo = new THREE.BoxGeometry(0.12, 1, 0.98);
        const mesh = new THREE.Mesh(geo, getBlockMaterial(type));
        mesh.position.set(x + 0.44, y, z);
        mesh.frustumCulled = false;
        mesh.dispose = () => geo.dispose(); 
        chunk.group.add(mesh);
        chunk.meshes.push(mesh);
    }
}

function unloadChunk(chunk) {
    scene.remove(chunk.group);
    for (const mesh of chunk.meshes) {
        chunk.group.remove(mesh);
        if (mesh.dispose) mesh.dispose();
    }
    chunk.meshes.length = 0;
    chunk.group.clear();
    for (const key of chunk.blocks.keys()) worldBlocks.delete(key);
    chunk.blocks.clear();
    chunks.delete(chunk.key);
}




const chunkLoadQueue = [];
let worldLoadTotal = 0; 
let showWorldLoading = false; 
function queueChunkLoad(cx, cz) {
    const key = getChunkKey(cx, cz);
    if (chunks.has(key)) return;
    for (const q of chunkLoadQueue) if (q.cx === cx && q.cz === cz) return;
    chunkLoadQueue.push({ cx, cz });
}
function processChunkQueue(budget) {
    let n = 0;
    while (chunkLoadQueue.length && n < budget) {
        
        let best = 0, bestD = Infinity;
        for (let i = 0; i < chunkLoadQueue.length; i++) {
            const q = chunkLoadQueue[i];
            const dx = q.cx * CHUNK_SIZE + 8 - player.position.x;
            const dz = q.cz * CHUNK_SIZE + 8 - player.position.z;
            const d = dx * dx + dz * dz;
            if (d < bestD) { bestD = d; best = i; }
        }
        const q = chunkLoadQueue.splice(best, 1)[0];
        if (chunks.has(getChunkKey(q.cx, q.cz))) continue;
        
        const pcx = Math.floor(player.position.x / CHUNK_SIZE);
        const pcz = Math.floor(player.position.z / CHUNK_SIZE);
        if (Math.abs(q.cx - pcx) > RENDER_DISTANCE + 1 || Math.abs(q.cz - pcz) > RENDER_DISTANCE + 1) continue;
        loadChunk(q.cx, q.cz);
        n++;
    }
    return chunkLoadQueue.length;
}



const dirtyChunks = new Set();
function markChunkDirtyAt(x, z) {
    const cx = Math.floor(x / CHUNK_SIZE), cz = Math.floor(z / CHUNK_SIZE);
    const c = chunks.get(getChunkKey(cx, cz));
    if (c) dirtyChunks.add(c);
    
    
    const lx = ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    if (lx === 0) { const n = chunks.get(getChunkKey(cx - 1, cz)); if (n) dirtyChunks.add(n); }
    if (lx === CHUNK_SIZE - 1) { const n = chunks.get(getChunkKey(cx + 1, cz)); if (n) dirtyChunks.add(n); }
    if (lz === 0) { const n = chunks.get(getChunkKey(cx, cz - 1)); if (n) dirtyChunks.add(n); }
    if (lz === CHUNK_SIZE - 1) { const n = chunks.get(getChunkKey(cx, cz + 1)); if (n) dirtyChunks.add(n); }
}
function processDirtyChunks(budget) {
    let n = 0;
    for (const chunk of dirtyChunks) {
        if (n >= budget) break;
        dirtyChunks.delete(chunk);
        if (chunks.get(chunk.key) === chunk) rebuildChunkMesh(chunk);
        n++;
    }
}



const _cullFrustum = new THREE.Frustum();
const _cullProjView = new THREE.Matrix4();
function updateChunkVisibility() {
    camera.updateMatrixWorld();
    _cullProjView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _cullFrustum.setFromProjectionMatrix(_cullProjView);
    for (const chunk of chunks.values()) {
        if (chunk.box) chunk.group.visible = _cullFrustum.intersectsBox(chunk.box);
    }
}
function updateLoadingOverlay() {
    const ov = document.getElementById('loading-overlay');
    if (!ov) return;
    if (!showWorldLoading) { ov.classList.remove('show'); return; }
    const total = Math.max(1, worldLoadTotal);
    const done = total - chunkLoadQueue.length;
    const pct = Math.min(100, Math.round(done / total * 100));
    ov.classList.add('show');
    const fill = document.getElementById('loading-fill');
    if (fill) fill.style.width = pct + '%';
    const txt = document.getElementById('loading-text');
    if (txt) txt.innerText = `⛏️ Đang tạo thế giới... ${pct}%`;
}

function updateChunks(force = false) {
    const pcx = Math.floor(player.position.x / CHUNK_SIZE);
    const pcz = Math.floor(player.position.z / CHUNK_SIZE);
    if (!force && pcx === lastChunkCx && pcz === lastChunkCz) return;
    lastChunkCx = pcx;
    lastChunkCz = pcz;

    for (let dx = -RENDER_DISTANCE; dx <= RENDER_DISTANCE; dx++) {
        for (let dz = -RENDER_DISTANCE; dz <= RENDER_DISTANCE; dz++) {
            queueChunkLoad(pcx + dx, pcz + dz);
        }
    }

    const unloadDistance = RENDER_DISTANCE + 1;
    for (const chunk of Array.from(chunks.values())) {
        if (Math.abs(chunk.cx - pcx) > unloadDistance || Math.abs(chunk.cz - pcz) > unloadDistance) {
            unloadChunk(chunk);
        }
    }
}

function clearEntireMap() {
    for (const chunk of Array.from(chunks.values())) unloadChunk(chunk);
    chunks.clear();
    worldBlocks.clear();
}

function updateDimensionBadge() {
    const el = document.getElementById('dimension-badge');
    if (el) el.innerText = currentDimension === 'nether' ? '🔥 ĐỊA NGỤC' : currentDimension === 'end' ? '🐉 THE END' : '🌍 OVERWORLD';
}




const dimensionEntities = { overworld: null, nether: null, end: null };
function saveDimensionEntities(dim) {
    dimensionEntities[dim] = { animals: animals.slice(), primedTNT: primedTNT.slice(), fallingSand: fallingSand.slice() };
    for (const a of animals) animalGroup.remove(a.group);
    for (const t of primedTNT) scene.remove(t.mesh);
    for (const s of fallingSand) scene.remove(s.mesh);
    animals.length = 0; animalById.clear();
    primedTNT.length = 0; fallingSand.length = 0;
}
function restoreDimensionEntities(dim) {
    const saved = dimensionEntities[dim];
    if (!saved) return;
    for (const a of saved.animals) { animals.push(a); animalById.set(a.id, a); animalGroup.add(a.group); }
    for (const t of saved.primedTNT) { primedTNT.push(t); scene.add(t.mesh); }
    for (const s of saved.fallingSand) { fallingSand.push(s); scene.add(s.mesh); }
    dimensionEntities[dim] = null;
}
let dragonRespawnArmed = false; 

function checkEndCrystalRespawn() {
    if (currentDimension !== 'end' || !dragonDefeated || dragonRespawnArmed) return;
    let count = 0;
    for (const [key, t] of worldBlocks) {
        if (t !== BLOCK_TYPES.END_CRYSTAL) continue;
        const [x, y, z] = key.split(',').map(Number);
        if (Math.hypot(x, z) <= 12 && y >= 30 && y <= 38) count++;
    }
    if (count >= 4) {
        dragonRespawnArmed = true;
        dragonDefeated = false;
        endPortalOpen = false;
        showNotice('🔮 4 Tinh thể End đã kích hoạt — Rồng Ender hồi sinh!');
        spawnAnimal('dragon', 0, 40, 0);
    }
}

let crystalHealAcc = 0;
function updateEndCrystalHealing(delta) {
    if (currentDimension !== 'end') return;
    const dragon = animals.find(a => a.type === 'dragon');
    if (!dragon) return;
    crystalHealAcc += delta;
    if (crystalHealAcc < 1) return;
    crystalHealAcc = 0;
    let hasCrystal = false;
    for (const t of worldBlocks.values()) if (t === BLOCK_TYPES.END_CRYSTAL) { hasCrystal = true; break; }
    if (hasCrystal && dragon.health < dragon.maxHealth) {
        dragon.health = Math.min(dragon.maxHealth, dragon.health + 1);
        updateBossBar(dragon);
    }
}
function switchDimension(dim, destX, destZ) {
    if (dim === currentDimension) return;
    dimensionDeltas[currentDimension] = new Map(worldDeltas);
    const spawn = dimensionSpawns[dim];
    clearEntireMap(); saveDimensionEntities(currentDimension); clearParticles();
    worldDeltas.clear();
    const saved = dimensionDeltas[dim];
    if (saved) for (const [k, v] of saved) worldDeltas.set(k, v);
    currentDimension = dim;
    restoreDimensionEntities(dim);
    player.position.set(destX !== undefined ? destX : spawn.x, spawn.y, destZ !== undefined ? destZ : spawn.z);
    player.velocity.set(0, 0, 0);
    flushMoveNow(); 
    lastChunkCx = null; lastChunkCz = null;
    updateChunks(true);
    spawnInitialAnimals();
    updateDimensionBadge(); applyDayPhase();
    if (isWeatherlessDimension() && weather.raining) setWeather(false, true);
    updateWeatherHud();
    if (dim === 'nether') unlockAdvancement('nether');
    if (dim === 'end') unlockAdvancement('the_end');
    showNotice(dim === 'nether' ? '🔥 Bạn đã vào Địa Ngục!' : dim === 'end' ? '🐉 Bạn đã vào The End! Đánh bại Rồng Ender!' : '🌍 Bạn đã về Overworld!');
    
    
    if (dim === 'end' && !dragonDefeated && !animals.some(a => a.type === 'dragon')) spawnAnimal('dragon', 0, 40, 0);
}
function findPortalNear(x, z, dim, radius) {
    const saved = dimensionDeltas[dim] || new Map();
    for (const d of saved.values()) {
        if (d.blockType === BLOCK_TYPES.NETHER_PORTAL && Math.hypot(d.x - x, d.z - z) < radius) return { x: d.x, y: d.y, z: d.z };
    }
    for (const [key, t] of worldBlocks) {
        if (t === BLOCK_TYPES.NETHER_PORTAL) { const p = key.split(',').map(Number); if (Math.hypot(p[0] - x, p[2] - z) < radius) return { x: p[0], y: p[1], z: p[2] }; }
    }
    return null;
}


function placePlayerAtPortal(px, py, pz) {
    let floorY = py;
    for (let y = py - 3; y <= py + 3; y++) {
        if (worldBlocks.get(getPosKey(px, y, pz)) === BLOCK_TYPES.NETHER_PORTAL) { floorY = y; break; }
    }
    
    let sx = px, sz = pz;
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 0]]) {
        if (!worldBlocks.has(getPosKey(px + dx, floorY, pz + dz)) && !worldBlocks.has(getPosKey(px + dx, floorY + 1, pz + dz))) { sx = px + dx; sz = pz + dz; break; }
    }
    player.position.set(sx + 0.5, floorY + PLAYER_HEIGHT, sz + 0.5);
    player.velocity.set(0, 0, 0);
    camera.position.copy(player.position);
    flushMoveNow(); 
}
function buildNetherPortalAt(x, y, z) {
    const gy = getTerrainHeight(x, z) + 1;
    for (let dx = -1; dx <= 2; dx++) for (let dy = -1; dy <= 3; dy++) {
        const bx = x + dx, by = gy + dy, bz = z;
        const isFrame = dx === -1 || dx === 2 || dy === -1 || dy === 3;
        addBlock(bx, by, bz, isFrame ? BLOCK_TYPES.OBSIDIAN : BLOCK_TYPES.NETHER_PORTAL, false, false);
    }
    return { x, y: gy + 1, z };
}
function tryIgniteNetherPortal(x, y, z) {
    if (playMode === 'multiplayer' && !isAdmin) {
        showNotice('🔥 Chỉ admin mới được mở cổng Địa Ngục (chống grief).');
        return false;
    }
    
    
    
    
    
    
    for (const axis of ['x', 'z']) {
        for (let w = 2; w <= 4; w++) for (let hgt = 3; hgt <= 5; hgt++) {
            for (let oa = -w - 1; oa <= 0; oa++) for (let oy = -hgt - 1; oy <= 0; oy++) {
                let ok = true;
                for (let da = 0; da < w + 2 && ok; da++) for (let dy = 0; dy < hgt + 2 && ok; dy++) {
                    const frame = da === 0 || da === w + 1 || dy === 0 || dy === hgt + 1;
                    if (!frame) continue;
                    const bx = axis === 'x' ? x + oa + da : x;
                    const by = y + oy + dy;
                    const bz = axis === 'x' ? z : z + oa + da;
                    if (worldBlocks.get(getPosKey(bx, by, bz)) !== BLOCK_TYPES.OBSIDIAN) ok = false;
                }
                if (!ok) continue;
                for (let da = 1; da <= w; da++) for (let dy = 1; dy <= hgt; dy++) {
                    const bx = axis === 'x' ? x + oa + da : x;
                    const by = y + oy + dy;
                    const bz = axis === 'x' ? z : z + oa + da;
                    
                    
                    if (worldBlocks.has(getPosKey(bx, by, bz))) removeBlockAt(bx, by, bz, false, false);
                    addBlock(bx, by, bz, BLOCK_TYPES.NETHER_PORTAL, false, false, true);
                }
                showNotice('🔥 Cổng Địa Ngục đã mở! Đứng trong cổng 3 giây để dịch chuyển.');
                playSound('ignite'); return true;
            }
        }
    }
    return false;
}
function checkEndPortalComplete() {
    
    
    const frames = new Set();
    for (const [key, t] of worldBlocks) if (t === BLOCK_TYPES.END_PORTAL_FRAME) frames.add(key);
    if (frames.size < 12) return false;
    const ringPos = [];
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== 2) continue;
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue; 
        ringPos.push([dx, dz]);
    }
    for (const key of frames) {
        const [fx, fy, fz] = key.split(',').map(Number);
        for (let cx = fx - 2; cx <= fx + 2; cx++) for (let cz = fz - 2; cz <= fz + 2; cz++) {
            let ok = true, eyed = 0;
            for (const [dx, dz] of ringPos) {
                const k = getPosKey(cx + dx, fy, cz + dz);
                if (!frames.has(k)) { ok = false; break; }
                if (endFrameEyes.get(k)) eyed++;
            }
            if (ok && eyed >= 12) {
                for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
                    const k2 = getPosKey(cx + dx, fy, cz + dz);
                    if (worldBlocks.has(k2)) removeBlockAt(cx + dx, fy, cz + dz, false, false);
                    addBlock(cx + dx, fy, cz + dz, BLOCK_TYPES.END_PORTAL, false, false, true);
                }
                showNotice('🌀 Cổng End đã mở! Đứng trong cổng để tới The End.');
                return true;
            }
        }
    }
    return false;
}
const endFrameEyes = new Map();
function findOpenSpawn() {
    
    for (let r = 0; r <= 48; r += 2) {
        for (let dx = -r; dx <= r; dx += 2) for (let dz = -r; dz <= r; dz += 2) {
            if (r > 0 && Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
            const h = getTerrainHeight(dx, dz);
            if (h < WATER_LEVEL + 1) continue;
            const b = biomeAt(dx, dz);
            if (b === 'desert' || b === 'snow' || b === 'ocean' || b === 'mountains' || b === 'jungle') continue;
            let clear = true;
            for (let ox = -6; ox <= 6 && clear; ox++) for (let oz = -6; oz <= 6; oz++) {
                if (hasTreeAt(dx + ox, dz + oz)) { clear = false; break; }
            }
            if (!clear) continue;
            spawnPoint = { x: dx, z: dz };
            return { x: dx, y: h + 2.2, z: dz };
        }
    }
    spawnPoint = { x: 0, z: 0 };
    return { x: 0, y: getTerrainHeight(0, 0) + 2.2, z: 0 };
}
function generateWorld() {
    const sp = findOpenSpawn();
    SPAWN_POSITION.set(sp.x, sp.y, sp.z);
    
    
    
    
    
    pendingSafeLand = { x: sp.x, y: sp.y, z: sp.z };
    if (!window.__mcSpawnedOnce) {
        player.position.copy(SPAWN_POSITION);
        camera.position.copy(player.position);
        window.__mcSpawnedOnce = true;
    }
    clearEntireMap();
    lastChunkCx = null;
    lastChunkCz = null;
    updateChunks(true);
    
    
    worldLoadTotal = chunkLoadQueue.length;
    showWorldLoading = true;
    updateLoadingOverlay();
    clearAnimals();
    spawnInitialAnimals();
}

function sendNetwork(payload) {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(payload));
    }
}





function flushMoveNow() {
    if (!socket || socket.readyState !== WebSocket.OPEN || isDead) return;
    lastNetSync = performance.now();
    socket.send(JSON.stringify({ type: 'move', x: player.position.x, y: player.position.y, z: player.position.z, yaw: euler.y, pitch: euler.x, dimension: currentDimension }));
}

function rememberDelta(delta) {
    const x = Math.round(Number(delta.x));
    const y = Math.round(Number(delta.y));
    const z = Math.round(Number(delta.z));
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
    if (!isInsideWorld(x, y, z)) return null;

    const action = delta.action === 'break' ? 'break' : (delta.action === 'place' ? 'place' : null);
    if (!action) return null;

    const normalized = {
        action,
        x,
        y,
        z,
        blockType: action === 'place' ? clampBlockType(delta.blockType) : 0,
        dimension: delta.dimension || currentDimension
    };
    worldDeltas.set(getPosKey(x, y, z), normalized);
    return normalized;
}

function applyDeltaToLoaded(delta, playFx = false) {
    const chunk = chunks.get(getChunkKeyForBlock(delta.x, delta.z));
    if (!chunk) return;

    const key = getPosKey(delta.x, delta.y, delta.z);
    if (delta.action === 'break') {
        if (chunk.blocks.delete(key)) {
            worldBlocks.delete(key);
            markChunkDirtyAt(delta.x, delta.z);
            if (playFx) playSound('break');
        }
    } else {
        const type = clampBlockType(delta.blockType);
        chunk.blocks.set(key, type);
        worldBlocks.set(key, type);
        markChunkDirtyAt(delta.x, delta.z);
        if (playFx) playSound('place');
    }
    handleBlockChange(delta.x, delta.y, delta.z);
}

function handleRemoteBlockUpdate(data) {
    if (data.dimension && data.dimension !== currentDimension) {
        const d = { action: data.action, x: data.x, y: data.y, z: data.z, blockType: data.blockType || 0, dimension: data.dimension };
        const map = dimensionDeltas[data.dimension] || new Map();
        map.set(getPosKey(d.x, d.y, d.z), d); dimensionDeltas[data.dimension] = map;
        return;
    }
    const delta = rememberDelta(data);
    if (delta) applyDeltaToLoaded(delta, true);
}



const blockSendQueue = [];
let blockSendTimer = null;
let lastPlaceSentAt = 0, lastBreakSentAt = 0;
function queueBlockUpdate(payload) {
    if (playMode !== 'multiplayer') return; 
    if (blockSendQueue.length > 40) blockSendQueue.shift(); 
    blockSendQueue.push(payload);
    if (!blockSendTimer) blockSendTimer = setInterval(pumpBlockQueue, 100);
}
function pumpBlockQueue() {
    if (!blockSendQueue.length) { clearInterval(blockSendTimer); blockSendTimer = null; return; }
    if (!socket || socket.readyState !== WebSocket.OPEN) { blockSendQueue.length = 0; clearInterval(blockSendTimer); blockSendTimer = null; return; }
    const now = performance.now();
    const next = blockSendQueue[0];
    const gap = next.action === 'break' ? 310 : 160;
    const last = next.action === 'break' ? lastBreakSentAt : lastPlaceSentAt;
    if (now - last < gap) return; 
    blockSendQueue.shift();
    if (next.action === 'break') lastBreakSentAt = now; else lastPlaceSentAt = now;
    sendNetwork(next);
}
function revertRejectedBlock(data) {
    
    
    const dim = data.dimension || 'overworld';
    const key = getPosKey(data.x, data.y, data.z);
    if (dim === currentDimension) worldDeltas.delete(key);
    else { const m = dimensionDeltas[dim]; if (m) m.delete(key); }
    if (dim === currentDimension) {
        const chunk = chunks.get(getChunkKeyForBlock(data.x, data.z));
        if (chunk) { unloadChunk(chunk); loadChunk(Math.floor(data.x / CHUNK_SIZE), Math.floor(data.z / CHUNK_SIZE)); }
    }
    showNoticeThrottled(`⛔ Server từ chối thay đổi block (${data.reason || 'ngoài tầm/khu vực bảo vệ'}) — đã hoàn tác.`, 'block-reject', 3000);
}

function addBlock(x, y, z, type, playFx = false, isNetworkSync = false, force = false) {
    x = Math.round(x);
    y = Math.round(y);
    z = Math.round(z);
    if (!isInsideWorld(x, y, z)) return false;

    const key = getPosKey(x, y, z);
    
    
    
    
    const existing = worldBlocks.get(key);
    if (existing && existing !== BLOCK_TYPES.WATER && existing !== BLOCK_TYPES.LAVA && !isReplaceableBlock(existing)) return false;

    const chunk = chunks.get(getChunkKeyForBlock(x, z));
    if (!chunk) return false;

    const blockType = clampBlockType(type);
    if (!force && playMode === 'multiplayer' && !isAdmin && isInSpawnProtection(x, z, y, currentDimension)) {
        spawnProtectedNotice();
        return false;
    }
    if (gameMode === 'survival') {
        if (getBlockCount(blockType) <= 0) {
            showNotice(`Hết ${BLOCK_DEFS[blockType].name} rồi! Hãy đào thêm (đang ở chế độ Sinh tồn, phím G để đổi).`);
            return false;
        }
        craftingMaterials.set(blockType, getBlockCount(blockType) - 1);
        updateHotbarUI();
    }
    chunk.blocks.set(key, blockType);
    worldBlocks.set(key, blockType);
    markChunkDirtyAt(x, z);
    if (blockType === BLOCK_TYPES.SPONGE) {
        let removed = 0;
        for (let dx = -3; dx <= 3 && removed < 65; dx++) for (let dy = -3; dy <= 3 && removed < 65; dy++) for (let dz = -3; dz <= 3 && removed < 65; dz++) {
            if (worldBlocks.get(getPosKey(x + dx, y + dy, z + dz)) === BLOCK_TYPES.WATER) { setBlockInternal(x + dx, y + dy, z + dz, 0); removed++; }
        }
        if (removed) {
            
            if (BLOCK_TYPES.WET_SPONGE) {
                chunk.blocks.set(key, BLOCK_TYPES.WET_SPONGE);
                worldBlocks.set(key, BLOCK_TYPES.WET_SPONGE);
                markChunkDirtyAt(x, z);
            }
            showNotice(`🧽 Bọt biển đã hút ${removed} khối nước và trở thành bọt biển ướt!`);
        }
    }

    if (playFx) playSound('place');
    if (!isNetworkSync) {
        rememberDelta({ action: 'place', x, y, z, blockType });
        queueBlockUpdate({ type: 'block_update', action: 'place', x, y, z, blockType, dimension: currentDimension });
    }
    handleBlockChange(x, y, z);
    if (blockType === BLOCK_TYPES.END_CRYSTAL && currentDimension === 'end') checkEndCrystalRespawn();
    return true;
}

function removeBlockAt(x, y, z, playFx = false, isNetworkSync = false) {
    x = Math.round(x);
    y = Math.round(y);
    z = Math.round(z);
    const key = getPosKey(x, y, z);
    if (!worldBlocks.has(key)) return false;
    const removedType = worldBlocks.get(key);

    const chunk = chunks.get(getChunkKeyForBlock(x, z));
    if (chunk) {
        chunk.blocks.delete(key);
        markChunkDirtyAt(x, z);
    }
    worldBlocks.delete(key);

    if (playFx) playSound('break');
    if (!isNetworkSync) {
        rememberDelta({ action: 'break', x, y, z });
        queueBlockUpdate({ type: 'block_update', action: 'break', x, y, z, blockType: removedType, dimension: currentDimension });
    }
    handleBlockChange(x, y, z);
    return true;
}

const raycaster = new THREE.Raycaster();
const centerScreen = new THREE.Vector2(0, 0);


const fallingSand = [];

function checkSandAt(x, y, z) {
    const t = worldBlocks.get(getPosKey(x, y, z));
    if (!isFallingBlock(t)) return;
    
    const below = worldBlocks.get(getPosKey(x, y - 1, z));
    if (y <= 0 || (below && below !== BLOCK_TYPES.WATER)) return;
    startFallingSand(x, y, z);
}

function handleBlockChange(x, y, z) {
    checkSandAt(x, y, z);
    checkSandAt(x, y + 1, z);
}

function startFallingSand(x, y, z) {
    const key = getPosKey(x, y, z);
    const type = worldBlocks.get(key);
    if (!isFallingBlock(type)) return;
    
    
    let landY = y;
    let throughWater = false;
    while (landY > 0) {
        const below = worldBlocks.get(getPosKey(x, landY - 1, z));
        if (below === BLOCK_TYPES.WATER) { throughWater = true; landY--; continue; }
        if (!below) { landY--; continue; }
        break;
    }
    if (!removeBlockAt(x, y, z, false, false)) return;
    const mesh = new THREE.Mesh(boxGeometry, getBlockMaterial(type));
    mesh.position.set(x, y, z);
    scene.add(mesh);
    fallingSand.push({ mesh, x, z, landY, vy: 0, type, throughWater });
}


function powderToConcrete(type) {
    if (type < 101 || type > 1000 || !GENERATED_BLOCK_DATA[type - 101]) return null;
    const key = GENERATED_BLOCK_DATA[type - 101][0];
    if (!key || !key.startsWith('concrete_powder_')) return null;
    return BLOCK_TYPES[key.replace('concrete_powder_', 'concrete_').toUpperCase()] || null;
}

function updateFallingSand(delta) {
    for (let i = fallingSand.length - 1; i >= 0; i--) {
        const sand = fallingSand[i];
        sand.vy = Math.min(28, sand.vy + 24 * delta);
        sand.mesh.position.y -= sand.vy * delta;

        if (sand.mesh.position.y <= sand.landY) {
            spawnParticles(sand.x, sand.landY, sand.z, 12, '#e0c279', 2.2, 0.55);
            playSound('sand');
            scene.remove(sand.mesh);
            fallingSand.splice(i, 1);
            
            let placeType = sand.type;
            if (sand.throughWater) {
                const concrete = powderToConcrete(sand.type);
                if (concrete) placeType = concrete;
            }
            
            const existing = worldBlocks.get(getPosKey(sand.x, sand.landY, sand.z));
            if (!existing || existing === BLOCK_TYPES.WATER) {
                const chunk = chunks.get(getChunkKeyForBlock(sand.x, sand.z));
                if (chunk) { chunk.blocks.set(getPosKey(sand.x, sand.landY, sand.z), placeType || BLOCK_TYPES.SAND); worldBlocks.set(getPosKey(sand.x, sand.landY, sand.z), placeType || BLOCK_TYPES.SAND); markChunkDirtyAt(sand.x, sand.z); }
            }
        }
    }
}

function clearFallingSand() {
    for (const sand of fallingSand) scene.remove(sand.mesh);
    fallingSand.length = 0;
}


const primedTNT = [];

function primeTNTVisual(x, y, z, fuseMs = TNT_FUSE_MS) {
    const material = materials[BLOCK_TYPES.TNT].clone();
    material.emissive = new THREE.Color(0x330000);
    const mesh = new THREE.Mesh(boxGeometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(1.02);
    scene.add(mesh);
    primedTNT.push({
        mesh,
        x,
        y,
        z,
        explodeAt: performance.now() + fuseMs,
        phase: Math.random() * Math.PI * 2,
        
        vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 2, vz: (Math.random() - 0.5) * 2,
        lastT: performance.now()
    });
}

function igniteTNT(x, y, z) {
    if (worldBlocks.get(getPosKey(x, y, z)) !== BLOCK_TYPES.TNT) return false;
    if (playMode === 'multiplayer' && !isAdmin) {
        showNotice('🧨 Chỉ admin mới được châm TNT (chống grief).');
        return false;
    }
    if (!removeBlockAt(x, y, z, false, false)) return false;
    primeTNTVisual(x, y, z);
    playSound('ignite');
    showNotice('TNT đã được kích hoạt! Chạy đi!');
    return true;
}

function updatePrimedTNT(time) {
    for (let i = primedTNT.length - 1; i >= 0; i--) {
        const tnt = primedTNT[i];
        const remaining = tnt.explodeAt - time;

        
        
        const dt = Math.min(0.05, Math.max(0, (time - (tnt.lastT || time)) / 1000));
        tnt.lastT = time;
        if (dt > 0) {
            tnt.vy = (tnt.vy || 0) - 28 * dt;
            if (tnt.vy < -30) tnt.vy = -30;
            tnt.mesh.position.x += (tnt.vx || 0) * dt;
            tnt.mesh.position.y += tnt.vy * dt;
            tnt.mesh.position.z += (tnt.vz || 0) * dt;
            const below = blockAt(tnt.mesh.position.x, tnt.mesh.position.y - 0.55, tnt.mesh.position.z);
            if (isSolidBlock(below)) {
                tnt.mesh.position.y = Math.floor(tnt.mesh.position.y) + 1.02;
                if (Math.abs(tnt.vy) > 4) tnt.vy = -tnt.vy * 0.35; 
                else tnt.vy = 0;
                tnt.vx = (tnt.vx || 0) * 0.6; tnt.vz = (tnt.vz || 0) * 0.6;
            }
            tnt.x = Math.floor(tnt.mesh.position.x);
            tnt.y = Math.floor(tnt.mesh.position.y);
            tnt.z = Math.floor(tnt.mesh.position.z);
        }

        if (remaining <= 0) {
            scene.remove(tnt.mesh);
            tnt.mesh.material.dispose();
            primedTNT.splice(i, 1);
            explodeTNT(tnt.x, tnt.y, tnt.z);
            continue;
        }

        const pulse = 0.5 + 0.5 * Math.sin(time * 0.018 + tnt.phase);
        tnt.mesh.material.emissive.setRGB(pulse * 0.9, pulse * 0.12, 0);
        const scale = remaining < 600 ? 1.02 + Math.sin(time * 0.05) * 0.05 : 1.02;
        tnt.mesh.scale.setScalar(scale);
    }
}





function getBlastResistance(type) {
    if (UNBREAKABLE_TYPES.has(type)) return Infinity;
    if (type === BLOCK_TYPES.OBSIDIAN || type === BLOCK_TYPES.NETHERITE_BLOCK) return 1200;
    const fam = blockFam(type);
    if (fam === 'enchant' || fam === 'anvil') return 1200;
    if (fam === 'chest') { const nm = (BLOCK_DEFS[type] && BLOCK_DEFS[type].name) || ''; return nm.indexOf('Ender') >= 0 ? 600 : 2.5; } 
    if (fam === 'stone' || fam === 'brick') return 6;
    if (fam === 'ore' || fam === 'metal') return 3;
    if (fam === 'wood' || fam === 'planks') return 3;
    if (fam === 'glass') return 0.3;
    if (fam === 'leaves' || fam === 'plant' || fam === 'crop') return 0.2;
    if (fam === 'sand' || fam === 'dirt' || fam === 'powder') return 0.5;
    return 1;
}
function explodeTNT(x, y, z) {
    const removed = [];
    const chainTNT = [];
    const radius = TNT_RADIUS;
    const range = Math.ceil(radius);

    for (let dx = -range; dx <= range; dx++) {
        for (let dy = -range; dy <= range; dy++) {
            for (let dz = -range; dz <= range; dz++) {
                const bx = x + dx;
                const by = y + dy;
                const bz = z + dz;
                if (dx * dx + dy * dy + dz * dz > radius * radius) continue;
                if (!isInsideWorld(bx, by, bz)) continue;

                const type = worldBlocks.get(getPosKey(bx, by, bz));
                if (!type) continue;
                if (type === BLOCK_TYPES.TNT) chainTNT.push({ x: bx, y: by, z: bz });
                
                
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                const threshold = 12 * (1 - dist / (radius + 2)); 
                if (getBlastResistance(type) >= threshold) continue;

                if (removeBlockAt(bx, by, bz, false, true)) {
                    rememberDelta({ action: 'break', x: bx, y: by, z: bz });
                    removed.push([bx, by, bz, type]); 
                }
            }
        }
    }

    spawnParticles(x, y, z, 26, '#ff8c00', 4.5, 0.8);
    spawnParticles(x, y, z, 18, '#555555', 3, 1.0);
    playSound('explosion');
    triggerExplosionFlash();

    if (socket && socket.readyState === WebSocket.OPEN) {
        
        
        sendNetwork({ type: 'tnt_explode', x, y, z, dimension: currentDimension, blocks: removed });
    } else {
        applyLocalExplosionDamage(x, y, z);
    }

    for (const tnt of chainTNT) {
        primeTNTVisual(tnt.x, tnt.y, tnt.z, 400 + Math.random() * 700);
    }
}

function handleRemoteExplosion(data) {
    if (!Number.isFinite(data.x) || !Number.isFinite(data.y) || !Number.isFinite(data.z)) return;
    
    if (data.dimension && data.dimension !== currentDimension) return;

    if (Array.isArray(data.blocks)) {
        for (const block of data.blocks.slice(0, 512)) {
            if (!Array.isArray(block) || block.length < 3) continue;
            const bx = Math.round(Number(block[0]));
            const by = Math.round(Number(block[1]));
            const bz = Math.round(Number(block[2]));
            if (!isInsideWorld(bx, by, bz)) continue;
            if (removeBlockAt(bx, by, bz, false, true)) {
                rememberDelta({ action: 'break', x: bx, y: by, z: bz });
            }
        }
    }

    spawnParticles(data.x, data.y, data.z, 26, '#ff8c00', 4.5, 0.8);
    spawnParticles(data.x, data.y, data.z, 18, '#555555', 3, 1.0);
    playSound('explosion');
    triggerExplosionFlash();
}



function damageLocalPlayer(amount, reason, force = false) {
    
    if (!force && gameMode === 'creative') return;
    if (isDead || myHealth <= 0) return;
    
    
    
    if (!force && offhandItem === 'shield' && amount > 0) {
        const unblockable = ['Lửa', 'Dung nham', 'Ngã từ trên cao', 'Chết đuối', 'Cơn đói', 'Xương rồng', 'Magma', 'Hư không', 'Ngạt thở', 'Biên giới thế giới', 'Hơi thở rồng'];
        if (unblockable.includes(reason)) {
            showNotice('🛡️ Khiên không chặn được ' + reason + '!');
        } else {
            amount = 0;
            showNotice('🛡️ Khiên đã chặn đòn tấn công!');
            playSound('hit');
        }
    }
    
    if (!force && beaconBuff && beaconBuff.effect === 'resistance' && performance.now() < beaconBuff.until && amount > 0) {
        amount = Math.max(0, Math.round(amount * 0.8));
    }
    
    if (!force && amount > 0) amount = Math.max(0, Math.round(amount * (1 - getArmorReductionFor(amount))));
    
    if (!force && amount > 0 && myHealth - amount <= 0 && offhandItem === 'totem') {
        offhandItem = null;
        updateOffhandUI();
        myHealth = MAX_HEALTH;
        renderHearts();
        triggerDamageFlash();
        showNotice('✨ Totem bất tử đã cứu bạn! (Totem đã vỡ)');
        playSound('levelup');
        return;
    }
    
    if (!force) amount = Math.max(0, Math.round(amount * difficultyDamageScale));
    if (!force && amount > 0) damageArmor(); 
    myHealth = Math.max(0, myHealth - amount);
    renderHearts();
    triggerDamageFlash();
    triggerDamageIndicator(amount);
    if (myHealth <= 0) {
        showDeathScreen(reason);
    } else {
        showNotice(`${reason} gây ${amount} sát thương! Còn ${myHealth} máu.`);
    }
}


let lastDeathReason = '';
function showDeathScreen(reason) {
    if (isDead) return;
    isDead = true;
    isFlying = false;
    lastDeathReason = reason;
    if (flyBadge) flyBadge.style.display = 'none';
    if (inventoryOpen) closeInventory();
    if (craftingOpen) closeCrafting();
    if (deathScreenEl) deathScreenEl.style.display = 'flex';
    const deathMsgEl = document.getElementById('death-msg');
    if (deathMsgEl) deathMsgEl.innerText = `Bạn đã bị ${reason} hạ gục!`;
    const scoreEl = document.getElementById('death-score');
    if (scoreEl) scoreEl.innerText = `Điểm: Cấp ${xpLevel} · Ngày ${dayCount} · Chế độ ${gameMode === 'creative' ? 'Sáng tạo' : 'Sinh tồn'} · Chiều: ${currentDimension === 'nether' ? 'Địa Ngục' : currentDimension === 'end' ? 'The End' : 'Overworld'}`;
    showNotice(`Bạn đã bị ${reason} hạ gục!`);
    dropInventoryOnDeath();
    saveSessionState();
}
function doRespawn() {
    if (!isDead) return;
    isDead = false;
    myHealth = MAX_HEALTH;
    hunger = MAX_HUNGER; 
    if (deathScreenEl) deathScreenEl.style.display = 'none';
    respawnLocalPlayer();
    camera.position.copy(player.position);
    renderHearts();
    renderHunger();
    if (!isTouchMode && !isLocked) blocker.style.display = 'flex';
    saveSessionState();
}
function doDeathToTitle() {
    if (deathScreenEl) deathScreenEl.style.display = 'none';
    isDead = false;
    myHealth = MAX_HEALTH;
    hunger = MAX_HUNGER;
    saveSessionState();
    returnToTitle();
}

function applyLocalExplosionDamage(x, y, z) {
    const dx = player.position.x - x;
    const dy = player.position.y - y;
    const dz = player.position.z - z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dist > TNT_DAMAGE_RADIUS) return;

    let damage = Math.max(2, Math.round(12 - dist * 1.5));
    damage = Math.round(damage * (1 - getArmorReductionFor(damage))); 
    
    if (player.velocity && dist > 0.01) {
        const k = Math.max(0, 1 - dist / (TNT_DAMAGE_RADIUS + 2)) * 10;
        player.velocity.x += (dx / dist) * k;
        player.velocity.z += (dz / dist) * k;
        player.velocity.y += Math.min(6, k * 0.55 + 2);
    }
    myHealth = Math.max(0, myHealth - damage);
    renderHearts();
    triggerDamageFlash();

    if (myHealth <= 0 && !isDead) {
        showDeathScreen('TNT');
    } else {
        showNotice(`TNT nổ! Bạn mất ${damage} máu.`);
    }
}

function clearPrimedTNT() {
    for (const tnt of primedTNT) {
        scene.remove(tnt.mesh);
        tnt.mesh.material.dispose();
    }
    primedTNT.length = 0;
}


function raycastBlocks(ray, maxDistance, includeLiquids = false) {
    const direction = ray.direction;
    
    
    
    const originX = ray.origin.x;
    const originY = ray.origin.y;
    const originZ = ray.origin.z;

    let x = Math.floor(originX);
    let y = Math.floor(originY);
    let z = Math.floor(originZ);

    const stepX = direction.x > 0 ? 1 : (direction.x < 0 ? -1 : 0);
    const stepY = direction.y > 0 ? 1 : (direction.y < 0 ? -1 : 0);
    const stepZ = direction.z > 0 ? 1 : (direction.z < 0 ? -1 : 0);

    const tDeltaX = stepX !== 0 ? Math.abs(1 / direction.x) : Infinity;
    const tDeltaY = stepY !== 0 ? Math.abs(1 / direction.y) : Infinity;
    const tDeltaZ = stepZ !== 0 ? Math.abs(1 / direction.z) : Infinity;

    let tMaxX = stepX !== 0
        ? (stepX > 0 ? (x + 1 - originX) : (originX - x)) / Math.abs(direction.x)
        : Infinity;
    let tMaxY = stepY !== 0
        ? (stepY > 0 ? (y + 1 - originY) : (originY - y)) / Math.abs(direction.y)
        : Infinity;
    let tMaxZ = stepZ !== 0
        ? (stepZ > 0 ? (z + 1 - originZ) : (originZ - z)) / Math.abs(direction.z)
        : Infinity;

    let faceAxis = null;
    let traveled = 0;

    while (traveled <= maxDistance) {
        if (tMaxX < tMaxY && tMaxX < tMaxZ) {
            x += stepX;
            traveled = tMaxX;
            tMaxX += tDeltaX;
            faceAxis = 'x';
        } else if (tMaxY < tMaxZ) {
            y += stepY;
            traveled = tMaxY;
            tMaxY += tDeltaY;
            faceAxis = 'y';
        } else {
            z += stepZ;
            traveled = tMaxZ;
            tMaxZ += tDeltaZ;
            faceAxis = 'z';
        }

        if (traveled > maxDistance) break;
        if (!isInsideWorld(x, y, z)) continue;
        const hitType = worldBlocks.get(getPosKey(x, y, z));
        if (!hitType) continue;
        
        
        if (isLiquidBlock(hitType) && !includeLiquids) continue;

        const normal = new THREE.Vector3();
        if (faceAxis === 'x') normal.set(-stepX, 0, 0);
        else if (faceAxis === 'y') normal.set(0, -stepY, 0);
        else normal.set(0, 0, -stepZ);

        return { x, y, z, normal, distance: traveled };
    }

    return null;
}


const remotePlayers = new Map();
const playerHitboxes = [];
const knownPlayers = new Map();

function removeHitbox(hitbox) {
    const index = playerHitboxes.indexOf(hitbox);
    if (index !== -1) playerHitboxes.splice(index, 1);
}

function createPlayerMesh(id, colorHex = '#3498db', name = 'Player') {
    const group = new THREE.Group();

    const headMat = new THREE.MeshLambertMaterial({ color: 0xffcc80 });
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), headMat);
    head.position.y = 1.45;
    group.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
    const eye1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), eyeMat);
    eye1.position.set(-0.12, 1.48, 0.26);
    const eye2 = eye1.clone();
    eye2.position.x = 0.12;
    group.add(eye1, eye2);

    const bodyMat = new THREE.MeshLambertMaterial({ color: colorHex });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.75, 0.3), bodyMat);
    body.position.y = 0.85;
    group.add(body);

    const armMat = new THREE.MeshLambertMaterial({ color: colorHex });
    const armLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.75, 0.2), armMat);
    armLeft.position.set(-0.42, 0.85, 0);
    const armRight = armLeft.clone();
    armRight.position.x = 0.42;
    group.add(armLeft, armRight);

    const legMat = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const legLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.24), legMat);
    legLeft.position.set(-0.16, 0.15, 0);
    const legRight = legLeft.clone();
    legRight.position.x = 0.16;
    group.add(legLeft, legRight);

    const nameCanvas = document.createElement('canvas');
    nameCanvas.width = 256;
    nameCanvas.height = 64;
    const ctx = nameCanvas.getContext('2d');
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(10, 10, 236, 44, 8);
        ctx.fill();
    } else {
        ctx.fillRect(10, 10, 236, 44);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 128, 32);

    const nameTex = new THREE.CanvasTexture(nameCanvas);
    const nameMat = new THREE.SpriteMaterial({ map: nameTex });
    const nameSprite = new THREE.Sprite(nameMat);
    nameSprite.position.y = 2.05;
    nameSprite.scale.set(1.4, 0.35, 1);
    group.add(nameSprite);

    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.8, 0.85), hitboxMat);
    hitbox.position.y = 0.9;
    hitbox.userData = { playerId: id, isPlayerHitbox: true };
    group.add(hitbox);
    playerHitboxes.push(hitbox);

    group.userData = {
        id,
        name,
        hitbox,
        armLeft,
        armRight,
        legLeft,
        legRight,
        head,
        body,
        materialsToFlash: [headMat, bodyMat, armMat, legMat],
        originalColors: [headMat.color.clone(), bodyMat.color.clone(), armMat.color.clone(), legMat.color.clone()],
        targetPos: new THREE.Vector3(),
        targetYaw: 0
    };

    return group;
}

function flashPlayerRed(avatar) {
    if (!avatar || !avatar.userData.materialsToFlash) return;
    avatar.userData.materialsToFlash.forEach(m => {
        m.color.setHex(0xff0000);
    });
    setTimeout(() => {
        avatar.userData.materialsToFlash.forEach((m, idx) => {
            m.color.copy(avatar.userData.originalColors[idx]);
        });
    }, 180);
}

function disposeAvatar(avatar) {
    avatar.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
            const meshMaterials = Array.isArray(obj.material) ? obj.material : [obj.material];
            meshMaterials.forEach(mat => {
                if (mat.map) mat.map.dispose();
                mat.dispose();
            });
        }
    });
}

function resetRemotePlayers() {
    for (const avatar of remotePlayers.values()) {
        scene.remove(avatar);
        removeHitbox(avatar.userData.hitbox);
        disposeAvatar(avatar);
    }
    remotePlayers.clear();
    playerHitboxes.length = 0;
}


let socket = null;
let myPlayerId = null;
const netStatus = document.getElementById('net-status');
const playerListEl = document.getElementById('player-list');
const onlineCountEl = document.getElementById('online-count');
const chatNotifEl = document.getElementById('chat-notif');
const heartsContainer = document.getElementById('hearts-container');
const damageFlashEl = document.getElementById('damage-flash');
const explosionFlashEl = document.getElementById('explosion-flash');
const deathScreenEl = document.getElementById('death-screen');
(function wireDeathButtons() {
    const rb = document.getElementById('btn-death-respawn');
    if (rb) rb.addEventListener('click', () => doRespawn());
    const tb = document.getElementById('btn-death-title');
    if (tb) tb.addEventListener('click', () => doDeathToTitle());
})();
const btnResetMap = document.getElementById('btn-reset-map');
const flyBadge = document.getElementById('fly-badge');

let SPAWN_POSITION = new THREE.Vector3(0, 20, 0);
let spawnPoint = { x: 0, z: 0 };

function requestResetMap() {
    
    if (playMode === 'multiplayer' && !isAdmin) {
        showNoticeThrottled('🔄 Chỉ admin mới được reset map.', 'reset-deny', 2000);
        return;
    }
    openGenericPanel('🔄 Reset bản đồ?', 'Hành động này XÓA HẾT mọi block đã đặt/phá trên toàn bộ map. Không thể hoàn tác!', [
        { label: '✅ Xác nhận reset toàn bộ map', desc: 'Xóa hết delta, về map ban đầu', button: 'Reset ngay', onClick: () => { closeCrafting(); doResetMap(); } },
        { label: '❌ Hủy — giữ nguyên map', desc: '', button: 'Hủy', onClick: () => closeCrafting() }
    ]);
}





function clearPositionState() {
    chestStore.clear();
    doorState.clear();
    powerState.clear();
    noteState.clear();
    grownCrops.clear();
    growthTimers.clear();
    spawnerType.clear();
    spawnerCooldown.clear();
    repeaterDelay.clear();
    lastPlateKey = null;
}
function doResetMap() {
    if (socket && socket.readyState === WebSocket.OPEN) {
        sendNetwork({ type: 'reset_map' });
    } else {
        worldDeltas.clear();
        
        
        
        if (dimensionDeltas) for (const k of Object.keys(dimensionDeltas)) { const m = dimensionDeltas[k]; if (m) m.clear(); }
        clearPositionState();
        player.position.copy(SPAWN_POSITION);
        player.velocity.set(0, 0, 0);
        camera.position.copy(player.position);
        clearFallingSand();
        clearPrimedTNT();
        clearParticles();
        generateWorld();
        showNotice('Đã reset bản đồ về trạng thái ban đầu!');
        playSound('reset');
    }
}

if (btnResetMap) {
    btnResetMap.addEventListener('click', (e) => {
        e.stopPropagation();
        requestResetMap();
    });
}

let lastHeartsRendered = -1;
function renderHearts() {
    if (myHealth === lastHeartsRendered) return;
    lastHeartsRendered = myHealth;
    if (heartsContainer) {
        heartsContainer.setAttribute('role', 'status');
        heartsContainer.setAttribute('aria-label', `Máu: ${myHealth} trên ${MAX_HEALTH}`);
    }
    heartsContainer.innerHTML = '';
    const totalHearts = 10;
    const activeHearts = Math.ceil(myHealth / 2);
    for (let i = 0; i < totalHearts; i++) {
        const heart = document.createElement('span');
        heart.className = `heart ${i < activeHearts ? '' : 'empty'}`;
        heart.innerHTML = '❤️';
        heartsContainer.appendChild(heart);
    }
}




const COMFORT_KEY = 'mc_comfort_v1';
const comfortSettings = { headBob: false, flashes: false, shake: false, fov: 70, calmColors: false };
try { Object.assign(comfortSettings, JSON.parse(localStorage.getItem(COMFORT_KEY) || '{}')); } catch (e) {}
window.comfortSettings = comfortSettings;
function saveComfortSettings() { try { localStorage.setItem(COMFORT_KEY, JSON.stringify(comfortSettings)); } catch (e) {} }
let shakeTrauma = 0;
function addShake(amount) { if (comfortSettings.shake) shakeTrauma = Math.min(1, shakeTrauma + amount); }
function applyCalmColors() {
    if (renderer && renderer.domElement) renderer.domElement.style.filter = comfortSettings.calmColors ? 'saturate(0.82) brightness(0.96)' : '';
    document.body.classList.toggle('calm-mode', comfortSettings.calmColors || !comfortSettings.flashes);
}
function initComfortSettingsUI() {
    const bind = (id, key) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.checked = !!comfortSettings[key];
        el.addEventListener('change', () => { comfortSettings[key] = el.checked; saveComfortSettings(); applyCalmColors(); });
    };
    bind('set-headbob', 'headBob');
    bind('set-flashes', 'flashes');
    bind('set-shake', 'shake');
    bind('set-calm', 'calmColors');
    const fovEl = document.getElementById('set-fov');
    const fovVal = document.getElementById('set-fov-val');
    if (fovEl) {
        fovEl.value = comfortSettings.fov;
        const show = () => { if (fovVal) fovVal.innerText = comfortSettings.fov + '°'; };
        show();
        fovEl.addEventListener('input', () => { comfortSettings.fov = Number(fovEl.value) || 70; saveComfortSettings(); show(); });
    }
    applyCalmColors();
}

function triggerDamageFlash() {
    
    damageFlashEl.style.opacity = comfortSettings.flashes ? '1' : '0.35';
    addShake(0.5);
    setTimeout(() => {
        damageFlashEl.style.opacity = '0';
    }, 200);
}

function triggerExplosionFlash() {
    if (!explosionFlashEl) return;
    explosionFlashEl.style.opacity = comfortSettings.flashes ? '0.85' : '0.3';
    addShake(0.8);
    setTimeout(() => {
        explosionFlashEl.style.opacity = '0';
    }, 140);
}

function showNotice(msg) {
    const div = document.createElement('div');
    div.className = 'chat-msg';
    div.innerText = msg;
    chatNotifEl.appendChild(div);
    while (chatNotifEl.children.length > 8) {
        
        const transient = chatNotifEl.querySelector('.chat-msg:not(.chat-persistent)');
        (transient || chatNotifEl.firstChild).remove();
    }
    setTimeout(() => {
        div.style.transition = 'opacity 0.6s ease';
        div.style.opacity = '0';
        setTimeout(() => div.remove(), 600);
    }, 4000);
}


const chatHistory = [];
function showChatMessage(from, text) {
    const msg = `${from}: ${text}`;
    chatHistory.push(msg);
    if (chatHistory.length > 50) chatHistory.shift();
    const div = document.createElement('div');
    div.className = 'chat-msg chat-persistent';
    div.innerText = msg;
    chatNotifEl.appendChild(div);
    while (chatNotifEl.children.length > 12) {
        const transient = chatNotifEl.querySelector('.chat-msg:not(.chat-persistent)');
        (transient || chatNotifEl.firstChild).remove();
    }
}


const lastNoticeAt = new Map();
function showNoticeThrottled(msg, key, ms = 2000) {
    const now = performance.now();
    if (now - (lastNoticeAt.get(key) || 0) < ms) return;
    lastNoticeAt.set(key, now);
    showNotice(msg);
}

function updatePlayersHUD() {
    const playerArray = Array.from(knownPlayers.values()).sort((a, b) => a.id - b.id);
    playerListEl.innerHTML = '';
    onlineCountEl.innerText = playerArray.length;
    playerArray.forEach(p => {
        const item = document.createElement('div');
        item.className = 'player-item';
        const isMe = p.id === myPlayerId;
        item.innerHTML = `
            <span class="player-badge" style="background: ${p.color}"></span>
            <span>${p.isAdmin ? '👑 ' : ''}${p.name} <span style="color:#aaa; font-size:11px">#${p.id}</span> ${isMe ? '<b style="color:#ffeb3b">(Bạn)</b>' : ''}</span>
        `;
        playerListEl.appendChild(item);
    });
}

function updateGameModeBadge() {
    if (gameModeBadgeEl) {
        gameModeBadgeEl.innerText = gameMode === 'survival' ? '🌍 SINH TỒN (G)' : '🎨 SÁNG TẠO (G)';
    }
}

function toggleFlyMode() {
    if (isDead) return;
    if (gameMode === 'survival') {
        showNotice('Chế độ Sinh tồn không bay được! Nhấn G để về Sáng tạo.');
        return;
    }
    isFlying = !isFlying;
    player.velocity.set(0, 0, 0);
    playSound('fly_toggle');

    if (isFlying) {
        flyBadge.style.display = 'block';
        showNotice('ĐÃ BẬT CHẾ ĐỘ BAY! [Space]: Bay lên | [Shift]: Hạ xuống');
    } else {
        let guard = 0;
        while (checkVoxelCollision(player.position) && guard < 60) {
            player.position.y += 0.5;
            guard++;
        }
        if (checkVoxelCollision(player.position)) {
            player.position.copy(SPAWN_POSITION);
        }
        flyBadge.style.display = 'none';
        showNotice('Đã tắt chế độ bay.');
    }
}

let playMode = 'single';
let gameStarted = false;



const SP_SAVE_KEY = 'mc_sp_world_v1';
const modeWorlds = { single: null, multiplayer: null };
function freshModeWorld() {
    const w = { deltasByDim: { overworld: new Map(), nether: new Map(), end: new Map() },
        dayPhase: DAY_START_PHASE, dayCount: 1, weatherRaining: false,
        craftingMaterials: new Map() };
    for (const [type, count] of Object.entries(STARTING_MATERIALS)) w.craftingMaterials.set(Number(type), count);
    return w;
}
function snapshotModeWorld() {
    const w = freshModeWorld();
    w.deltasByDim[currentDimension] = new Map(worldDeltas);
    for (const dim of ['overworld', 'nether', 'end']) {
        if (dim !== currentDimension && dimensionDeltas[dim]) w.deltasByDim[dim] = new Map(dimensionDeltas[dim]);
    }
    w.dayPhase = dayPhase; w.dayCount = dayCount; w.weatherRaining = weather.raining;
    w.craftingMaterials = new Map(craftingMaterials);
    return w;
}
function applyModeWorld(w) {
    worldDeltas.clear();
    for (const [k, v] of w.deltasByDim.overworld) worldDeltas.set(k, v);
    dimensionDeltas.overworld = new Map(w.deltasByDim.overworld);
    dimensionDeltas.nether = new Map(w.deltasByDim.nether);
    dimensionDeltas.end = new Map(w.deltasByDim.end);
    currentDimension = 'overworld';
    dayPhase = w.dayPhase; dayCount = w.dayCount; updateDayHud();
    setWeather(w.weatherRaining, true);
    craftingMaterials.clear();
    for (const [k, v] of w.craftingMaterials) craftingMaterials.set(k, v);
    applyDayPhase();
    updateHotbarUI();
}
function saveSpWorld(w) {
    try {
        const ser = m => Array.from(m.entries());
        localStorage.setItem(SP_SAVE_KEY, JSON.stringify({
            deltasByDim: { overworld: ser(w.deltasByDim.overworld), nether: ser(w.deltasByDim.nether), end: ser(w.deltasByDim.end) },
            dayPhase: w.dayPhase, dayCount: w.dayCount, weatherRaining: w.weatherRaining,
            craftingMaterials: ser(w.craftingMaterials)
        }));
    } catch (e) {  }
}
function loadSpWorld() {
    try {
        const raw = localStorage.getItem(SP_SAVE_KEY);
        if (!raw) return null;
        const d = JSON.parse(raw);
        const w = freshModeWorld();
        w.deltasByDim = { overworld: new Map(d.deltasByDim.overworld), nether: new Map(d.deltasByDim.nether), end: new Map(d.deltasByDim.end) };
        w.dayPhase = d.dayPhase; w.dayCount = d.dayCount; w.weatherRaining = !!d.weatherRaining;
        w.craftingMaterials = new Map(d.craftingMaterials);
        return w;
    } catch (e) { return null; }
}
let myPlayerName = 'Steve';
try {
    const savedName = localStorage.getItem('mc_username');
    if (savedName && /^[A-Za-z0-9_]{3,16}$/.test(savedName)) myPlayerName = savedName;
    else myPlayerName = 'Steve_' + Math.floor(1000 + Math.random() * 9000);
} catch (e) { myPlayerName = 'Steve_' + Math.floor(1000 + Math.random() * 9000); }
let mySkinColor = '#3498db';
try { mySkinColor = localStorage.getItem('mc_skin') || '#3498db'; } catch (e) {}
function startGame(mode) {
    playMode = mode === 'multiplayer' ? 'multiplayer' : 'single';
    gameStarted = true;
    const title = document.getElementById('title-screen');
    if (title) title.style.display = 'none';
    const pause = document.getElementById('pause-menu');
    if (pause) pause.style.display = 'none';
    if (blocker) blocker.style.display = 'flex';
    
    
    
    if (isTouchMode) {
        isLocked = true;
        if (blocker) blocker.style.display = 'none';
        const ctx = getAudioContext();
        if (ctx && ctx.state === 'suspended') ctx.resume();
        
        
        
        
        requestGameFullscreen();
        showNotice('Đã bật điều khiển cảm ứng: kéo màn hình để nhìn, dùng D-pad để đi.');
    }
    
    isDead = false; myHealth = MAX_HEALTH; hunger = MAX_HUNGER;
    if (deathScreenEl) deathScreenEl.style.display = 'none';
    renderHearts(); renderHunger();
    if (playMode === 'multiplayer') {
        
        applyModeWorld(freshModeWorld());
        generateWorld();
        player.position.copy(SPAWN_POSITION);
        player.velocity.set(0, 0, 0);
        camera.position.copy(player.position);
        connectMultiplayer();
    } else {
        netStatus.innerText = 'Chơi đơn'; netStatus.style.color = '#4CAF50';
        isAdmin = true; 
        myPlayerId = 1; 
        
        if (!modeWorlds.single) modeWorlds.single = loadSpWorld() || freshModeWorld();
        applyModeWorld(modeWorlds.single);
        generateWorld();
        player.position.copy(SPAWN_POSITION);
        player.velocity.set(0, 0, 0);
        camera.position.copy(player.position);
        knownPlayers.set(1, { id: 1, name: myPlayerName, color: mySkinColor, isAdmin: true });
        updatePlayersHUD();
    }
    updateAdminUI();
    requestWakeLock();
    
    if (isTouchMode) {
        const rw = document.getElementById('rotate-warning');
        if (rw) setTimeout(() => { rw.style.display = 'none'; }, 6000);
    }
    updateDimensionBadge(); updateXpHud();
}
function returnToTitle() {
    
    
    if (gameStarted) {
        const w = snapshotModeWorld();
        modeWorlds[playMode] = w;
        if (playMode === 'single') saveSpWorld(w);
    }
    gameStarted = false;
    isAdmin = false;
    updateAdminUI();
    resetRemotePlayers();
    knownPlayers.clear();
    myPlayerId = null;
    updatePlayersHUD();
    if (socket) { try { socket.close(); } catch (e) {} socket = null; }
    exitPointerLockQuiet();
    const pause = document.getElementById('pause-menu');
    if (pause) pause.style.display = 'none';
    if (blocker) blocker.style.display = 'none';
    const title = document.getElementById('title-screen');
    if (title) title.style.display = 'flex';
    netStatus.innerText = 'Chưa vào game'; netStatus.style.color = '#ffeb3b';
    pauseOpen = false;
}
function resumeGame() {
    pauseOpen = false;
    const pause = document.getElementById('pause-menu');
    if (pause) pause.style.display = 'none';
    
    
    if (blocker && !isTouchMode) blocker.style.display = 'flex';
}


const SESSION_STATE_KEY = 'mc_session_state_v1';
function saveSessionState() {
    if (playMode !== 'multiplayer') return;
    try { sessionStorage.setItem(SESSION_STATE_KEY, JSON.stringify({ health: myHealth, hunger, isDead, deathReason: lastDeathReason, gameMode, xpLevel, xpPoints, name: myPlayerName })); } catch (e) {}
}
function loadSessionState() {
    try { const s = JSON.parse(sessionStorage.getItem(SESSION_STATE_KEY) || 'null'); return (s && s.name === myPlayerName) ? s : null; } catch (e) { return null; }
}
function connectMultiplayer() {
    if (playMode !== 'multiplayer') {
        netStatus.innerText = 'Chơi đơn';
        netStatus.style.color = '#4CAF50';
        return;
    }
    if (!window.location.host || window.location.protocol === 'file:') {
        netStatus.innerText = 'Chơi Offline';
        netStatus.style.color = '#ffeb3b';
        return;
    }

    const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${wsProto}//${window.location.host}`;

    netStatus.innerText = 'Đang kết nối...';
    netStatus.style.color = '#ffeb3b';

    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
        netStatus.innerText = 'Đang đo...';
        netStatus.style.color = '#ffeb3b';
        try { socket.send(JSON.stringify({ type: 'set_name', name: myPlayerName, color: mySkinColor })); } catch (e) {}
    };

    socket.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);

            if (data.type === 'init') {
                myPlayerId = data.yourId;
                if (typeof data.isAdmin === 'boolean') { isAdmin = data.isAdmin; updateAdminUI(); }
                if (typeof data.seed === 'object' && data.seed) applyWorldSeed(data.seed);
                if (typeof data.worldChecksum === 'number') lastServerChecksum = data.worldChecksum;
                if (data.difficulty) applyDifficulty(data.difficulty);
                if (data.yourGameMode) applyGameMode(data.yourGameMode, false);
                
                
                if (typeof data.timePhase === 'number') { setDayPhase(data.timePhase); }
                if (typeof data.dayCount === 'number') { dayCount = data.dayCount; updateDayHud(); }
                if (data.weather === 'rain') setWeather(true, true);
                else if (data.weather === 'clear') setWeather(false, true);
                resetRemotePlayers();
                knownPlayers.clear();
                worldDeltas.clear();
                
                
                const savedState = loadSessionState();
                if (savedState && playMode === 'multiplayer') {
                    myHealth = Math.max(0, Math.min(MAX_HEALTH, savedState.health | 0));
                    hunger = Math.max(0, Math.min(MAX_HUNGER, savedState.hunger ?? MAX_HUNGER));
                    xpLevel = savedState.xpLevel | 0; xpPoints = savedState.xpPoints | 0;
                    updateXpHud();
                    if (savedState.isDead) {
                        showDeathScreen(savedState.deathReason || 'mất kết nối');
                    } else {
                        isDead = false;
                        if (deathScreenEl) deathScreenEl.style.display = 'none';
                    }
                    if (savedState.gameMode) applyGameMode(savedState.gameMode, false);
                } else {
                    isDead = false;
                    myHealth = MAX_HEALTH;
                    if (deathScreenEl) deathScreenEl.style.display = 'none';
                }
                flyBadge.style.display = isFlying ? 'block' : 'none';
                renderHearts();

                if (data.worldDeltas) {
                    
                    
                    dimensionDeltas.nether = new Map();
                    dimensionDeltas.end = new Map();
                    data.worldDeltas.forEach(delta => {
                        if (!delta.dimension || delta.dimension === currentDimension) rememberDelta(delta);
                        else {
                            
                            
                            const map = dimensionDeltas[delta.dimension] || new Map();
                            map.set(getPosKey(delta.x, delta.y, delta.z), delta);
                            dimensionDeltas[delta.dimension] = map;
                        }
                    });
                    dimensionDeltas.overworld = new Map(worldDeltas);
                }
                clearFallingSand();
                clearPrimedTNT();
                clearParticles();
                generateWorld();

                data.players.forEach(p => {
                    knownPlayers.set(p.id, { id: p.id, name: p.name, color: p.color, isAdmin: !!p.isAdmin });
                    if (p.id !== myPlayerId) {
                        const avatar = createPlayerMesh(p.id, p.color, p.name);
                        avatar.position.set(p.x, p.y - PLAYER_HEIGHT, p.z);
                        avatar.userData.targetPos.set(p.x, p.y - PLAYER_HEIGHT, p.z);
                        if (p.hp <= 0) {
                            avatar.visible = false;
                            removeHitbox(avatar.userData.hitbox);
                        }
                        scene.add(avatar);
                        remotePlayers.set(p.id, avatar);
                    }
                });

                updatePlayersHUD();

                showNotice(`Chào mừng bạn! Bạn là ${knownPlayers.get(myPlayerId)?.name || 'Player'}`);
            } else if (data.type === 'map_reset') {
                worldDeltas.clear();
                
                
                
                if (dimensionDeltas) for (const k of Object.keys(dimensionDeltas)) { const m = dimensionDeltas[k]; if (m) m.clear(); }
                
                
                clearPositionState();
                player.position.copy(SPAWN_POSITION);
                player.velocity.set(0, 0, 0);
                camera.position.copy(player.position);
                clearFallingSand();
                clearPrimedTNT();
                clearParticles();
                generateWorld();
                playSound('reset');
                showNotice(`Bản đồ đã được RESET lại bởi ${data.byName}!`);
            } else if (data.type === 'player_joined') {
                knownPlayers.set(data.player.id, {
                    id: data.player.id,
                    name: data.player.name,
                    color: data.player.color,
                    isAdmin: !!data.player.isAdmin
                });
                if (data.player.id === myPlayerId) { updatePlayersHUD(); return; }
                knownPlayers.set(data.player.id, {
                    id: data.player.id,
                    name: data.player.name,
                    color: data.player.color,
                    isAdmin: !!data.player.isAdmin
                });
                updatePlayersHUD();

                if (!remotePlayers.has(data.player.id)) {
                    const avatar = createPlayerMesh(data.player.id, data.player.color, data.player.name);
                    avatar.position.set(data.player.x, data.player.y - PLAYER_HEIGHT, data.player.z);
                    avatar.userData.targetPos.set(data.player.x, data.player.y - PLAYER_HEIGHT, data.player.z);
                    if (data.player.hp <= 0) {
                        avatar.visible = false;
                        removeHitbox(avatar.userData.hitbox);
                    }
                    scene.add(avatar);
                    remotePlayers.set(data.player.id, avatar);
                }
                showNotice(`${data.player.name} vừa tham gia game!`);
            } else if (data.type === 'player_moved') {
                const mesh = remotePlayers.get(data.id);
                if (mesh) {
                    mesh.userData.targetPos.set(data.x, data.y - PLAYER_HEIGHT, data.z);
                    mesh.userData.targetYaw = data.yaw;
                }
            } else if (data.type === 'player_hit') {
                playSound('hit');

                if (data.targetId === myPlayerId) {
                    myHealth = data.newHp;
                    renderHearts();
                    triggerDamageFlash();

                    player.velocity.x += data.knockbackX * 12;
                    player.velocity.z += data.knockbackZ * 12;
                    player.velocity.y = 5.5;

                    if (data.isDead) {
                        isDead = true;
                        isFlying = false;
                        flyBadge.style.display = 'none';
                        if (inventoryOpen) closeInventory();
                        if (craftingOpen) closeCrafting();
                        deathScreenEl.style.display = 'flex';
                        showNotice(`Bạn đã bị ${data.attackerName} hạ gục!`);
                    } else {
                        showNotice(`Bạn bị ${data.attackerName} đấm!`);
                    }
                } else {
                    const avatar = remotePlayers.get(data.targetId);

                    if (data.isDead) {
                        if (avatar) {
                            avatar.visible = false;
                            removeHitbox(avatar.userData.hitbox);
                        }
                        showNotice(`${data.attackerName} đã tiêu diệt ${data.targetName}!`);
                    } else {
                        if (avatar) flashPlayerRed(avatar);
                        if (data.attackerId === myPlayerId) {
                            showNotice(`Bạn đã đánh trúng ${data.targetName}!`);
                        }
                    }
                }
            } else if (data.type === 'player_respawn') {
                if (data.id === myPlayerId) {
                    isDead = false;
                    myHealth = MAX_HEALTH;
                    renderHearts();
                    deathScreenEl.style.display = 'none';
                    pendingSafeLand = { x: data.x, y: data.y, z: data.z };
                    player.position.copy(landSafelyAt(data.x, data.y, data.z));
                    player.velocity.set(0, 0, 0);
                    camera.position.copy(player.position);
                    if (!isTouchMode && !isLocked) blocker.style.display = 'flex';
                    showNotice('Bạn đã được hồi sinh đầy máu!');
                    flushMoveNow(); 
                } else {
                    const avatar = remotePlayers.get(data.id);
                    if (avatar) {
                        avatar.visible = true;
                        avatar.position.set(data.x, data.y - PLAYER_HEIGHT, data.z);
                        avatar.userData.targetPos.set(data.x, data.y - PLAYER_HEIGHT, data.z);
                        if (!playerHitboxes.includes(avatar.userData.hitbox)) {
                            playerHitboxes.push(avatar.userData.hitbox);
                        }
                    }
                    showNotice(`${data.name} đã hồi sinh!`);
                }
            } else if (data.type === 'block_update') {
                handleRemoteBlockUpdate(data);
            } else if (data.type === 'tnt_explode') {
                if (data.by !== myPlayerId) handleRemoteExplosion(data);
            } else if (data.type === 'ignite') {
                if (data.by !== myPlayerId && Number.isFinite(data.x) && Number.isFinite(data.y) && Number.isFinite(data.z))
                    igniteBlock(Math.round(data.x), Math.round(data.y), Math.round(data.z), false);
            } else if (data.type === 'player_left') {
                if (data.id === myPlayerId) return;
                const avatar = remotePlayers.get(data.id);
                if (avatar) {
                    scene.remove(avatar);
                    remotePlayers.delete(data.id);
                    removeHitbox(avatar.userData.hitbox);
                    disposeAvatar(avatar);
                }
                const name = knownPlayers.get(data.id)?.name || `Player ${data.id}`;
                knownPlayers.delete(data.id);
                updatePlayersHUD();
                showNotice(`Người chơi ${name} đã rời phòng.`);
            } else if (data.type === 'gamemode_changed') {
                if (data.id === myPlayerId) {
                    applyGameMode(data.gamemode, false);
                    showNotice(`👑 Admin đã đổi bạn sang chế độ ${data.gamemode === 'creative' ? 'Sáng tạo' : 'Sinh tồn'}.`);
                } else {
                    showNotice(`👑 ${data.name} đã đổi sang chế độ ${data.gamemode === 'creative' ? 'Sáng tạo' : 'Sinh tồn'}.`);
                }
            } else if (data.type === 'time_set') {
                setDayPhase(data.phase);
                if (typeof data.dayCount === 'number') { dayCount = data.dayCount; updateDayHud(); }
                showNotice(`🕐 Admin đã đổi thời gian: ${data.label}.`);
            } else if (data.type === 'time_sync') {
                
                if (typeof data.phase === 'number') setDayPhase(data.phase);
                if (typeof data.dayCount === 'number' && data.dayCount !== dayCount) { dayCount = data.dayCount; updateDayHud(); }
                if (data.weather === 'rain' && !weather.raining) setWeather(true, true);
                else if (data.weather === 'clear' && weather.raining) setWeather(false, true);
                if (typeof data.worldChecksum === 'number') checkWorldChecksum(data.worldChecksum);
                if (data.difficulty) applyDifficulty(data.difficulty);
            } else if (data.type === 'weather_set') {
                if (data.weather === 'clear') setWeather(false, true);
                else { setWeather(true, true); if (data.weather === 'thunder') triggerLightningFlash(); }
                showNotice(`🌦 Admin đã đổi thời tiết: ${data.weather === 'clear' ? 'Nắng' : data.weather === 'rain' ? 'Mưa' : 'Sấm sét'}.`);
            } else if (data.type === 'teleport') {
                if (data.id === myPlayerId) {
                    
                    
                    
                    
                    pendingSafeLand = { x: data.x, y: data.y, z: data.z };
                    player.position.copy(landSafelyAt(data.x, data.y, data.z));
                    player.velocity.set(0, 0, 0);
                    camera.position.copy(player.position);
                    showNotice('🌀 Bạn đã được dịch chuyển!');
                    flushMoveNow(); 
                } else {
                    const av = remotePlayers.get(data.id);
                    if (av) av.userData.targetPos.set(data.x, data.y - PLAYER_HEIGHT, data.z);
                    showNotice(`🌀 ${data.name} đã được dịch chuyển.`);
                }
            } else if (data.type === 'give') {
                if (data.id === myPlayerId) {
                    addCraftingMaterial(data.blockType, data.amount);
                    updateHotbarUI();
                    showNotice(`🎁 Admin đã cho bạn ${data.amount}x ${BLOCK_DEFS[data.blockType]?.name || 'block'}!`);
                }
            } else if (data.type === 'heal') {
                if (data.id === myPlayerId) {
                    myHealth = MAX_HEALTH; hunger = MAX_HEALTH;
                    lastHeartsRendered = -1; lastHungerActive = -1;
                    renderHearts(); renderHunger();
                    showNotice('💚 Admin đã hồi máu + no cho bạn!');
                }
            } else if (data.type === 'kicked') {
                showNotice(`🚪 Bạn đã bị kick: ${data.reason || ''}`);
                returnToTitle();
            } else if (data.type === 'banned') {
                showNotice(`🚫 Bạn đã bị ban khỏi server này.`);
                returnToTitle();
            } else if (data.type === 'spawn_mob') {
                if (ANIMAL_TYPES[data.mob]) {
                    
                    
                    
                    const gy = getTerrainHeight(data.x, data.z);
                    spawnAnimal(data.mob, data.x, Math.max(data.y, gy + 1), data.z);
                    showNotice(`👾 Admin đã spawn ${ANIMAL_TYPES[data.mob].name}!`);
                }
            } else if (data.type === 'clear_mobs') {
                clearAnimals();
                showNotice('🧹 Admin đã xóa hết quái/vật.');
            } else if (data.type === 'chat') {
                showChatMessage(data.from, data.text);
            } else if (data.type === 'admin_denied') {
                showNoticeThrottled(`⛔ ${data.message || 'Bạn không có quyền admin.'}`, 'admin_denied:' + (data.message || ''), 2000);
            } else if (data.type === 'admin_promoted') {
                isAdmin = true;
                updateAdminUI();
                showNotice('👑 Bạn đã trở thành admin (host đã rời phòng).');
            } else if (data.type === 'admin_demoted') {
                isAdmin = false;
                updateAdminUI();
                showNotice('🖥 Terminal đã thu hồi quyền admin của bạn.');
            } else if (data.type === 'difficulty_set') {
                applyDifficulty(data.difficulty);
                showNotice(`🎚 Độ khó đã đổi thành ${data.difficulty}.`);
            } else if (data.type === 'sleep_count') {
                showNotice(`😴 ${data.count}/${data.needed} người đang ngủ...`);
            } else if (data.type === 'name_assigned') {
                myPlayerName = data.name;
                const me = knownPlayers.get(myPlayerId);
                if (me) me.name = data.name;
                updatePlayersHUD();
                showNotice(`Tên "${data.requested}" đã có người dùng — bạn được đổi thành "${data.name}".`);
            } else if (data.type === 'block_reject') {
                revertRejectedBlock(data);
            } else if (data.type === 'world_state') {
                
                
                
                
                const serverKeys = new Set();
                (data.worldDeltas || []).forEach(delta => {
                    const dim = delta.dimension || 'overworld';
                    const key = getPosKey(delta.x, delta.y, delta.z);
                    serverKeys.add(`${dim}|${key}`);
                    if (dim === currentDimension) {
                        const nd = rememberDelta(delta);
                        if (nd) applyDeltaToLoaded(nd, false);
                    } else {
                        const map = dimensionDeltas[dim] || new Map();
                        map.set(key, { action: delta.action, x: delta.x, y: delta.y, z: delta.z, blockType: delta.blockType || 0, dimension: dim });
                        dimensionDeltas[dim] = map;
                    }
                });
                
                const pushBack = [];
                const collect = (map, dim) => { for (const [k, v] of map) { if (!serverKeys.has(`${dim}|${k}`)) pushBack.push(v); } };
                collect(worldDeltas, currentDimension);
                for (const k of Object.keys(dimensionDeltas)) { if (k === currentDimension) continue; const m = dimensionDeltas[k]; if (m) collect(m, k); }
                for (const d of pushBack) queueBlockUpdate({ type: 'block_update', action: d.action, x: d.x, y: d.y, z: d.z, blockType: d.blockType, dimension: d.dimension || currentDimension });
                checksumMismatchStreak = 0;
                showNotice('🔄 Đã đồng bộ map với server (giữ nguyên công trình của bạn).');
            } else if (data.type === 'animal_spawn') {
                
                if (data.dimension && data.dimension !== currentDimension) {  }
                else if (ANIMAL_TYPES[data.mob] && !animalById.has(data.id)) {
                    spawnAnimal(data.mob, data.x, data.y, data.z, true, data.id);
                }
            } else if (data.type === 'animal_damage') {
                const a = animalById.get(data.id);
                if (a) applyAnimalDamage(a, data.amount, 0, 0); 
            } else if (data.type === 'animal_remove') {
                const a = animalById.get(data.id);
                if (a) removeAnimal(a);
            } else if (data.type === 'admin_changed') {
                
                if (!data.id) {
                    for (const p of knownPlayers.values()) p.isAdmin = false;
                    isAdmin = false;
                    updatePlayersHUD();
                    updateAdminUI();
                    showNotice('🖥 Terminal đã thu hồi quyền admin — hiện không còn admin trong game.');
                    return;
                }
                
                
                for (const p of knownPlayers.values()) p.isAdmin = (p.id === data.id);
                if (!knownPlayers.has(data.id)) {
                    knownPlayers.set(data.id, { id: data.id, name: data.name, color: '#f1c40f', isAdmin: true });
                }
                updatePlayersHUD();
                if (data.id === myPlayerId) {
                    if (!isAdmin) showNotice('👑 Bạn đã trở thành admin (host đã rời phòng).');
                    isAdmin = true;
                    updateAdminUI();
                } else {
                    if (isAdmin) showNotice(`👑 ${data.name} đã trở thành admin mới — bạn đã mất quyền admin.`);
                    else showNotice(`👑 ${data.name} đã trở thành admin mới.`);
                    isAdmin = false;
                    updateAdminUI();
                }
            } else if (data.type === 'pong') {
                const rtt = Math.max(0, Math.round(performance.now() - data.t));
                netStatus.innerText = `${rtt} ms`;
                netStatus.style.color = rtt < 100 ? '#4CAF50' : (rtt < 250 ? '#ffeb3b' : '#f44336');
            }
        } catch (e) {
            console.error('Lỗi nhận dữ liệu WebSocket:', e);
        }
    };

    socket.onclose = () => {
        netStatus.innerText = 'Mất kết nối';
        netStatus.style.color = '#f44336';
        saveSessionState(); 
        setTimeout(connectMultiplayer, 3000);
    };
}


const player = {
    position: SPAWN_POSITION.clone(),
    velocity: new THREE.Vector3(),
    onGround: false,
    radius: 0.35,
    height: PLAYER_HEIGHT
};

camera.position.copy(player.position);

let isLocked = false;
let inventoryOpen = false;
let craftingOpen = false;
let genericPanelOpen = false; 

let pauseOpen = false; 
function isUiOpen() {
    return inventoryOpen || craftingOpen || adminOpen || chatOpen || pauseOpen;
}
const euler = new THREE.Euler(0, 0, 0, 'YXZ');
const keys = {};










const DEFAULT_KEYBINDS = { forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', sneak: 'ShiftLeft', sprint: 'ControlLeft', inventory: 'KeyE', drop: 'KeyQ', offhand: 'KeyF', eat: 'KeyX', chat: 'KeyT', command: 'Slash', debug: 'F3', perspective: 'F5', hud: 'F1', screenshot: 'F2', fullscreen: 'F11', advancements: 'KeyL', players: 'Tab', unstuck: 'KeyU', reset: 'KeyR', gamemode: 'KeyG', help: 'KeyC' };
const KEYBIND_KEY = 'mc_keybinds_v1';
let keyMap = { ...DEFAULT_KEYBINDS };
try {
    const saved = JSON.parse(localStorage.getItem(KEYBIND_KEY) || '{}');
    for (const k of Object.keys(DEFAULT_KEYBINDS)) if (typeof saved[k] === 'string') keyMap[k] = saved[k];
} catch (e) {}
function saveKeyMap() { try { localStorage.setItem(KEYBIND_KEY, JSON.stringify(keyMap)); } catch (e) {} }
function keyDown(action) {
    const code = keyMap[action];
    if (!code) return false;
    if (code === 'ShiftLeft') return !!keys['ShiftLeft'] || !!keys['ShiftRight'];
    if (code === 'ControlLeft') return !!keys['ControlLeft'] || !!keys['ControlRight'];
    return !!keys[code];
}
function keyLabel(code) {
    if (!code) return '—';
    const map = { Space: 'Space', ShiftLeft: 'Shift trái', ShiftRight: 'Shift phải', ControlLeft: 'Ctrl trái', ControlRight: 'Ctrl phải', Slash: '/', Escape: 'Esc', Tab: 'Tab' };
    if (map[code]) return map[code];
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    return code;
}
let sprintToggle = false; 
let lastWPressTime = 0;
let f3Held = false;
let isSneaking = false;
let cameraMode = 0; 
let debugVisible = false;
let offhandItem = null;
let rebindingAction = null;
let lastFrameDelta = 0.016;


const SETTINGS_KEY = 'mc_settings_v1';
const gameSettings = { volume: 0.8, sensitivity: 0.0022, renderDistance: 3, difficulty: 'normal', particles: true, clouds: true, music: true, autoJump: false, invertY: false, fontSize: 14, colorblind: false, reduceMotion: false };
applyAccessibilitySettings(); 
try { Object.assign(gameSettings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch (e) {}
function saveGameSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(gameSettings)); } catch (e) {} }
if (typeof RENDER_DISTANCE === 'number' && gameSettings.renderDistance) RENDER_DISTANCE = Math.max(1, Math.min(5, gameSettings.renderDistance | 0));
let difficultyDamageScale = 1;
function applyDifficulty(d) {
    gameSettings.difficulty = d;
    saveGameSettings();
    difficultyDamageScale = d === 'peaceful' ? 0 : d === 'easy' ? 0.5 : d === 'hard' ? 1.5 : 1;
    if (d === 'peaceful') {
        for (const a of animals.slice()) if (ANIMAL_TYPES[a.type] && ANIMAL_TYPES[a.type].hostile) removeAnimal(a);
        showNotice('🕊 Chế độ Hòa bình: quái thù địch đã biến mất.');
    }
}
applyDifficulty(gameSettings.difficulty || 'normal');

function swapOffhand() {
    const cur = hotbarSlots[selectedHotbarIndex];
    
    if (cur === 'elytra') {
        showNotice('🛡️ Elytra phải mặc ở ô giáp ngực (chuột phải để mặc), không cầm được ở tay phụ.');
        return;
    }
    hotbarSlots[selectedHotbarIndex] = offhandItem;
    offhandItem = cur;
    selectHotbarSlot(selectedHotbarIndex);
    updateOffhandUI();
    playSound('inventory');
    showNotice(offhandItem ? `Tay phụ: ${getItemDef(offhandItem).name}` : 'Tay phụ: trống');
}
function updateOffhandUI() {
    const el = document.getElementById('offhand-slot');
    if (!el) return;
    const prev = el.querySelector('.slot-preview');
    const nm = el.querySelector('.slot-name');
    if (offhandItem === null || offhandItem === undefined) {
        if (prev) { prev.style.backgroundImage = ''; prev.style.backgroundColor = 'transparent'; prev.innerText = '🛡'; }
        if (nm) nm.innerText = 'Tay phụ';
        el.classList.remove('has-item');
        return;
    }
    el.classList.add('has-item');
    if (prev) paintItemPreview(prev, offhandItem);
    if (nm) nm.innerText = getItemDef(offhandItem).name;
}

function pickBlock() {
    if (!isLocked || isDead || isUiOpen()) return;
    const target = getTarget();
    if (!target || target.type !== 'block') return;
    const type = worldBlocks.get(getPosKey(target.x, target.y, target.z));
    if (!type) return;
    if (gameMode === 'creative') { selectItem(type); showNotice(`Đã nhặt ${BLOCK_DEFS[type].name} vào hotbar.`); return; }
    if (getBlockCount(type) <= 0) { showNotice(`Không có ${BLOCK_DEFS[type].name} trong kho!`); return; }
    const slotIdx = hotbarSlots.findIndex(s => s === type);
    if (slotIdx >= 0) { selectHotbarSlot(slotIdx); return; }
    selectItem(type);
}

function toggleDebugOverlay() {
    debugVisible = !debugVisible;
    const el = document.getElementById('debug-overlay');
    if (el) el.style.display = debugVisible ? 'block' : 'none';
    showNotice(debugVisible ? '🔧 Đã bật màn hình debug (F3).' : '🔧 Đã tắt màn hình debug.');
}
function updateDebugOverlay(delta) {
    if (!debugVisible) return;
    lastFrameDelta = delta;
    const el = document.getElementById('debug-overlay');
    if (!el) return;
    const fps = Math.round(1 / Math.max(0.001, delta));
    const p = player.position;
    const dirs = ['Nam (+Z)', 'Tây (-X)', 'Bắc (-Z)', 'Đông (+X)'];
    const yawDeg = ((euler.y * 180 / Math.PI) % 360 + 360) % 360;
    const facing = dirs[Math.round(yawDeg / 90) % 4];
    let biome = '?';
    try { biome = biomeAt(Math.round(p.x), Math.round(p.z)); } catch (e) {}
    el.innerText = `Minecraft Web v3 (F3 để tắt)\n` +
        `FPS: ${fps} | XYZ: ${p.x.toFixed(1)} / ${p.y.toFixed(1)} / ${p.z.toFixed(1)}\n` +
        `Chunk: ${Math.floor(p.x / 16)}, ${Math.floor(p.z / 16)} | Biome: ${biome} | Hướng: ${facing} (${Math.round(yawDeg)}°)\n` +
        `Chiều: ${currentDimension} | Ngày ${dayCount} | Giờ: ${(dayPhase * 24).toFixed(1)}h | ${weather.raining ? 'Mưa 🌧' : 'Nắng ☀'}\n` +
        `Chế độ: ${gameMode} | Bay: ${isFlying ? 'có' : 'không'} | Lén: ${isSneaking ? 'có' : 'không'}\n` +
        `Seed: ${worldSeedX}, ${worldSeedZ} | Người chơi: ${knownPlayers.size} | Quái/vật: ${animals.length} | Chunk đã tải: ${chunks.size}\n` +
        `Độ khó: ${gameSettings.difficulty} | Hạt hiệu ứng: ${activeParticles.length}`;
}

function applyPerspective() {
    if (cameraMode === 0) return;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const back = cameraMode === 1 ? -1 : 1;
    const eye = player.position.clone();
    if (isSneaking) eye.y -= 0.35;
    const ray = new THREE.Ray(eye, dir.clone().multiplyScalar(back));
    const hit = raycastBlocks(ray, 4.5);
    const dist = hit ? Math.max(0.6, hit.distance - 0.4) : 4.5;
    camera.position.copy(eye).addScaledVector(dir, back * dist);
    if (cameraMode === 1) camera.lookAt(eye.x + dir.x * 2, eye.y + dir.y * 2, eye.z + dir.z * 2);
    else camera.lookAt(eye.x, eye.y, eye.z);
}
function toggleFullscreen() {
    const doc = document;
    const root = doc.documentElement;
    const isFs = !!(doc.fullscreenElement || doc.webkitFullscreenElement);
    if (isFs) {
        if (doc.exitFullscreen) doc.exitFullscreen().catch(() => {});
        else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
    } else {
        
        
        
        try {
            const req = root.requestFullscreen ? root.requestFullscreen() : (root.webkitRequestFullscreen ? root.webkitRequestFullscreen() : null);
            if (req && req.catch) req.catch(() => {});
        } catch (e) {}
    }
    updateFullscreenButton();
}
function updateFullscreenButton() {
    const b = document.getElementById('btn-pause-fullscreen');
    if (!b) return;
    const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
    b.innerText = on ? '⛶ Thoát toàn màn hình' : '⛶ Toàn màn hình';
}
document.addEventListener('fullscreenchange', updateFullscreenButton);
document.addEventListener('webkitfullscreenchange', updateFullscreenButton);


function requestGameFullscreen() {
    const doc = document;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) return true;
    const root = doc.documentElement;
    try {
        const req = root.requestFullscreen ? root.requestFullscreen() : (root.webkitRequestFullscreen ? root.webkitRequestFullscreen() : null);
        if (req && req.catch) req.catch(() => {});
        return !!req;
    } catch (e) { return false; }
}
function takeScreenshot() {
    try {
        renderer.render(scene, camera);
        const url = renderer.domElement.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url; a.download = `minecraft-${Date.now()}.png`; a.click();
        showNotice('📷 Đã chụp màn hình (F2)!');
    } catch (e) { showNotice('Không chụp được màn hình.'); }
}
function togglePlayersList() {
    const el = document.getElementById('players-hud');
    if (!el) return;
    el.classList.toggle('show-all');
    updatePlayersHUD();
}
let advPanelTab = 'minecraft';
function openAchievementsPanel(tab) {
    if (tab) advPanelTab = tab;
    const acts = [];
    
    for (const [tid, tname] of Object.entries(ADVANCEMENT_TABS)) {
        acts.push({ label: `${tid === advPanelTab ? '▶ ' : ''}${tname}`, desc: tid === advPanelTab ? 'Đang xem tab này' : 'Bấm để xem tab này',
            button: 'Xem', enabled: tid !== advPanelTab,
            onClick: () => openAchievementsPanel(tid), keepOpen: true });
    }
    const list = Object.entries(ADVANCEMENTS).filter(([, a]) => a.tab === advPanelTab);
    for (const [id, a] of list) {
        const done = unlockedAdvancements.has(id);
        const parentLocked = a.parent && !unlockedAdvancements.has(a.parent);
        let progress = '';
        if (id === 'adventure_time') progress = ` (${visitedBiomes.size}/${OVERWORLD_BIOMES.length} biome)`;
        if (id === 'monsters_hunted') progress = ` (${killedHostiles.size}/${HOSTILE_SET.length} loại)`;
        acts.push({ label: `${done ? '✅' : parentLocked ? '🔒' : '⬜'} ${a.icon} ${a.name}${progress}`,
            desc: done ? `Đã mở khóa — ${a.desc} (+${a.xp} XP)` : parentLocked ? `Cần mở "${ADVANCEMENTS[a.parent].name}" trước — ${a.desc}` : `${a.desc} (+${a.xp} XP)`,
            button: done ? 'Đã mở' : 'Chưa', enabled: false, onClick: () => {} });
    }
    const total = Object.keys(ADVANCEMENTS).length;
    acts.push({ label: 'Đóng', desc: `Tiến bộ: ${unlockedAdvancements.size}/${total} · Thành tựu cũ: ${unlockedAchievements.size}/${Object.keys(ACHIEVEMENT_NAMES).length}`, button: 'Đóng', onClick: () => closeCrafting() });
    openGenericPanel('🏆 Tiến bộ (Advancements)', 'Cây tiến bộ kiểu Minecraft — mở đúng điều kiện thật trong game.', acts);
}
function openHelpPanel() {
    const rows = [
        ['W/A/S/D', 'Di chuyển'], ['Space', 'Nhảy (bấm 2 lần = bay, Sáng tạo)'], ['Shift', 'Lén / bay xuống'],
        ['Ctrl hoặc bấm 2 lần W', 'Chạy nhanh'], ['Chuột trái', 'Đánh / phá block (giữ để phá dần)'],
        ['Chuột phải', 'Đặt block / dùng đồ'], ['Chuột giữa', 'Nhặt block đang ngắm'],
        ['E', 'Mở kho đồ'], ['Q', 'Ném 1 đồ (Ctrl+Q ném cả stack)'], ['F', 'Đổi tay chính / tay phụ'],
        ['X (giữ)', 'Ăn / uống'], ['1-9, lăn chuột', 'Chọn ô hotbar'], ['T', 'Chat'], ['/', 'Chat lệnh'],
        ['F3', 'Màn hình debug'], ['F5', 'Đổi góc nhìn'], ['F1', 'Ẩn/hiện HUD'], ['F2', 'Chụp màn hình'],
        ['F11', 'Toàn màn hình'], ['Tab', 'Danh sách người chơi'], ['L', 'Thành tựu'],
        ['G', 'Đổi chế độ (admin)'], ['R', 'Reset map (admin, có xác nhận)'], ['U', 'Thoát kẹt'], ['Esc', 'Tạm dừng']
    ];
    const acts = rows.map(([k, v]) => ({ label: `${k} — ${v}`, desc: '', button: '', enabled: false, onClick: () => {} }));
    acts.push({ label: 'Đóng', desc: '', button: 'Đóng', onClick: () => closeCrafting() });
    openGenericPanel('⌨️ Phím tắt Minecraft', 'Phím tắt chuẩn Minecraft Java — đổi phím trong menu Tạm dừng (Esc) → Cài đặt phím.', acts);
}

function hasGroundWithin(x, z, feetY) {
    const bx = Math.round(x), bz = Math.round(z);
    const fy = Math.floor(feetY);
    return isSolidAt(bx, fy, bz) || isSolidAt(bx, fy - 1, bz);
}
let potionHealTimer = 0, potionHealAcc = 0;
let poisonTimer = 0;

const isTouchMode = (
    ('ontouchstart' in window) ||
    (navigator.maxTouchPoints > 0) ||
    window.matchMedia('(pointer: coarse)').matches ||
    /[?&]touch=1(?:&|$)/.test(window.location.search)
);
if (isTouchMode) {
    document.body.classList.add('touch-device');
    RENDER_DISTANCE = 2;
    const st = document.getElementById('stats');
    if (st) st.classList.add('collapsed');
}
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && gameStarted) requestWakeLock();
});

const blocker = document.getElementById('blocker');
blocker.addEventListener('click', () => {
    if (isTouchMode) {
        isLocked = true;
        blocker.style.display = 'none';
        const ctx = getAudioContext();
        if (ctx && ctx.state === 'suspended') ctx.resume();
        showNotice('Đã bật điều khiển cảm ứng: kéo màn hình để nhìn, dùng nút bên dưới.');
        return;
    }

    try {
        const promise = document.body.requestPointerLock();
        if (promise && promise.catch) {
            promise.catch(err => console.warn('Pointer lock unhandled:', err));
        }
    } catch (e) {
        console.warn('Pointer lock exception:', e);
    }
});

function clearKeys() {
    for (const code of Object.keys(keys)) keys[code] = false;
    spacePressCount = 0;
    sprintToggle = false;
    eatingState = null;
}

function applyLookDelta(dx, dy, sensitivity = null) {
    if (sensitivity === null || sensitivity === undefined) sensitivity = gameSettings.sensitivity || 0.0022;
    if (gameSettings.invertY) dy = -dy;
    euler.setFromQuaternion(camera.quaternion);
    euler.y -= dx * sensitivity;
    euler.x -= dy * sensitivity;
    euler.x = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, euler.x));
    camera.quaternion.setFromEuler(euler);
}

let suppressPauseOnLockLoss = false; 
function exitPointerLockQuiet() {
    if (!document.pointerLockElement) return;
    suppressPauseOnLockLoss = true;
    document.exitPointerLock();
}

document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === document.body) {
        suppressPauseOnLockLoss = false; 
        isLocked = true;
        blocker.style.display = 'none';
        const ctx = getAudioContext();
        if (ctx && ctx.state === 'suspended') ctx.resume();
    } else {
        isLocked = false;
        if (suppressPauseOnLockLoss) {
            
            
            blocker.style.display = (isUiOpen() || isTouchMode) ? 'none' : 'flex';
        } else if (gameStarted && !isUiOpen() && !isTouchMode) {
            const pause = document.getElementById('pause-menu');
            if (pause) pause.style.display = 'flex';
            pauseOpen = true;
            blocker.style.display = 'none';
        } else {
            blocker.style.display = (isUiOpen() || isTouchMode) ? 'none' : 'flex';
        }
        clearKeys();
    }
});

window.addEventListener('blur', clearKeys);

document.addEventListener('mousemove', (event) => {
    if (!isLocked || isUiOpen()) return;
    applyLookDelta(event.movementX || 0, event.movementY || 0);
});

document.addEventListener('keydown', (e) => {
    if (rebindingAction) {
        e.preventDefault();
        finishRebind(e.code);
        return;
    }
    if (chatOpen) {
        if (e.code === 'Enter') { e.preventDefault(); sendChat(); }
        else if (e.code === 'Escape') { e.preventDefault(); closeChat(); }
        return;
    }
    if (adminOpen) {
        if (e.code === 'Escape') { e.preventDefault(); closeAdminPanel(); }
        return;
    }
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
        if (e.code === 'Escape') e.target.blur();
        return;
    }
    
    if (e.code === keyMap.debug && !e.repeat) {
        e.preventDefault();
        keys['F3'] = true; 
        f3Held = true;
        toggleDebugOverlay();
        return;
    }
    if (keys['F3'] && e.code === 'KeyA' && !e.repeat) {
        e.preventDefault();
        updateChunks(true);
        showNotice('🔄 Đã tải lại toàn bộ chunk.');
        return;
    }
    if (e.code === keyMap.fullscreen && !e.repeat) { e.preventDefault(); toggleFullscreen(); return; }
    if (e.code === keyMap.screenshot && !e.repeat) { e.preventDefault(); takeScreenshot(); return; }
    if (e.code === keyMap.hud && !e.repeat && isLocked) { e.preventDefault(); document.body.classList.toggle('hud-hidden'); return; }
    if (e.code === keyMap.perspective && !e.repeat && isLocked && !isDead) {
        e.preventDefault();
        cameraMode = (cameraMode + 1) % 3;
        showNotice(['🎥 Góc nhìn thứ nhất.', '🎥 Góc nhìn thứ ba (sau lưng).', '🎥 Góc nhìn thứ ba (trước mặt).'][cameraMode]);
        return;
    }
    if (e.code === keyMap.chat && !e.repeat && isLocked && !isDead && !isUiOpen()) {
        e.preventDefault();
        openChat();
        return;
    }
    if (e.code === keyMap.command && !e.repeat && isLocked && !isDead && !isUiOpen()) {
        e.preventDefault();
        openChat('/');
        return;
    }
    if (e.code === keyMap.players && !e.repeat) { e.preventDefault(); togglePlayersList(); return; }
    if (e.code === keyMap.advancements && !e.repeat && isLocked) { e.preventDefault(); openAchievementsPanel(); return; }
    if (e.code === keyMap.help && !e.repeat) { e.preventDefault(); openHelpPanel(); return; }
    if (e.code === keyMap.inventory && !e.repeat) {
        e.preventDefault();
        if (craftingOpen) {
            closeCrafting();
            return;
        }
        if (isLocked || inventoryOpen) toggleInventory();
        return;
    }

    if (inventoryOpen) {
        if (e.code === 'Escape') closeInventory();
        return;
    }
    if (craftingOpen) {
        if (e.code === 'Escape') closeCrafting();
        return;
    }
    
    
    
    
    
    if (e.code === 'Escape' && gameStarted && !isDead) {
        e.preventDefault();
        if (pauseOpen) { resumeGame(); return; }
        if (document.pointerLockElement) document.exitPointerLock();
        const pause = document.getElementById('pause-menu');
        if (pause) pause.style.display = 'flex';
        pauseOpen = true;
        return;
    }

    keys[e.code] = true;

    
    if (e.code === keyMap.forward && !e.repeat) {
        const now = performance.now();
        if (now - lastWPressTime < 300) sprintToggle = true;
        lastWPressTime = now;
    }
    
    if (e.code === keyMap.jump && !e.repeat && isLocked && !isDead) {
        const now = performance.now();
        if (now - lastSpacePressTime < 350) {
            if (gameMode === 'creative') toggleFlyMode();
            lastSpacePressTime = 0;
        } else {
            lastSpacePressTime = now;
        }
    }

    if (e.code === keyMap.offhand && !e.repeat && isLocked && !isDead) {
        swapOffhand();
    }

    if (e.code === keyMap.reset && !e.repeat && isLocked) {
        requestResetMap();
    }

    if (e.code === keyMap.unstuck && !e.repeat && isLocked && !isDead) {
        unstuckPlayer();
    }

    if (e.code === keyMap.drop && !e.repeat && isLocked && !isDead) {
        if (e.ctrlKey || e.metaKey) throwStack();
        else throwSelectedItem();
    }

    if (e.code === keyMap.eat && !e.repeat && isLocked && !isDead) {
        startEating();
    }

    if (e.code === keyMap.gamemode && !e.repeat && isLocked && !isDead) {
        toggleGamemode();
    }

    const digitMatch = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (digitMatch && isLocked) {
        selectHotbarSlot(Number(digitMatch[1]) - 1);
    } else if ((e.code === 'Digit0' || e.code === 'Numpad0') && isLocked) {
        selectItem(LIGHTER_ITEM.id);
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === keyMap.forward) sprintToggle = false;
    if (e.code === keyMap.eat) cancelEating();
    if (e.code === keyMap.debug) f3Held = false;
});

window.addEventListener('wheel', (e) => {
    if (!isLocked || isUiOpen()) return;
    selectHotbarSlot(selectedHotbarIndex + (e.deltaY > 0 ? 1 : -1));
});

function getTarget(includeLiquids = false) {
    camera.updateMatrixWorld(true);
    raycaster.setFromCamera(centerScreen, camera);

    const activeHitboxes = playerHitboxes.filter(hb => hb.parent && hb.parent.visible);
    let playerHit = null;
    if (activeHitboxes.length > 0) {
        raycaster.far = PLAYER_REACH;
        const playerHits = raycaster.intersectObjects(activeHitboxes, false);
        if (playerHits.length > 0) playerHit = playerHits[0];
    }

    let animalHit = null;
    let animalTarget = null;
    if (animals.length > 0) {
        raycaster.far = PLAYER_REACH + 0.5;
        const animalHits = raycaster.intersectObjects(animalGroup.children, true);
        if (animalHits.length > 0) {
            animalHit = animalHits[0];
            animalTarget = getAnimalFromObject(animalHit.object);
            if (!animalTarget) animalHit = null;
        }
    }

    const blockHit = raycastBlocks(raycaster.ray, BLOCK_REACH, includeLiquids);

    const candidates = [];
    if (playerHit) {
        candidates.push({ distance: playerHit.distance, type: 'player', targetId: playerHit.object.userData.playerId, hit: playerHit });
    }
    if (animalHit && animalTarget) {
        candidates.push({ distance: animalHit.distance, type: 'animal', animal: animalTarget, hit: animalHit });
    }
    if (blockHit) {
        candidates.push({ distance: blockHit.distance, type: 'block', x: blockHit.x, y: blockHit.y, z: blockHit.z, normal: blockHit.normal });
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.distance - b.distance);
    return candidates[0];
}



function getTargetTouch(includeLiquids = false) {
    const t = getTarget(includeLiquids);
    if (t) return t;
    const saved = centerScreen.clone();
    for (const [dx, dy] of [[0.06, 0], [-0.06, 0], [0, 0.06], [0, -0.06], [0.06, 0.06], [-0.06, -0.06]]) {
        centerScreen.set(dx, dy);
        const tt = getTarget(includeLiquids);
        if (tt && tt.type === 'block') { centerScreen.copy(saved); return tt; }
    }
    centerScreen.copy(saved);
    return null;
}



let fallStartY = null;      
let airSupply = 15;           
let drownTimer = 0;
let suffocateTimer = 0;
let respawnPoint = null;      
let lastAirBubbles = -1;
function getRespawnPoint() { return respawnPoint || SPAWN_POSITION; }
function dropInventoryOnDeath() {
    
    
    if (gameMode !== 'survival') return;
    const p = player.position;
    for (const [type, count] of [...craftingMaterials.entries()]) {
        if (count <= 0) continue;
        spawnDrop(type, p.x + (Math.random() - 0.5) * 1.5, p.y + 0.5, p.z + (Math.random() - 0.5) * 1.5, count);
    }
    craftingMaterials.clear();
    for (const [type, count] of [...foodInventory.entries()]) {
        if (count <= 0) continue;
        spawnDrop(type, p.x + (Math.random() - 0.5) * 1.5, p.y + 0.5, p.z + (Math.random() - 0.5) * 1.5, count);
    }
    foodInventory.clear();
    renderFoodHud();
    for (let i = 0; i < hotbarSlots.length; i++) {
        const item = hotbarSlots[i];
        if (typeof item === 'string') {
            spawnDrop(item, p.x + (Math.random() - 0.5), p.y + 0.5, p.z + (Math.random() - 0.5), 1);
            hotbarSlots[i] = null;
        }
    }
    if (offhandItem) { spawnDrop(offhandItem, p.x, p.y + 0.5, p.z, 1); offhandItem = null; updateOffhandUI(); }
    
    for (const slot of Object.keys(armorSlots)) {
        const item = armorSlots[slot];
        if (!item) continue;
        spawnDrop(item, p.x + (Math.random() - 0.5), p.y + 0.5, p.z + (Math.random() - 0.5), 1);
        armorSlots[slot] = null;
        armorDurability[slot] = 0;
    }
    renderArmorSlots(); updateLocalAvatarArmor();
    const dropXp = Math.min(100, xpLevel * 7 + xpPoints);
    if (dropXp > 0) spawnXPOrbs(p.x, p.y + 0.5, p.z, dropXp);
    xpLevel = 0; xpPoints = 0;
    if (typeof updateXpHud === 'function') updateXpHud();
    updateHotbarUI();
    showNotice('💀 Bạn đã chết — đồ rơi ra đất, XP rơi thành orbs. Quay lại nhặt!');
}
function respawnLocalPlayer() {
    const rp = getRespawnPoint();
    if (currentDimension !== 'overworld') switchDimension('overworld');
    player.position.copy(rp);
    player.velocity.set(0, 0, 0);
    
    if (checkVoxelCollision(player.position)) unstuckPlayer(true);
}
function breakBlockAt(target) {
    
    
    
    if (!target || target.type !== 'block') return false;
    const key = getPosKey(target.x, target.y, target.z);
    const brokenType = worldBlocks.get(key);
    if (!brokenType) return false;
    if (UNBREAKABLE_TYPES.has(brokenType)) { showNotice('⛏️ Không thể phá block này!'); return false; }
    if (playMode === 'multiplayer' && !isAdmin && isInSpawnProtection(target.x, target.z, target.y, currentDimension)) {
        spawnProtectedNotice();
        return false;
    }
    if (removeBlockAt(target.x, target.y, target.z, true, false)) {
        const drop = getDropForBlock(brokenType, selectedTool, key);
        grownCrops.delete(key); growthTimers.delete(key);
        endFrameEyes.delete(key); 
        
        
        if (gameMode !== 'creative') {
            if (drop) {
                spawnDrop(drop.item, target.x + 0.5, target.y + 0.5, target.z + 0.5, drop.count + getToolBreakBonus(brokenType));
            } else {
                showNotice('⛏️ Công cụ chưa đủ mạnh — không rơi vật phẩm! (Quặng/đá cần cúp, obsidian cần cúp kim cương)');
            }
        }
        if (selectedTool) damageTool(selectedTool, (toolEnchants.get(selectedTool) || {}).unbreaking ? 0.5 : 1);
        if (gameMode !== 'creative' && brokenType === BLOCK_TYPES.LEAVES && Math.random() < 0.005) {
            spawnDrop('apple', target.x + 0.5, target.y + 0.5, target.z + 0.5, 1);
        } 
        if (gameMode !== 'creative' && brokenType === BLOCK_TYPES.CHORUS_FLOWER) addCraftingMaterial(BLOCK_TYPES.CHORUS_FLOWER, 1);
        if (brokenType === BLOCK_TYPES.END_CRYSTAL) {
            
            explodeTNT(target.x, target.y, target.z);
        }
        unlockAchievement('first_break');
        
        if (selectedTool && SPECIAL_ITEMS[selectedTool] && SPECIAL_ITEMS[selectedTool].kind === 'pickaxe'
            && (brokenType === BLOCK_TYPES.STONE || brokenType === BLOCK_TYPES.COBBLESTONE || brokenType === BLOCK_TYPES.DEEPSLATE)) {
            unlockAdvancement('stone_age');
        }
        if (drop && (drop.item === BLOCK_TYPES.OBSIDIAN || drop.item === 'obsidian')) unlockAdvancement('we_need_to_go_deeper');
        if (brokenType === BLOCK_TYPES.DRAGON_EGG) unlockAdvancement('the_next_generation');
        breakCooldownUntil = performance.now() + (gameMode === 'survival' ? 400 : 150);
        return true;
    }
    return false;
}

let isBreaking = false;
let breakingKey = null;
let isPlacing = false; 
let lastPlaceAt = 0;
let breakingProgress = 0;

let attackCooldownUntil = 0; 
function getAttackCooldown() {
    return Math.max(0, (attackCooldownUntil - performance.now()) / 600);
}
function performAttack() {
    if (!isLocked || isDead || isUiOpen()) return;
    if (performance.now() < attackCooldownUntil) return; 
    if (selectedTool === SPECIAL_ITEMS.bow.id) {
        
        if (gameMode === 'survival' && getCraftingMaterialCount('arrow') <= 0) {
            showNotice('🏹 Hết tên! Cần tên để bắn cung (Skeleton rớt tên, hoặc chế tạo).');
            playSound('punch');
            return;
        }
        if (gameMode === 'survival') craftingMaterials.set('arrow', getCraftingMaterialCount('arrow') - 1);
        playSound('punch'); swingHeldItem();
        const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
        const p = player.position;
        spawnProjectile('arrow', p.x + dir.x, p.y + dir.y * 0.5, p.z + dir.z, p.x + dir.x * 20, p.y + dir.y * 20, p.z + dir.z * 20, true);
        damageTool(SPECIAL_ITEMS.bow.id, 1);
        return;
    }
    playSound('punch');
    swingHeldItem();
    const target = getTarget();

    if (target && target.type === 'player') {
        const camYaw = euler.y;
        let dmg = getToolDamage();
        const isCrit = !player.onGround && player.velocity.y < -0.5;
        if (isCrit) dmg = Math.round(dmg * 1.5);
        sendNetwork({
            type: 'attack',
            targetId: target.targetId,
            damage: dmg,
            knockbackX: -Math.sin(camYaw),
            knockbackZ: -Math.cos(camYaw)
        });
        attackCooldownUntil = performance.now() + 600;
    } else if (target && target.type === 'animal') {
        const camYaw = euler.y;
        
        let dmg = getToolDamage();
        const isCrit = !player.onGround && player.velocity.y < -0.5;
        if (isCrit) {
            dmg = Math.round(dmg * 1.5);
            if (gameSettings.particles) spawnParticles(target.animal.group.position.x, target.animal.group.position.y + 1, target.animal.group.position.z, 6, '#ffeb3b', 1.5, 0.5);
        }
        damageAnimal(target.animal, dmg, -Math.sin(camYaw), -Math.cos(camYaw));
        attackCooldownUntil = performance.now() + 600;
        if (selectedTool) damageTool(selectedTool, 1);
    } else if (target && target.type === 'block') {
        if (selectedTool === LIGHTER_ITEM.id) {
            if (igniteTNT(target.x, target.y, target.z)) return;
            if (igniteBlock(target.x, target.y, target.z)) return;
            return; 
        }
        if (gameMode === 'creative') { breakBlockAt(target); return; } 
        warnWrongTool(target);
        isBreaking = true;
        breakingKey = getPosKey(target.x, target.y, target.z);
        breakingProgress = 0;
    }
}


let armorSlots = { helmet: null, chestplate: null, leggings: null, boots: null };
let armorDurability = { helmet: 0, chestplate: 0, leggings: 0, boots: 0 }; 
let elytraGlideTime = 0; 
function getArmorReduction() {
    
    
    return getArmorReductionFor(8);
}


function getArmorReductionFor(damage) {
    let pts = 0, tough = 0;
    for (const s of Object.values(armorSlots)) {
        if (s && SPECIAL_ITEMS[s]) { pts += SPECIAL_ITEMS[s].armor || 0; tough += SPECIAL_ITEMS[s].toughness || 0; }
    }
    if (pts <= 0) return 0;
    const eff = Math.max(pts / 5, pts - damage / (2 + tough / 4));
    return Math.min(20, eff) / 25;
}
function getArmorPoints() {
    let pts = 0;
    for (const s of Object.values(armorSlots)) { if (s && SPECIAL_ITEMS[s]) pts += SPECIAL_ITEMS[s].armor || 0; }
    return pts;
}
function getArmorDurability(slot) { return armorDurability[slot] || 0; }
function equipArmor(item) {
    const def = SPECIAL_ITEMS[item];
    if (!def || def.kind !== 'armor') return false;
    const slot = def.armorSlot;
    const prev = armorSlots[slot];
    const prevDur = armorDurability[slot] || 0;
    
    const idx = hotbarSlots.findIndex(s => s === item);
    if (idx >= 0) hotbarSlots[idx] = null;
    else if (gameMode === 'survival' && (craftingMaterials.get(item) || 0) > 0) craftingMaterials.set(item, (craftingMaterials.get(item) || 0) - 1);
    
    if (prev) {
        const freeIdx = hotbarSlots.findIndex(s => s === null || s === undefined);
        if (freeIdx >= 0) hotbarSlots[freeIdx] = prev;
        else craftingMaterials.set(prev, (craftingMaterials.get(prev) || 0) + 1);
        armorDurability[slot] = prevDur;
    }
    armorSlots[slot] = item;
    armorDurability[slot] = def.durability || 100;
    updateHotbarUI();
    renderArmorSlots();
    updateLocalAvatarArmor();
    showNotice(`🛡️ Đã mặc ${def.name}! (Giáp: ${getArmorPoints()} điểm — giảm ~${Math.round(getArmorReduction() * 100)}% sát thương)`);
    playSound('craft');
    if (item.startsWith('iron_')) unlockAdvancement('suit_up');
    if (['diamond_helmet', 'diamond_chestplate', 'diamond_leggings', 'diamond_boots'].every(s => armorSlots[SPECIAL_ITEMS[s].armorSlot] === s)) unlockAdvancement('cover_me_with_diamonds');
    return true;
}
function unequipArmor(slot) {
    const item = armorSlots[slot];
    if (!item) return false;
    const def = SPECIAL_ITEMS[item];
    armorSlots[slot] = null;
    armorDurability[slot] = 0;
    const freeIdx = hotbarSlots.findIndex(s => s === null || s === undefined);
    if (freeIdx >= 0) hotbarSlots[freeIdx] = item;
    else craftingMaterials.set(item, (craftingMaterials.get(item) || 0) + 1);
    updateHotbarUI();
    renderArmorSlots();
    updateLocalAvatarArmor();
    showNotice(`🛡️ Đã tháo ${def ? def.name : item}.`);
    return true;
}
function damageArmor() {
    
    let changed = false;
    for (const slot of Object.keys(armorSlots)) {
        const item = armorSlots[slot];
        if (!item) continue;
        armorDurability[slot] = Math.max(0, (armorDurability[slot] || 0) - 1);
        changed = true;
        if (armorDurability[slot] <= 0) {
            armorSlots[slot] = null;
            showNotice(`💥 ${SPECIAL_ITEMS[item].name} đã vỡ!`);
            playSound('break');
        }
    }
    if (changed) { renderArmorSlots(); updateLocalAvatarArmor(); }
}
function renderArmorSlots() {
    const labels = { helmet: ['🪖', 'Mũ'], chestplate: ['🦺', 'Áo'], leggings: ['👖', 'Quần'], boots: ['🥾', 'Giày'] };
    document.querySelectorAll('.armor-slot').forEach(el => {
        const slot = el.dataset.slot;
        const item = armorSlots[slot];
        const icon = el.querySelector('.armor-icon');
        const name = el.querySelector('.armor-name');
        const fill = el.querySelector('.durability-fill');
        const def = item && SPECIAL_ITEMS[item];
        if (icon) icon.innerText = def ? (def.icon || '🛡') : labels[slot][0];
        if (name) name.innerText = def ? def.name : labels[slot][1];
        const max = def ? (def.durability || 100) : 100;
        const cur = def ? (armorDurability[slot] || 0) : 0;
        if (fill) { fill.style.width = def ? `${Math.max(0, Math.round(cur / max * 100))}%` : '0%'; fill.style.background = cur / max < 0.25 ? '#f44336' : '#4CAF50'; }
        el.classList.toggle('has-item', !!def);
    });
}
function showCompassInfo() {
    const dx = 0 - player.position.x, dz = 0 - player.position.z;
    const dist = Math.round(Math.hypot(dx, dz));
    const dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'Đông' : 'Tây') : (dz > 0 ? 'Nam' : 'Bắc');
    showNotice(`🧭 La bàn: điểm hồi sinh ở hướng ${dir}, cách ${dist} block.`);
}
function showClockInfo() {
    const info = getDaylightInfo();
    const hh = Math.floor((dayPhase * 24 + 6) % 24);
    showNotice(`🕐 Đồng hồ: ${hh}:00 — ${info.daylight > 0.5 ? 'ban ngày' : 'ban đêm'} (Ngày ${dayCount}).`);
}
function toggleSpyglass() {
    spyglassZoom = !spyglassZoom;
    camera.fov = spyglassZoom ? 25 : (comfortSettings.fov || 70);
    camera.updateProjectionMatrix();
    showNotice(spyglassZoom ? '🔭 Đang ngắm bằng kính viễn vọng (chuột phải để tắt).' : '🔭 Đã tắt kính viễn vọng.');
}
const VILLAGER_TRADES = [
    { give: ['wheat_item', 20], get: ['emerald', 1], label: '20 Lúa mì → 1 Ngọc lục bảo' },
    { give: ['emerald', 1], get: ['bread', 2], label: '1 Ngọc lục bảo → 2 Bánh mì' },
    { give: ['emerald', 3], get: ['iron_ingot', 2], label: '3 Ngọc lục bảo → 2 Thỏi sắt' },
    { give: ['emerald', 8], get: ['diamond', 1], label: '8 Ngọc lục bảo → 1 Kim cương' },
    { give: ['emerald', 2], get: ['carrot', 4], label: '2 Ngọc lục bảo → 4 Cà rốt' },
    { give: ['emerald', 5], get: ['cookedMeat', 3], label: '5 Ngọc lục bảo → 3 Thịt nướng' },
];
function openVillagerTrade(animal) {
    const rows = VILLAGER_TRADES.map(t => ({
        label: t.label,
        desc: `Có: ${getCraftingMaterialCount(t.give[0])} ${getMaterialDef(t.give[0]).name}`,
        button: 'Đổi',
        enabled: getCraftingMaterialCount(t.give[0]) >= t.give[1],
        onClick: () => {
            craftingMaterials.set(t.give[0], getCraftingMaterialCount(t.give[0]) - t.give[1]);
            addCraftingMaterial(t.get[0], t.get[1]);
            showNotice(`🧑‍🌾 Đã đổi: ${t.label}`);
            playSound('craft');
            closeCrafting();
            openVillagerTrade(animal);
        }
    }));
    openGenericPanel('🧑‍🌾 Dân làng — Trao đổi', 'Dân làng đổi vật phẩm lấy Ngọc lục bảo. Chuột phải vào dân làng để mở lại.', rows);
}
function handleAnimalInteract(animal) {
    if (!animal) return false;
    const t = animal.type;
    
    
    
    const breedFood = BREED_FOOD[t];
    if (breedFood && !selectedTool && !animal.inLove) {
        const has = breedFood === 'rawMeat' || breedFood === 'raw_fish' ? getFoodCount(breedFood) > 0
            : breedFood === 'golden_apple' ? getFoodCount('golden_apple') > 0
            : getCraftingMaterialCount(breedFood) > 0;
        if (has) {
            if (breedFood === 'rawMeat' || breedFood === 'raw_fish' || breedFood === 'golden_apple') addFood(breedFood, -1);
            else craftingMaterials.set(breedFood, getCraftingMaterialCount(breedFood) - 1);
            animal.inLove = 30;
            spawnParticles(animal.group.position.x, animal.group.position.y + 1.5, animal.group.position.z, 6, '#ff6b9d', 1.5, 0.6);
            showNotice(`❤️ ${ANIMAL_TYPES[t].name} đang yêu! Cho con nữa cùng loại ăn để lai giống.`);
            return true;
        }
    }
    if (t === 'villager') { openVillagerTrade(animal); return true; }
    if (t === 'horse') {
        if (selectedTool === 'saddle' && !animal.saddled) {
            animal.saddled = true;
            hotbarSlots[selectedHotbarIndex] = null; selectHotbarSlot(selectedHotbarIndex);
            showNotice('🐴 Đã đeo yên cho ngựa! Chuột phải lần nữa để cưỡi.');
            return true;
        }
        if (animal.saddled) {
            ridingEntity = { kind: 'horse', animal };
            showNotice('🐴 Đang cưỡi ngựa — WASD để lái, Space nhảy, Shift xuống.');
            return true;
        }
        showNotice('🐴 Ngựa hoang — cần Yên ngựa để cưỡi.');
        return true;
    }
    if (t === 'sheep' && selectedTool === 'shears' && !animal.sheared) {
        animal.sheared = true;
        addCraftingMaterial('wool', 1 + Math.floor(Math.random() * 2));
        damageTool('shears');
        showNotice('✂️ Đã cắt lông cừu! (không giết nó)');
        return true;
    }
    if (t === 'cow' && selectedTool === 'bucket') {
        hotbarSlots[selectedHotbarIndex] = 'milk_bucket'; selectHotbarSlot(selectedHotbarIndex);
        showNotice('🥛 Đã vắt sữa bò!');
        return true;
    }
    if (t === 'wolf' && selectedTool === 'bone' && !animal.tamed) {
        if (Math.random() < 0.5) { animal.tamed = true; showNotice('🐺 Chó sói đã thuần! Nó sẽ đi theo bạn.'); }
        else showNotice('🐺 Sói chưa chịu thuần... thử lại.');
        return true;
    }
    if (t === 'cat' && selectedTool === 'raw_fish' && !animal.tamed) {
        animal.tamed = true;
        showNotice('🐱 Mèo đã thuần! Nó sẽ đi theo bạn.');
        return true;
    }
    if (selectedTool === 'lead') {
        animal.leashed = !animal.leashed;
        showNotice(animal.leashed ? '🪢 Đã dắt con vật (nó sẽ đi theo bạn).' : '🪢 Đã tháo dây dắt.');
        return true;
    }
    if (selectedTool === 'name_tag') {
        animal.name = 'Bé ' + (ANIMAL_TYPES[t] ? ANIMAL_TYPES[t].name : t);
        showNotice(`🏷 Đã đặt tên: ${animal.name}`);
        return true;
    }
    return false;
}
function handleToolUse(target, targetType) {
    if (!selectedTool) return false;
    const tool = SPECIAL_ITEMS[selectedTool];
    if (!tool) return false;
    const k = getPosKey(target.x, target.y, target.z);
    
    if (tool.kind === 'hoe') {
        if (targetType === BLOCK_TYPES.DIRT || targetType === BLOCK_TYPES.GRASS || blockFam(targetType) === 'dirt') {
            setBlockInternal(target.x, target.y, target.z, BLOCK_TYPES.FARMLAND);
            damageTool(selectedTool);
            showNotice('🌱 Đã cày thành đất canh tác! Chuột phải lần nữa để gieo hạt.');
            return true;
        }
        if (targetType === BLOCK_TYPES.FARMLAND) {
            const crop = getCraftingMaterialCount('wheat_seeds') > 0 ? 'wheat_seeds'
                : getFoodCount('carrot') > 0 ? 'carrot'
                : getFoodCount('potato') > 0 ? 'potato'
                : getCraftingMaterialCount('beetroot') > 0 ? 'beetroot' : null;
            if (!crop) { showNotice('🌱 Cần có Hạt lúa mì / Cà rốt / Khoai tây trong kho để gieo.'); return true; }
            const above = worldBlocks.get(getPosKey(target.x, target.y + 1, target.z));
            if (above) { showNotice('🌱 Phía trên đất canh tác phải trống.'); return true; }
            const cropBlock = crop === 'wheat_seeds' ? BLOCK_TYPES.WHEAT : crop === 'carrot' ? BLOCK_TYPES.CARROTS : crop === 'potato' ? BLOCK_TYPES.POTATOES : BLOCK_TYPES.BEETROOT;
            if (crop === 'wheat_seeds') craftingMaterials.set('wheat_seeds', getCraftingMaterialCount('wheat_seeds') - 1);
            else addFood(crop, -1);
            setBlockInternal(target.x, target.y + 1, target.z, cropBlock);
            unlockAdvancement('a_seedy_place');
            showNotice(`🌱 Đã gieo ${crop === 'wheat_seeds' ? 'lúa mì' : getMaterialDef(crop).name || crop}! Tưới nước gần đó để cây lớn.`);
            return true;
        }
        return false;
    }
    
    if (tool.kind === 'shears') {
        if (blockFam(targetType) === 'leaves') {
            addCraftingMaterial('leaves', 1);
            removeBlockAt(target.x, target.y, target.z, true);
            damageTool(selectedTool);
            showNotice('✂️ Đã cắt lá!');
            return true;
        }
        if (blockFam(targetType) === 'plant') {
            addCraftingMaterial('wheat_seeds', 1);
            removeBlockAt(target.x, target.y, target.z, true);
            damageTool(selectedTool);
            showNotice('✂️ Đã cắt cỏ, được 1 Hạt lúa mì!');
            return true;
        }
        return false;
    }
    
    if (selectedTool === 'bucket') {
        if (targetType === BLOCK_TYPES.WATER) { removeBlockAt(target.x, target.y, target.z, true); hotbarSlots[selectedHotbarIndex] = 'water_bucket'; selectHotbarSlot(selectedHotbarIndex); showNotice('🪣 Đã múc nước!'); return true; }
        if (targetType === BLOCK_TYPES.LAVA) { removeBlockAt(target.x, target.y, target.z, true); hotbarSlots[selectedHotbarIndex] = 'lava_bucket'; selectHotbarSlot(selectedHotbarIndex); showNotice('🪣 Đã múc dung nham!'); unlockAdvancement('hot_stuff'); return true; }
        return false;
    }
    if (selectedTool === 'water_bucket' || selectedTool === 'lava_bucket') {
        const placeType = selectedTool === 'water_bucket' ? BLOCK_TYPES.WATER : BLOCK_TYPES.LAVA;
        const px = target.x + target.normal.x, py = target.y + target.normal.y, pz = target.z + target.normal.z;
        if (!worldBlocks.has(getPosKey(px, py, pz)) && isInsideWorld(px, py, pz)) {
            addBlock(px, py, pz, placeType, true, false);
            hotbarSlots[selectedHotbarIndex] = 'bucket'; selectHotbarSlot(selectedHotbarIndex);
            showNotice(selectedTool === 'water_bucket' ? '💧 Đã đổ nước!' : '🌋 Đã đổ dung nham!');
            return true;
        }
        return true;
    }
    
    if (tool.kind === 'fishing_rod') {
        if (fishingState) { reelInFishing(); return true; }
        if (targetType === BLOCK_TYPES.WATER) { castFishing(target.x, target.y, target.z); return true; }
        return false;
    }
    
    if (tool.kind === 'boat') {
        if (targetType === BLOCK_TYPES.WATER || worldBlocks.get(getPosKey(target.x + target.normal.x, target.y + target.normal.y, target.z + target.normal.z)) === BLOCK_TYPES.WATER) {
            spawnBoat(target.x + target.normal.x, target.y + target.normal.y + 0.5, target.z + target.normal.z);
            return true;
        }
        showNotice('🚣 Thuyền chỉ thả được xuống nước.');
        return true;
    }
    
    if (tool.kind === 'armor') {
        equipArmor(selectedTool);
        return true;
    }
    return false;
}
function spawnBoat(x, y, z) {
    if (boatState && boatState.mesh) scene.remove(boatState.mesh);
    const geo = new THREE.BoxGeometry(1.4, 0.5, 2.2);
    const mat = new THREE.MeshLambertMaterial({ color: 0x8d6e63 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    boatState = { mesh, x, y, z };
    showNotice('🚣 Thuyền đã thả! Chuột phải vào thuyền để lên, Shift để xuống.');
}
function castFishing(x, y, z) {
    fishingState = { x: x + 0.5, y: y + 0.5, z: z + 0.5, biteAt: performance.now() + 3000 + Math.random() * 5000, bitten: false };
    spawnParticles(x + 0.5, y + 0.5, z + 0.5, 4, '#29b6f6', 1, 0.5);
    playSound('hit');
    showNotice('🎣 Đã thả cần... chờ cá cắn câu!');
}
function reelInFishing() {
    const now = performance.now();
    const fs = fishingState;
    fishingState = null;
    if (!fs) return;
    if (fs.bitten && now - fs.bittenAt < 3000) {
        const roll = Math.random();
        if (roll < 0.7) { addFood('raw_fish', 1); showNotice('🐟 Câu được 1 Cá sống!'); unlockAdvancement('fishy_business'); }
        else if (roll < 0.85) { addFood('pufferfish_item', 1); showNotice('🐡 Câu được Cá nóc! (ăn cẩn thận, có độc)'); }
        else if (roll < 0.95) { addCraftingMaterial('leather', 1); showNotice('🎣 Câu được... 1 Da thuộc (đồ bỏ đi).'); }
        else { addCraftingMaterial('slimeball', 1); showNotice('🎣 Câu được 1 Bóng Slime!'); }
        damageTool('fishing_rod');
        playSound('craft');
    } else {
        showNotice('🎣 Chưa cắn câu — thả cần lại đi.');
    }
    updateHotbarUI();
}
function updateFishing(delta) {
    if (!fishingState) return;
    const now = performance.now();
    if (!fishingState.bitten && now >= fishingState.biteAt) {
        fishingState.bitten = true;
        fishingState.bittenAt = now;
        spawnParticles(fishingState.x, fishingState.y, fishingState.z, 8, '#29b6f6', 1.5, 0.6);
        playSound('hit');
        showNotice('🎣 CẮN CÂU! Bấm chuột phải NGAY để kéo lên!');
    }
    if (fishingState.bitten && now - fishingState.bittenAt > 3000) {
        fishingState = null;
        showNotice('🎣 Cá chạy mất rồi...');
    }
}
function dismountRide() {
    if (!ridingEntity) return;
    ridingEntity = null;
    showNotice('Đã xuống.');
}

function performUse() {
    if (!isLocked || isDead || isUiOpen()) return;

    
    if (selectedTool === 'compass') { showCompassInfo(); return; }
    if (selectedTool === 'clock') { showClockInfo(); return; }
    if (selectedTool === 'spyglass') { toggleSpyglass(); return; }
    
    if (selectedTool === 'fishing_rod' && fishingState) { reelInFishing(); return; }
    
    if (boatState) {
        const bp = new THREE.Vector3(boatState.x, boatState.y, boatState.z);
        if (player.position.distanceTo(bp) < 3) {
            ridingEntity = { kind: 'boat', boat: boatState };
            showNotice('🚣 Đang chèo thuyền — WASD để lái, Shift xuống.');
            return;
        }
    }

    
    
    let useItem = selectedTool;
    if (!useItem && !selectedBlockType && offhandItem) useItem = offhandItem;
    if (useItem && (FOOD_DEFS[useItem] || useItem === 'potion')) { startEating(useItem); return; }

    
    
    const needLiquid = selectedTool === 'bucket' || selectedTool === 'fishing_rod';
    const target = isTouchMode ? getTargetTouch(needLiquid) : getTarget(needLiquid);
    if (target && target.type === 'animal') { handleAnimalInteract(target.animal); return; }
    if (!target || target.type !== 'block') {
        if (selectedBlockType || (typeof offhandItem === 'number')) showNoticeThrottled('🎯 Ngắm vào một block để đặt (tâm ngắm phải chạm block trong tầm 4.5 ô).', 'place-notarget', 3000);
        return;
    }

    const targetType = worldBlocks.get(getPosKey(target.x, target.y, target.z));
    if (targetType === BLOCK_TYPES.CRAFTING_TABLE) {
        openCrafting(true); 
        return;
    }

    if (targetType === BLOCK_TYPES.BED) {
        trySleep(target.x, target.y, target.z);
        return;
    }

    if (targetType === BLOCK_TYPES.CAMPFIRE) {
        showNotice('Lửa trại đang cháy. Đứng gần để nấu thịt sống thành thịt nướng.');
        return;
    }

    
    if (targetType === BLOCK_TYPES.END_PORTAL_FRAME && selectedTool === SPECIAL_ITEMS.eye_of_ender.id) {
        const fk = getPosKey(target.x, target.y, target.z);
        if (endFrameEyes.get(fk)) { showNotice('Khung này đã có mắt rồi.'); return; }
        
        
        if (gameMode === 'survival') {
            if (getCraftingMaterialCount('eye_of_ender') <= 0) { showNotice('Hết Mắt Ender rồi! Chế thêm từ Ngọc Ender + Bột Blaze.'); return; }
            craftingMaterials.set('eye_of_ender', getCraftingMaterialCount('eye_of_ender') - 1);
        }
        endFrameEyes.set(fk, true);
        spawnParticles(target.x, target.y + 0.5, target.z, 10, '#7b1fa2', 2, 0.6);
        showNotice('👁 Mắt Ender đã gắn vào khung!');
        checkEndPortalComplete();
        return;
    }
    if (selectedTool === LIGHTER_ITEM.id && targetType === BLOCK_TYPES.OBSIDIAN) {
        if (tryIgniteNetherPortal(target.x, target.y, target.z)) return;
    }
    const interact = getInteract(targetType);
    if (interact === 'crafting') { openCrafting(); return; }
    if (interact === 'furnace') { openFurnacePanel(); return; }
    if (interact === 'chest') { openChestPanel(target.x, target.y, target.z); return; }
    if (interact === 'enchant') { openEnchantPanel(); return; }
    if (interact === 'anvil') { openAnvilPanel(); return; }
    if (interact === 'stonecutter') { openStonecutterPanel(); return; }
    if (interact === 'bed') { trySleep(target.x, target.y, target.z); return; }
    if (interact === 'door') {
        const k = getPosKey(target.x, target.y, target.z);
        doorState.set(k, !doorState.get(k));
        markChunkDirtyAt(target.x, target.z);
        showNotice(doorState.get(k) ? '🚪 Cửa đã mở.' : '🚪 Cửa đã đóng.');
        return;
    }
    if (interact === 'lever') {
        const k = getPosKey(target.x, target.y, target.z);
        powerState.set(k, !powerState.get(k));
        showNotice(powerState.get(k) ? '🔴 Cần gạt: BẬT (có điện)' : '⚪ Cần gạt: TẮT');
        return;
    }
    if (interact === 'button') {
        const k = getPosKey(target.x, target.y, target.z);
        powerState.set(k, true);
        setTimeout(() => powerState.delete(k), 1000);
        showNotice('🔘 Nút đã nhấn (điện 1 giây)!');
        return;
    }
    if (interact === 'note') {
        const k = getPosKey(target.x, target.y, target.z);
        
        
        
        const n = (noteState.get(k) || 0) + 1;
        noteState.set(k, n % 12);
        playSound('craft');
        showNotice(`🎵 Khối nhạc: nốt ${n % 12}`);
        return;
    }
    if (interact === 'jukebox') {
        
        if (musicTimer) { stopMusicLoop(); showNotice('🎶 Máy hát đã dừng nhạc.'); }
        else { startMusicLoop(); showNotice('🎶 Máy hát đang phát nhạc nền! Bấm lại để dừng.'); }
        return;
    }
    if (interact === 'composter') {
        const fam = blockFam(selectedBlockType);
        if (fam === 'plant' || fam === 'leaves' || fam === 'crop' || fam === 'sapling') {
            addCraftingMaterial('bonemeal', 1);
            showNotice('🌱 Đã ủ thành Bột xương!');
        } else showNotice('🌱 Thùng ủ phân: cầm cây/cỏ/lá rồi chuột phải để ủ thành bột xương.');
        return;
    }
    if (interact === 'brewing') { openGenericPanel('🧪 Giá pha chế', 'Pha thuốc cần Bột Blaze + chai nước.', [{ label: 'Pha thuốc hồi máu (tốn 1 Bột Blaze)', desc: `Bột Blaze: ${getCraftingMaterialCount('blaze_powder')}`, button: 'Pha', enabled: getCraftingMaterialCount('blaze_powder') > 0, onClick: () => { craftingMaterials.set('blaze_powder', getCraftingMaterialCount('blaze_powder') - 1); addCraftingMaterial('potion', 1); unlockAdvancement('local_brewery'); showNotice('🧪 Đã pha Thuốc hồi máu! Ăn bằng phím X khi cần.'); closeCrafting(); } }]); return; }
    if (interact === 'cauldron') { showNotice('🪣 Vạc chứa nước — đứng gần để dập lửa / rửa đồ.'); return; }
    if (interact === 'hopper') { openHopperPanel(target.x, target.y, target.z); return; }
    if (interact === 'beacon') { openBeaconPanel(); return; }
    if (interact === 'spawner') {
        const key = getPosKey(target.x, target.y, target.z);
        const types = ['zombie', 'skeleton', 'spider', 'creeper'];
        const cur = spawnerType.get(key) || 'zombie';
        const next = types[(types.indexOf(cur) + 1) % types.length];
        spawnerType.set(key, next);
        showNotice(`👾 Máy sinh quái: sẽ sinh ${ANIMAL_TYPES[next].name} mỗi 10 giây khi bạn ở gần. (Bấm lại để đổi loại)`);
        return;
    }
    if (interact === 'repeater') {
        const key = getPosKey(target.x, target.y, target.z);
        const d = ((repeaterDelay.get(key) || 1) % 4) + 1;
        repeaterDelay.set(key, d);
        showNotice(`🔁 Bộ lặp đá đỏ: độ trễ ${d} tick (tín hiệu ra phía +X sau ${d * 0.2}s).`);
        return;
    }
    if (interact === 'comparator') {
        const behind = worldBlocks.get(getPosKey(target.x - 1, target.y, target.z));
        const behindStore = behind && blockFam(behind) === 'chest' ? getStoreFor(getPosKey(target.x - 1, target.y, target.z)) : null;
        let total = 0;
        if (behindStore) for (const v of behindStore.values()) total += v;
        showNotice(`⚖️ Bộ so sánh: tín hiệu ${total > 0 ? Math.min(15, Math.ceil(total / 4)) : 0}/15 (đồ trong rương phía sau: ${total} món).`);
        return;
    }
    if (interact === 'target') { showNotice('🎯 Khối mục tiêu: bắn tên/cầu lửa vào nó để cấp điện 1 giây!'); return; }
    if (interact === 'grindstone') { openGrindstonePanel(); return; }
    if (interact === 'workbench') {
        
        
        
        const fam = blockFam(targetType);
        const msg = fam === 'loom' ? '🖼️ Khung cửi: vẽ họa tiết lên cờ — cần có cờ và thuốc nhuộm.'
          : fam === 'smithing' ? '🔨 Bàn rèn: nâng cấp đồ kim cương thành netherite — trong bản này chế thẳng từ thỏi netherite.'
          : fam === 'cartography' ? '🗺️ Bàn vẽ bản đồ: cần có bản đồ và giấy.'
          : fam === 'fletching' ? '🏹 Bàn làm tên: dân làng dùng làm việc (không có giao diện riêng).'
          : fam === 'lectern' ? '📖 Bục đọc sách: cần có sách để đặt lên.'
          : '🛠 Khối này cần bàn chế tạo hoặc vật phẩm chuyên dụng — xem Hướng dẫn (C).';
        showNotice(msg); return;
    }

    
    if (handleToolUse(target, targetType)) return;

    if (selectedTool) {
        if (selectedTool === LIGHTER_ITEM.id) {
            if (igniteTNT(target.x, target.y, target.z)) return;
            if (igniteBlock(target.x, target.y, target.z)) { showNotice('🔥 Đã châm lửa!'); return; }
            
            const nx = target.x + target.normal.x, ny = target.y + target.normal.y, nz = target.z + target.normal.z;
            if (!worldBlocks.has(getPosKey(nx, ny, nz))) {
                for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]]) {
                    if (igniteBlock(nx + dx, ny + dy, nz + dz)) { showNotice('🔥 Đã châm lửa!'); return; }
                }
            }
            playSound('ignite');
            showNotice('Bật lửa chỉ đốt được vật dễ cháy (gỗ, lá, len, sách, TNT...). Đá/quặng không cháy.');
            return;
        }
        
        
        return;
    }

    
    const effectiveBlock = selectedBlockType || (typeof offhandItem === 'number' ? offhandItem : null);
    if (!effectiveBlock) { showNotice('Ô hotbar trống — mở kho (E) để chọn block.'); return; }
    const placeX = target.x + target.normal.x;
    const placeY = target.y + target.normal.y;
    const placeZ = target.z + target.normal.z;

    if (!isInsideWorld(placeX, placeY, placeZ)) return;

    const playerMinX = player.position.x - player.radius;
    const playerMaxX = player.position.x + player.radius;
    const playerMinY = player.position.y - player.height;
    const playerMaxY = player.position.y;
    const playerMinZ = player.position.z - player.radius;
    const playerMaxZ = player.position.z + player.radius;

    const overlapsPlayer = (
        placeX + 0.5 > playerMinX && placeX - 0.5 < playerMaxX &&
        placeY + 0.5 > playerMinY && placeY - 0.5 < playerMaxY &&
        placeZ + 0.5 > playerMinZ && placeZ - 0.5 < playerMaxZ
    );

    if (!overlapsPlayer) {
        addBlock(placeX, placeY, placeZ, effectiveBlock, true, false);
        if (effectiveBlock === offhandItem && !selectedBlockType && gameMode === 'survival' && getBlockCount(effectiveBlock) <= 0) { offhandItem = null; updateOffhandUI(); }
    }
}

document.addEventListener('mousedown', (e) => {
    if (!isLocked || isDead || isUiOpen()) return;
    if (e.target && e.target.closest && e.target.closest('#hotbar, #mobile-controls, #inventory, #crafting, #stats, #players-hud')) return;
    if (e.button === 0) {
        
        
        const t = getTarget();
        if (t && t.type !== 'block') {
            performAttack();
        } else if (t && t.type === 'block') {
            if (selectedTool === LIGHTER_ITEM.id) {
                performAttack();
            } else if (gameMode === 'creative') {
                breakBlockAt(t); 
            } else {
                if (performance.now() < breakCooldownUntil) return;
                warnWrongTool(t);
                isBreaking = true;
                breakingKey = getPosKey(t.x, t.y, t.z);
                breakingProgress = 0;
                swingHeldItem();
            }
        }
    }
    else if (e.button === 2) { isPlacing = true; lastPlaceAt = 0; performUse(); }
    else if (e.button === 1) { e.preventDefault(); pickBlock(); }
});

document.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
        isBreaking = false;
        breakingKey = null;
        breakingProgress = 0;
        updateBreakProgressUI();
    }
    if (e.button === 2) isPlacing = false; 
});

function updateBreakProgressUI() {
    if (!breakProgressFillEl) return;
    breakProgressFillEl.style.width = `${Math.round(breakingProgress * 100)}%`;
    breakProgressEl.style.opacity = isBreaking && breakingProgress > 0 ? '1' : '0';
}

window.addEventListener('contextmenu', e => e.preventDefault());

let lookTouchId = null;
let lookTouchX = 0;
let lookTouchY = 0;

renderer.domElement.addEventListener('touchstart', (e) => {
    if (!isTouchMode || !isLocked || isUiOpen()) return;
    const touch = e.changedTouches[0];
    if (!touch || lookTouchId !== null) return;
    if (touch.clientX < window.innerWidth * 0.25 && touch.clientY > window.innerHeight * 0.5) return;
    lookTouchId = touch.identifier;
    lookTouchX = touch.clientX;
    lookTouchY = touch.clientY;
    e.preventDefault();
}, { passive: false });

renderer.domElement.addEventListener('touchmove', (e) => {
    if (lookTouchId === null || isUiOpen()) return;
    for (const touch of e.changedTouches) {
        if (touch.identifier !== lookTouchId) continue;
        const dx = touch.clientX - lookTouchX;
        const dy = touch.clientY - lookTouchY;
        lookTouchX = touch.clientX;
        lookTouchY = touch.clientY;
        applyLookDelta(dx, dy, 0.0045);
    }
    e.preventDefault();
}, { passive: false });

function endLookTouch(e) {
    for (const touch of e.changedTouches) {
        if (touch.identifier === lookTouchId) {
            lookTouchId = null;
            break;
        }
    }
}
renderer.domElement.addEventListener('touchend', endLookTouch);
renderer.domElement.addEventListener('touchcancel', endLookTouch);


function blockAt(x, y, z) {
    return worldBlocks.get(getPosKey(Math.round(x), Math.round(y), Math.round(z))) || 0;
}
function playerLiquidState() {
    const feet = blockAt(player.position.x, player.position.y - PLAYER_HEIGHT + 0.3, player.position.z);
    const head = blockAt(player.position.x, player.position.y - 0.2, player.position.z);
    return {
        inWater: feet === BLOCK_TYPES.WATER || head === BLOCK_TYPES.WATER,
        headInWater: head === BLOCK_TYPES.WATER,
        inLava: feet === BLOCK_TYPES.LAVA || head === BLOCK_TYPES.LAVA,
        headInLava: head === BLOCK_TYPES.LAVA
    };
}
let lavaHurtTimer = 0;

function checkVoxelCollision(pos) {
    
    
    
    
    const minX = Math.floor(pos.x - player.radius);
    const maxX = Math.ceil(pos.x + player.radius) - 1;
    const minY = Math.floor(pos.y - player.height);
    const maxY = Math.ceil(pos.y) - 1;
    const minZ = Math.floor(pos.z - player.radius);
    const maxZ = Math.ceil(pos.z + player.radius) - 1;

    for (let x = minX; x <= maxX; x++) {
        for (let y = minY; y <= maxY; y++) {
            for (let z = minZ; z <= maxZ; z++) {
                if (isSolidAt(x, y, z)) {
                    return true;
                }
            }
        }
    }
    return false;
}





function findFreeSpotNear(pos, maxDist) {
    const free = (x, y, z) => {
        const p = new THREE.Vector3(x, y, z);
        return checkVoxelCollision(p) ? null : p;
    };
    
    for (let dy = 1; dy <= maxDist; dy++) {
        const p = free(pos.x, pos.y + dy, pos.z);
        if (p) return p;
    }
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]];
    for (let d = 1; d <= maxDist; d++) for (const [dx, dy, dz] of dirs) {
        const p = free(pos.x + dx * d, pos.y + dy * d, pos.z + dz * d);
        if (p) return p;
    }
    return null;
}




function landSafelyAt(x, y, z) {
    const p = new THREE.Vector3(x, y, z);
    if (!checkVoxelCollision(p)) return p;
    for (let dy = 1; dy <= MAX_WORLD_HEIGHT; dy++) {
        p.y = y + dy;
        if (p.y > MAX_WORLD_HEIGHT) break;
        if (!checkVoxelCollision(p)) return p;
    }
    for (let dy = -1; dy >= -MAX_WORLD_HEIGHT; dy--) {
        p.y = y + dy;
        if (p.y < 1) break;
        if (!checkVoxelCollision(p)) return p;
    }
    return findFreeSpotNear(new THREE.Vector3(x, y, z), 8) || new THREE.Vector3(x, y, z);
}



function applyPendingSafeLand() {
    if (!pendingSafeLand || !gameStarted) return;
    
    if (Math.hypot(player.position.x - pendingSafeLand.x, player.position.z - pendingSafeLand.z) > 2) { pendingSafeLand = null; return; }
    const ck = getChunkKeyForBlock(Math.round(pendingSafeLand.x), Math.round(pendingSafeLand.z));
    if (!chunks.has(ck)) return;
    player.position.copy(landSafelyAt(pendingSafeLand.x, pendingSafeLand.y, pendingSafeLand.z));
    player.velocity.set(0, 0, 0);
    
    
    lastStepPos.x = player.position.x; lastStepPos.z = player.position.z;
    camera.position.copy(player.position);
    pendingSafeLand = null;
    flushMoveNow();
}
function unstuckPlayer(silent = false) {
    if (!checkVoxelCollision(player.position)) {
        if (!silent) showNotice('✅ Bạn không bị kẹt trong block.');
        return false;
    }
    const spot = findFreeSpotNear(player.position, 8);
    if (spot) {
        player.position.copy(spot);
        player.velocity.set(0, 0, 0);
        lastStepPos.x = player.position.x; lastStepPos.z = player.position.z;
        player.onGround = false;
        camera.position.copy(player.position);
        if (!silent) showNotice('🆘 Đã đẩy bạn ra khỏi chỗ kẹt!');
        return true;
    }
    
    
    for (let r = 0; r <= 3; r++) {
        for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
            if (r > 0 && Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
            const bx = Math.round(player.position.x) + dx, bz = Math.round(player.position.z) + dz;
            let y = Math.floor(player.position.y);
            while (y < MAX_WORLD_HEIGHT) {
                if (!isSolidAt(bx, y, bz) && !isSolidAt(bx, y + 1, bz)) break;
                y++;
            }
            if (y >= MAX_WORLD_HEIGHT) continue;
            const p = new THREE.Vector3(bx + 0.5, y + 1.2, bz + 0.5);
            if (checkVoxelCollision(p)) continue;
            player.position.copy(p);
            player.velocity.set(0, 0, 0);
            lastStepPos.x = player.position.x; lastStepPos.z = player.position.z;
            player.onGround = false;
            camera.position.copy(player.position);
            if (!silent) showNotice('🆘 Đã đưa bạn lên mặt đất phía trên!');
            return true;
        }
    }
    if (!silent) showNotice('⛔ Không tìm được chỗ trống để thoát kẹt — thử /kill để hồi sinh.');
    return false;
}

function clampToWorld() {
    player.position.x = Math.max(-TRAVEL_LIMIT, Math.min(TRAVEL_LIMIT, player.position.x));
    player.position.z = Math.max(-TRAVEL_LIMIT, Math.min(TRAVEL_LIMIT, player.position.z));
    if (player.position.y < -20) {
        
        
        if (!isDead) damageLocalPlayer(999, 'Hư không', true);
        player.position.y = -19;
        player.velocity.set(0, 0, 0);
    }
}

function updateWalk(subDelta) {
    
    if (ridingEntity) {
        const camYaw = euler.y;
        const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
        const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
        const moveDir = new THREE.Vector3();
        if (keyDown('forward')) moveDir.z -= 1;
        if (keyDown('back')) moveDir.z += 1;
        if (keyDown('left')) moveDir.x -= 1;
        if (keyDown('right')) moveDir.x += 1;
        moveDir.normalize();
        const speed = ridingEntity.kind === 'horse' ? 8 : 6;
        const vx = (forward.x * -moveDir.z + right.x * moveDir.x) * speed;
        const vz = (forward.z * -moveDir.z + right.z * moveDir.x) * speed;
        if (ridingEntity.kind === 'horse') {
            const a = ridingEntity.animal;
            a.group.position.x += vx * subDelta;
            a.group.position.z += vz * subDelta;
            const g = getGroundBelow(a.group.position.x, a.group.position.z, a.group.position.y);
            if (g) a.group.position.y += (g.y - a.group.position.y) * Math.min(1, subDelta * 8);
            player.position.set(a.group.position.x, a.group.position.y + 1.6, a.group.position.z);
            if (keyDown('jump') && player.onGround) { a.group.position.y += 1; player.velocity.y = JUMP_FORCE; }
        } else {
            const b = ridingEntity.boat;
            b.x += vx * subDelta;
            b.z += vz * subDelta;
            b.y = WATER_LEVEL + 0.4;
            b.mesh.position.set(b.x, b.y, b.z);
            player.position.set(b.x, b.y + 0.6, b.z);
        }
        player.velocity.set(0, 0, 0);
        if (keyDown('sneak')) dismountRide();
        return;
    }
    const camYaw = euler.y;
    const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
    const liquid = playerLiquidState();
    const feetBlock = blockAt(player.position.x, player.position.y - PLAYER_HEIGHT + 0.2, player.position.z);
    const groundBlock = blockAt(player.position.x, player.position.y - PLAYER_HEIGHT - 0.1, player.position.z);
    
    
    const wantSprint = (keyDown('sprint') || sprintToggle) && (gameMode !== 'survival' || hunger > 6);
    isSneaking = !isFlying && keyDown('sneak') && player.onGround;
    let moveSpeed = (wantSprint ? SPRINT_SPEED : WALK_SPEED) * (liquid.inWater ? 0.55 : 1);
    if (beaconBuff && beaconBuff.effect === 'speed' && performance.now() < beaconBuff.until) moveSpeed *= 1.2;
    if (isSneaking) moveSpeed *= 0.5;
    if (feetBlock === BLOCK_TYPES.SOUL_SAND) moveSpeed *= 0.6;
    if (feetBlock === BLOCK_TYPES.HONEY_BLOCK) moveSpeed *= 0.5;
    if (feetBlock === BLOCK_TYPES.CACTUS || feetBlock === BLOCK_TYPES.MAGMA_BLOCK) {
        lavaHurtTimer += subDelta;
        if (lavaHurtTimer >= 1) { lavaHurtTimer = 0; damageLocalPlayer(1, feetBlock === BLOCK_TYPES.CACTUS ? 'Xương rồng' : 'Magma'); }
    }
    if (groundBlock === BLOCK_TYPES.SLIME_BLOCK && player.velocity.y < -4) { player.velocity.y = 9; playSound('jump'); }
    const friction = (groundBlock === BLOCK_TYPES.ICE || blockFam(groundBlock) === 'ice') ? 3 : 15;
    const moveDir = new THREE.Vector3();

    if (keyDown('forward')) moveDir.z -= 1;
    if (keyDown('back')) moveDir.z += 1;
    if (keyDown('left')) moveDir.x -= 1;
    if (keyDown('right')) moveDir.x += 1;
    moveDir.normalize();

    const targetVelocityX = (forward.x * -moveDir.z + right.x * moveDir.x) * moveSpeed;
    const targetVelocityZ = (forward.z * -moveDir.z + right.z * moveDir.x) * moveSpeed;

    player.velocity.x += (targetVelocityX - player.velocity.x) * friction * subDelta;
    player.velocity.z += (targetVelocityZ - player.velocity.z) * friction * subDelta;

    if (liquid.inWater) {
        
        player.velocity.y -= GRAVITY * 0.22 * subDelta;
        if (keyDown('jump')) player.velocity.y = Math.min(4.2, player.velocity.y + 26 * subDelta);
        if (keyDown('sneak')) player.velocity.y = Math.max(-3.5, player.velocity.y - 20 * subDelta);
        if (player.velocity.y < -3.5) player.velocity.y = -3.5;
    } else {
        if (keyDown('jump') && player.onGround) {
            player.velocity.y = JUMP_FORCE * ((beaconBuff && beaconBuff.effect === 'jump' && performance.now() < beaconBuff.until) ? 1.3 : 1);
            player.onGround = false;
            if (gameMode === 'survival') hunger = Math.max(0, hunger - 0.0125); 
            playSound('jump');
        }

        player.velocity.y -= GRAVITY * subDelta;
        if (player.velocity.y < -30) player.velocity.y = -30;
    }

    if (liquid.inLava) {
        lavaHurtTimer += subDelta;
        if (lavaHurtTimer >= 1) {
            lavaHurtTimer = 0;
            damageLocalPlayer(4, 'Dung nham'); 
            fireTimer = 15; 
        }
    }

    const newPosX = player.position.clone();
    newPosX.x += player.velocity.x * subDelta;
    if (!checkVoxelCollision(newPosX)) {
        
        if (isSneaking && player.onGround && !hasGroundWithin(newPosX.x, player.position.z, player.position.y - PLAYER_HEIGHT)) {
            player.velocity.x = 0;
        } else player.position.x = newPosX.x;
    } else {
        player.velocity.x = 0;
    }

    const newPosZ = player.position.clone();
    newPosZ.z += player.velocity.z * subDelta;
    if (!checkVoxelCollision(newPosZ)) {
        if (isSneaking && player.onGround && !hasGroundWithin(player.position.x, newPosZ.z, player.position.y - PLAYER_HEIGHT)) {
            player.velocity.z = 0;
        } else player.position.z = newPosZ.z;
    } else {
        player.velocity.z = 0;
    }
    
    if (gameSettings.autoJump && isTouchMode && player.onGround &&
        (targetVelocityX !== 0 || targetVelocityZ !== 0) &&
        ((targetVelocityX !== 0 && player.velocity.x === 0) || (targetVelocityZ !== 0 && player.velocity.z === 0))) {
        player.velocity.y = JUMP_FORCE;
        player.onGround = false;
    }

    
    if (!player.onGround && player.velocity.y < -1 && fallStartY === null && !liquid.inWater) {
        fallStartY = player.position.y;
    }
    const newPosY = player.position.clone();
    newPosY.y += player.velocity.y * subDelta;
    if (!checkVoxelCollision(newPosY)) {
        player.position.y = newPosY.y;
        player.onGround = false;
    } else {
        if (player.velocity.y < 0) {
            player.onGround = true;
            if (fallStartY !== null) {
                const fallDist = fallStartY - player.position.y;
                fallStartY = null;
                if (gameMode === 'survival' && !isFlying && fallDist > 3.5) {
                    
                    
                    
                    
                    
                    let dmg = Math.floor(fallDist - 3 + 0.25);
                    if (liquid.inWater) dmg = 0;                       
                    else if (groundBlock === BLOCK_TYPES.SLIME_BLOCK) dmg = 0; 
                    else if (groundBlock === BLOCK_TYPES.HONEY_BLOCK) dmg = Math.floor(dmg * 0.2);
                    if (dmg > 0) damageLocalPlayer(Math.min(20, dmg), 'Ngã từ trên cao');
                }
            }
        } else {
            fallStartY = null;
        }
        player.velocity.y = 0;
    }
}

function updateFly(delta) {
    const camYaw = euler.y;
    const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
    const flySpeed = (keyDown('sprint') || sprintToggle) ? FLY_SPEED * 1.5 : FLY_SPEED;
    const moveDir = new THREE.Vector3();

    if (keyDown('forward')) moveDir.z -= 1;
    if (keyDown('back')) moveDir.z += 1;
    if (keyDown('left')) moveDir.x -= 1;
    if (keyDown('right')) moveDir.x += 1;
    moveDir.normalize();

    const targetVelX = (forward.x * -moveDir.z + right.x * moveDir.x) * flySpeed;
    const targetVelZ = (forward.z * -moveDir.z + right.z * moveDir.x) * flySpeed;

    let targetVelY = 0;
    if (keyDown('jump')) targetVelY += flySpeed;
    if (keyDown('sneak')) targetVelY -= flySpeed;

    player.velocity.x += (targetVelX - player.velocity.x) * 12 * delta;
    player.velocity.z += (targetVelZ - player.velocity.z) * 12 * delta;
    player.velocity.y += (targetVelY - player.velocity.y) * 12 * delta;

    
    
    const maxV = Math.max(Math.abs(player.velocity.x), Math.abs(player.velocity.y), Math.abs(player.velocity.z), 1);
    const steps = Math.min(8, Math.max(1, Math.ceil((maxV * delta) / 0.25)));
    const sd = delta / steps;
    for (let i = 0; i < steps; i++) {
        const nx = player.position.clone(); nx.x += player.velocity.x * sd;
        if (!checkVoxelCollision(nx)) player.position.x = nx.x; else player.velocity.x = 0;
        const nz = player.position.clone(); nz.z += player.velocity.z * sd;
        if (!checkVoxelCollision(nz)) player.position.z = nz.z; else player.velocity.z = 0;
        const ny = player.position.clone(); ny.y += player.velocity.y * sd;
        if (!checkVoxelCollision(ny)) player.position.y = ny.y; else player.velocity.y = 0;
    }
    player.onGround = false;

    if (player.position.y > MAX_WORLD_HEIGHT + 40) {
        player.position.y = MAX_WORLD_HEIGHT + 40;
        player.velocity.y = 0;
    }
}

function updatePhysics(delta) {
    if (delta > 0.05) delta = 0.05;
    if (isDead) return;
    applyPendingSafeLand(); 

    if (isFlying) {
        updateFly(delta);
    } else {
        const maxSpeed = Math.max(
            Math.abs(player.velocity.x),
            Math.abs(player.velocity.y),
            Math.abs(player.velocity.z),
            WALK_SPEED
        );
        const steps = Math.min(8, Math.max(1, Math.ceil((maxSpeed * delta) / 0.25)));
        const subDelta = delta / steps;
        for (let i = 0; i < steps; i++) {
            updateWalk(subDelta);
        }
    }

    clampToWorld();
    
    
    if (checkVoxelCollision(player.position)) unstuckPlayer(true);
    
    
    
    
    if (armorSlots.chestplate === 'elytra' && player.velocity.y < -3 && !player.onGround) {
        player.velocity.y = -3;
        const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
        player.velocity.x += fwd.x * 2 * delta;
        player.velocity.z += fwd.z * 2 * delta;
        
        elytraGlideTime += delta;
        if (elytraGlideTime >= 1) {
            elytraGlideTime -= 1;
            armorDurability.chestplate = Math.max(0, (armorDurability.chestplate || 0) - 1);
            if (armorDurability.chestplate <= 0) {
                armorSlots.chestplate = null;
                showNotice('💥 Elytra đã vỡ!');
                playSound('break');
                renderArmorSlots(); updateLocalAvatarArmor();
            } else renderArmorSlots();
        }
    } else elytraGlideTime = 0;
    camera.position.copy(player.position);
    if (isSneaking) camera.position.y -= 0.35; 
    applyPerspective();
}


const inventoryEl = document.getElementById('inventory');
const inventoryGridEl = document.getElementById('inventory-grid');
const btnInventoryClose = document.getElementById('inventory-close');
const btnInventoryMobile = document.getElementById('btn-inventory');
const hotbarEl = document.getElementById('hotbar');
const craftingEl = document.getElementById('crafting');
const craftingGridEl = document.getElementById('crafting-grid');
const btnCraftingClose = document.getElementById('crafting-close');
const craftingHintEl = document.getElementById('crafting-hint');

const craftingMaterials = new Map();
const unlockedCraftables = new Set();
let inventoryListenersBound = false;

const MATERIAL_DEFS = {
    coal: { name: 'Than', color: '#1a1a1a', icon: 'C' }, diamond: { name: 'Kim cương', color: '#4dd0e1', icon: 'D' },
    redstone_dust: { name: 'Bụi đá đỏ', color: '#e53935', icon: 'R' }, lapis: { name: 'Lưu ly', color: '#1e88e5', icon: 'L' },
    quartz: { name: 'Thạch anh', color: '#e8e0d0', icon: 'Q' }, iron_ingot: { name: 'Thỏi sắt', color: '#d8d8d8', icon: 'Fe' },
    gold_ingot: { name: 'Thỏi vàng', color: '#ffd54f', icon: 'Au' }, raw_iron: { name: 'Sắt thô', color: '#d8b98a', icon: 'Fe' },
    raw_gold: { name: 'Vàng thô', color: '#ffd54f', icon: 'Au' }, raw_copper: { name: 'Đồng thô', color: '#b87333', icon: 'Cu' },
    copper_ingot: { name: 'Thỏi đồng', color: '#b87333', icon: 'Cu' }, flint: { name: 'Đá lửa', color: '#616161', icon: 'Fl' },
    bonemeal: { name: 'Bột xương', color: '#f5f5f5', icon: 'Bo' }, bone: { name: 'Xương', color: '#f5f5f5', icon: 'Bo' },
    arrow: { name: 'Mũi tên', color: '#8d6e63', icon: 'Ar' }, string: { name: 'Sợi dây', color: '#f5f5f5', icon: 'St' },
    blaze_rod: { name: 'Gậy Blaze', color: '#ff8a3d', icon: 'BR' }, blaze_powder: { name: 'Bột Blaze', color: '#ffb300', icon: 'BP' },
    ender_pearl: { name: 'Ngọc Ender', color: '#7b1fa2', icon: 'EP' }, eye_of_ender: { name: 'Mắt Ender', color: '#7b1fa2', icon: 'EE' }, ghast_tear: { name: 'Nước mắt Ghast', color: '#f5f5f5', icon: 'GT' },
    gold_nugget: { name: 'Vảy vàng', color: '#ffd54f', icon: 'GN' }, sapling: { name: 'Cây non', color: '#4caf50', icon: 'Sa' },
    wheat_item: { name: 'Lúa mì', color: '#e6c34a', icon: 'Wh' }, carrot: { name: 'Cà rốt', color: '#e67e22', icon: 'Ca' },
    potato: { name: 'Khoai tây', color: '#d7ccc8', icon: 'Po' }, beetroot: { name: 'Củ dền', color: '#ad1457', icon: 'Be' },
    sugar_cane: { name: 'Mía', color: '#9ccc65', icon: 'Su' },
    potion: { name: 'Thuốc', color: '#e53935', icon: 'Po' },
    emerald: { name: 'Ngọc lục bảo', color: '#2ecc71', icon: 'Em' }, netherite_ingot: { name: 'Thỏi netherite', color: '#4a4a4a', icon: 'Nt' }, netherite_scrap: { name: 'Mảnh netherite', color: '#5d4037', icon: 'Ns' },
    stick: { name: 'Gậy', color: '#8d6e63', icon: 'St' },
    gunpowder: { name: 'Thuốc súng', color: '#9e9e9e', icon: 'Gu' },
    feather: { name: 'Lông vũ', color: '#f5f5f5', icon: 'Fe' },
    leather: { name: 'Da thuộc', color: '#a67c52', icon: 'Le' },
    slimeball: { name: 'Bóng Slime', color: '#7ed957', icon: 'Sl' },
    spider_eye: { name: 'Mắt nhện', color: '#8e24aa', icon: 'SE' },
    magma_cream: { name: 'Kem Magma', color: '#ff8a65', icon: 'MC' },
    fermented_spider_eye: { name: 'Mắt nhện lên men', color: '#6a1b9a', icon: 'FS' },
    sugar: { name: 'Đường', color: '#ffffff', icon: 'Su' },
    wheat_seeds: { name: 'Hạt lúa mì', color: '#c0ca33', icon: 'WS' },
    ink_sac: { name: 'Túi mực', color: '#212121', icon: 'In' },
    glow_ink_sac: { name: 'Túi mực phát sáng', color: '#00e5ff', icon: 'GI' },
    prismarine_shard: { name: 'Mảnh Prismarine', color: '#4dd0e1', icon: 'PS' },
    phantom_membrane: { name: 'Màng Phantom', color: '#b39ddb', icon: 'PM' },
    dragon_breath: { name: 'Hơi thở rồng', color: '#ce93d8', icon: 'DB' },
    nether_star: { name: 'Sao Nether', color: '#e1f5fe', icon: 'NS' },
    echo_shard: { name: 'Mảnh Echo', color: '#4a148c', icon: 'EC' },
    nautilus_shell: { name: 'Vỏ ốc Nautilus', color: '#ffe0b2', icon: 'Na' },
    amethyst_shard: { name: 'Mảnh thạch anh tím', color: '#b388eb', icon: 'Am' },
    bone_meal: { name: 'Bột xương', color: '#fffde7', icon: 'BM' }
};
function getMaterialDef(type) {
    if (typeof type === 'string') return MATERIAL_DEFS[type] || { name: String(type), color: '#cccccc', icon: '?' };
    return BLOCK_DEFS[type] || BLOCK_DEFS[BLOCK_TYPES.STONE];
}




const SMELT_RECIPES = { raw_iron: 'iron_ingot', raw_gold: 'gold_ingot', 7: 8, 81: 'netherite_scrap', [BLOCK_TYPES.COBBLESTONE]: BLOCK_TYPES.STONE }; 
for (const [key, id] of Object.entries(BLOCK_TYPES)) {
    if (blockFam(id) !== 'ore') continue;
    if (key.includes('IRON')) SMELT_RECIPES[id] = 'iron_ingot';
    else if (key.includes('GOLD')) SMELT_RECIPES[id] = 'gold_ingot';
    else if (key.includes('COPPER')) SMELT_RECIPES[id] = 'copper_ingot';
    else if (key.includes('DIAMOND')) SMELT_RECIPES[id] = 'diamond';
    else if (key.includes('COAL')) SMELT_RECIPES[id] = 'coal';
    else if (key.includes('LAPIS')) SMELT_RECIPES[id] = 'lapis';
    else if (key.includes('REDSTONE')) SMELT_RECIPES[id] = 'redstone_dust';
    else if (key.includes('QUARTZ')) SMELT_RECIPES[id] = 'quartz';
    else if (key.includes('EMERALD')) SMELT_RECIPES[id] = 'emerald';
}


function getToolTier() {
    return getToolTierInfo(selectedTool).tier;
}
function getDropForBlock(type, tool, posKey) {
    const info = getToolTierInfo(tool);
    const tier = info.tier;
    const isPick = info.kind === 'pickaxe';
    
    
    const fam = blockFam(type);
    
    
    if (type === BLOCK_TYPES.STONE) return { item: BLOCK_TYPES.COBBLESTONE, count: 1 };
    if (type === BLOCK_TYPES.COBBLESTONE || type === BLOCK_TYPES.MOSSY_COBBLESTONE) return { item: BLOCK_TYPES.COBBLESTONE, count: 1 };
    if (type === BLOCK_TYPES.DEEPSLATE) return { item: BLOCK_TYPES.COBBLESTONE, count: 1 };
    if (fam === 'crop') {
        
        
        if (posKey && grownCrops.has(posKey)) {
            if (type === BLOCK_TYPES.WHEAT) return { item: 'wheat_item', count: 2 };
            if (type === BLOCK_TYPES.CARROTS) return { item: 'carrot', count: 2 };
            if (type === BLOCK_TYPES.POTATOES) return { item: 'potato', count: 2 };
            if (type === BLOCK_TYPES.BEETROOT) return { item: 'beetroot', count: 2 };
            if (type === BLOCK_TYPES.SUGAR_CANE) return { item: 'sugar_cane', count: 2 };
            if (type === BLOCK_TYPES.MELON_STEM) return { item: BLOCK_TYPES.MELON, count: 1 };
            if (type === BLOCK_TYPES.PUMPKIN_STEM) return { item: BLOCK_TYPES.PUMPKIN, count: 1 };
        }
        return { item: type, count: 1 };
    }
    if (type === BLOCK_TYPES.DIAMOND_ORE) return (isPick && tier >= 2) ? { item: 'diamond', count: 1 } : null;
    if (type === BLOCK_TYPES.OBSIDIAN || type === BLOCK_TYPES.ANCIENT_DEBRIS) return (isPick && tier >= 3) ? { item: type, count: 1 } : null;
    if (type === BLOCK_TYPES.GOLD_ORE) return (isPick && tier >= 2) ? { item: 'raw_gold', count: 1 } : null;
    if (type === BLOCK_TYPES.COPPER_ORE) return (isPick && tier >= 1) ? { item: 'raw_copper', count: 1 } : null;
    if (type === BLOCK_TYPES.IRON_ORE) return (isPick && tier >= 1) ? { item: 'raw_iron', count: 1 } : null; 
    if (type === BLOCK_TYPES.COAL_ORE) return isPick ? { item: 'coal', count: 1 } : null;
    if (type === BLOCK_TYPES.LAPIS_ORE) return (isPick && tier >= 1) ? { item: 'lapis', count: 1 } : null;
    if (type === BLOCK_TYPES.REDSTONE_ORE) return (isPick && tier >= 2) ? { item: 'redstone_dust', count: 1 } : null;
    if (type === BLOCK_TYPES.NETHER_QUARTZ_ORE) return isPick ? { item: 'quartz', count: 1 } : null;
    if (type === BLOCK_TYPES.EMERALD_ORE) return (isPick && tier >= 2) ? { item: 'emerald', count: 1 } : null;
    if (type === BLOCK_TYPES.GRASS) return { item: BLOCK_TYPES.DIRT, count: 1 };
    if (type === BLOCK_TYPES.GRAVEL) return Math.random() < 0.1 ? { item: 'flint', count: 1 } : { item: type, count: 1 }; 
    if (fam === 'leaves') return Math.random() < 0.05 ? { item: 'sapling', count: 1 } : null; 
    if (fam === 'ore') return isPick ? { item: type, count: 1 } : null; 
    if (fam === 'stone' || fam === 'metal') return { item: type, count: 1 }; 
    return { item: type, count: 1 };
}

const doorState = new Map(), powerState = new Map(), chestStore = new Map(), toolEnchants = new Map();
const noteState = new Map(); 
const grownCrops = new Set(); 
let lastPlateKey = null; 
const growthTimers = new Map();
let redstoneTimer = 0, flowTimer = 0, growthTimer = 0, lightTimer = 0;
const dynamicLights = [];
function setBlockInternal(x, y, z, type) {
    const chunk = chunks.get(getChunkKeyForBlock(x, z));
    if (!chunk) return false;
    const key = getPosKey(x, y, z);
    if (type === 0) { chunk.blocks.delete(key); worldBlocks.delete(key); }
    else { chunk.blocks.set(key, type); worldBlocks.set(key, type); }
    markChunkDirtyAt(x, z);
    return true;
}


let furnaceFuelLeft = 0;
function smeltOne(input) {
    const out = SMELT_RECIPES[input];
    if (!out) return null;
    const fuelOk = furnaceFuelLeft > 0 || getCraftingMaterialCount('coal') > 0 || getCraftingMaterialCount(BLOCK_TYPES.WOOD) > 0;
    if (!fuelOk) { showNotice('Lò cần nhiên liệu (than hoặc gỗ)!'); return null; }
    if (getCraftingMaterialCount(input) <= 0) { showNotice('Không có nguyên liệu để nung!'); return null; }
    if (furnaceFuelLeft <= 0) {
        if (getCraftingMaterialCount('coal') > 0) { craftingMaterials.set('coal', getCraftingMaterialCount('coal') - 1); furnaceFuelLeft += 8; }
        else { craftingMaterials.set(BLOCK_TYPES.WOOD, getCraftingMaterialCount(BLOCK_TYPES.WOOD) - 1); furnaceFuelLeft += 1; }
    }
    furnaceFuelLeft -= 1;
    craftingMaterials.set(input, getCraftingMaterialCount(input) - 1);
    addCraftingMaterial(out, 1);
    if (out === 'iron_ingot') unlockAdvancement('acquire_hardware');
    playSound('cook');
    return out;
}
function openGenericPanel(title, hint, actions) {
    
    
    if (isDead || inventoryOpen || adminOpen || chatOpen) return;
    craftingOpen = true; genericPanelOpen = true; lookTouchId = null; clearKeys();
    
    
    const ct = document.getElementById('crafting-title'); if (ct) ct.innerText = title;
    const cs = document.getElementById('crafting-search'); if (cs) cs.style.display = 'none';
    exitPointerLockQuiet();
    if (craftingEl) craftingEl.classList.add('open');
    if (craftingHintEl) craftingHintEl.innerText = hint;
    if (!craftingGridEl) return;
    craftingGridEl.innerHTML = '';
    const h = document.createElement('div');
    h.className = 'recipe-card'; h.innerHTML = `<div class="recipe-info"><div class="recipe-name">${title}</div></div>`;
    craftingGridEl.appendChild(h);
    for (const a of actions) {
        const card = document.createElement('div');
        card.className = 'recipe-card';
        card.innerHTML = `<div class="recipe-info"><div class="recipe-name">${a.label}</div><div class="recipe-ingredients">${a.desc || ''}</div></div><button class="recipe-craft">${a.button || 'Dùng'}</button>`;
        const btn = card.querySelector('.recipe-craft');
        if (a.enabled === false) btn.disabled = true;
        btn.addEventListener('click', (e) => { e.stopPropagation(); a.onClick(); if (a.keepOpen) openGenericPanelRefresh(); });
        craftingGridEl.appendChild(card);
    }
    playSound('inventory');
}
function openGenericPanelRefresh() {  }
function openFurnacePanel() {
    
    
    const inputs = Object.keys(SMELT_RECIPES)
        .map(k => /^\d+$/.test(k) ? Number(k) : k)
        .filter(t => getCraftingMaterialCount(t) > 0);
    const acts = inputs.map(t => ({ label: `Nung ${getMaterialDef(t).name} → ${getMaterialDef(SMELT_RECIPES[t]).name}`,
        desc: `Có ${getCraftingMaterialCount(t)} · Nhiên liệu còn ${furnaceFuelLeft} lần nung (than ${getCraftingMaterialCount('coal')}, gỗ ${getCraftingMaterialCount(BLOCK_TYPES.WOOD)})`,
        button: 'Nung', keepOpen: false,
        onClick: () => { const o = smeltOne(t); if (o) { showNotice(`Đã nung thành ${getMaterialDef(o).name}!`); closeCrafting(); } } }));
    if (!acts.length) acts.push({ label: 'Chưa có quặng/cát để nung', desc: 'Đào quặng (than/sắt/vàng/kim cương) rồi quay lại.', button: 'OK', onClick: () => closeCrafting() });
    openGenericPanel('🔥 Lò nung', 'Nung quặng thành thỏi, cát thành kính. Cần than hoặc gỗ làm nhiên liệu.', acts);
}

let beaconBuff = null; 
let beaconRegenAcc = 0;
const spawnerType = new Map(); 
const spawnerCooldown = new Map(); 
const repeaterDelay = new Map(); 
function getStoreFor(posKey) {
    if (!chestStore.has(posKey)) chestStore.set(posKey, new Map());
    return chestStore.get(posKey);
}
function openHopperPanel(hx, hy, hz) {
    const key = getPosKey(hx, hy, hz);
    const store = getStoreFor(key);
    const acts = [];
    for (const [k, v] of store) {
        if (v <= 0) continue;
        acts.push({ label: `${getMaterialDef(k).name}: ${v} trong phễu`, desc: 'Phễu hút đồ rơi phía trên, chuyển xuống rương bên dưới.', button: 'Lấy 1',
            onClick: () => { store.set(k, store.get(k) - 1); addCraftingMaterial(k, 1); showNotice(`Đã lấy 1 ${getMaterialDef(k).name} từ phễu.`); closeCrafting(); } });
    }
    if (!acts.length) acts.push({ label: 'Phễu trống — thả đồ rơi lên trên phễu để nó hút vào', button: 'OK', onClick: () => closeCrafting() });
    openGenericPanel('⬇️ Phễu (Hopper)', 'Phễu hút vật phẩm rơi phía trên và chuyển xuống rương bên dưới, 1 món/giây.', acts);
}
function openBeaconPanel() {
    const effects = [
        { id: 'speed', name: 'Tốc độ', desc: 'Chạy nhanh hơn 20% trong 60 giây.' },
        { id: 'jump', name: 'Nhảy cao', desc: 'Nhảy cao hơn 30% trong 60 giây.' },
        { id: 'resistance', name: 'Kháng cự', desc: 'Nhận ít hơn 20% sát thương trong 60 giây.' },
        { id: 'regen', name: 'Hồi máu', desc: 'Hồi 1 máu mỗi 5 giây trong 60 giây.' },
    ];
    const acts = effects.map(e => ({
        label: `${e.name} — tốn 1 Ngọc lục bảo`, desc: e.desc,
        button: 'Kích hoạt', enabled: getCraftingMaterialCount('emerald') > 0,
        onClick: () => {
            craftingMaterials.set('emerald', getCraftingMaterialCount('emerald') - 1);
            beaconBuff = { effect: e.id, until: performance.now() + 60000 };
            showNotice(`🔆 Đèn hiệu: ${e.name} trong 60 giây!`);
            playSound('levelup');
            closeCrafting();
        }
    }));
    openGenericPanel('🔆 Đèn hiệu (Beacon)', 'Đèn hiệu cho hiệu ứng mạnh trong 60 giây — tốn 1 Ngọc lục bảo mỗi lần.', acts);
}
function updateHoppers(delta) {
    hopperTimer = (hopperTimer || 0) - delta;
    if (hopperTimer > 0) return;
    hopperTimer = 1.0;
    const px = Math.round(player.position.x), py = Math.round(player.position.y), pz = Math.round(player.position.z);
    for (let dx = -16; dx <= 16; dx++) for (let dy = -4; dy <= 4; dy++) for (let dz = -16; dz <= 16; dz++) {
        const x = px + dx, y = py + dy, z = pz + dz;
        const key = getPosKey(x, y, z);
        const t = worldBlocks.get(key);
        if (!t || blockFam(t) !== 'hopper') continue;
        const store = getStoreFor(key);
        
        for (const drop of droppedItems.slice()) {
            if (Math.abs(drop.x - (x + 0.5)) < 1.5 && drop.y > y && drop.y < y + 2.5 && Math.abs(drop.z - (z + 0.5)) < 1.5) {
                store.set(drop.type, (store.get(drop.type) || 0) + drop.amount);
                removeDrop(drop);
            }
        }
        
        const below = worldBlocks.get(getPosKey(x, y - 1, z));
        if (below && blockFam(below) === 'chest') {
            for (const [k, v] of store) {
                if (v <= 0) continue;
                const belowStore = getStoreFor(getPosKey(x, y - 1, z));
                store.set(k, v - 1);
                belowStore.set(k, (belowStore.get(k) || 0) + 1);
                break;
            }
        }
        
        const above = worldBlocks.get(getPosKey(x, y + 1, z));
        if (above && blockFam(above) === 'chest') {
            const aboveStore = getStoreFor(getPosKey(x, y + 1, z));
            for (const [k, v] of aboveStore) {
                if (v <= 0) continue;
                aboveStore.set(k, v - 1);
                store.set(k, (store.get(k) || 0) + 1);
                break;
            }
        }
    }
}
let hopperTimer = 0;
let spawnerTimer = 0;
function updateSpawners(delta) {
    spawnerTimer -= delta;
    if (spawnerTimer > 0) return;
    spawnerTimer = 1.0;
    const px = Math.round(player.position.x), py = Math.round(player.position.y), pz = Math.round(player.position.z);
    for (let dx = -16; dx <= 16; dx++) for (let dy = -4; dy <= 4; dy++) for (let dz = -16; dz <= 16; dz++) {
        const x = px + dx, y = py + dy, z = pz + dz;
        const key = getPosKey(x, y, z);
        const t = worldBlocks.get(key);
        if (!t || blockFam(t) !== 'spawner') continue;
        const now = performance.now();
        if ((spawnerCooldown.get(key) || 0) > now) continue;
        if (animals.length >= ANIMAL_MAX) continue;
        const type = spawnerType.get(key) || 'zombie';
        spawnerCooldown.set(key, now + 10000);
        spawnAnimal(type, x + 0.5, y + 1, z + 0.5, true);
        spawnParticles(x + 0.5, y + 1.5, z + 0.5, 8, '#9e9e9e', 1.5, 0.5);
    }
}
function openChestPanel(cx, cy, cz) {
    
    
    const storeKey = getPosKey(cx, cy, cz);
    if (!chestStore.has(storeKey)) chestStore.set(storeKey, new Map());
    const store = chestStore.get(storeKey);
    const acts = [];
    
    
    
    
    
    const seen = new Set();
    for (const [k, v] of craftingMaterials) {
        if (v <= 0) continue;
        seen.add(k);
        const def = getMaterialDef(k);
        acts.push({ label: `${def.name} (đang có ${v})`, desc: `Trong rương: ${store.get(k) || 0}`,
            button: 'Cất 1', onClick: () => { craftingMaterials.set(k, getCraftingMaterialCount(k) - 1); store.set(k, (store.get(k) || 0) + 1); showNotice(`Đã cất 1 ${def.name} vào rương.`); closeCrafting(); } });
        if ((store.get(k) || 0) > 0) acts.push({ label: `Lấy ${def.name} từ rương`, desc: `Trong rương: ${store.get(k)}`, button: 'Lấy 1',
            onClick: () => { store.set(k, store.get(k) - 1); addCraftingMaterial(k, 1); showNotice(`Đã lấy 1 ${def.name}.`); closeCrafting(); } });
    }
    for (const [k, v] of store) {
        if (v <= 0 || seen.has(k)) continue;
        const def = getMaterialDef(k);
        acts.push({ label: `Lấy ${def.name} từ rương`, desc: `Trong rương: ${v}`, button: 'Lấy 1',
            onClick: () => { store.set(k, store.get(k) - 1); addCraftingMaterial(k, 1); showNotice(`Đã lấy 1 ${def.name}.`); closeCrafting(); } });
    }
    if (!acts.length) acts.push({ label: 'Rương trống — phá block để có nguyên liệu rồi cất vào đây', button: 'OK', onClick: () => closeCrafting() });
    openGenericPanel('📦 Rương', 'Cất / lấy nguyên liệu. Mỗi rương có kho riêng. Rương lưu trong phiên chơi.', acts);
}
function openEnchantPanel() {
    const nearby = countNearbyBookshelves();
    const tool = currentItemKey();
    const acts = [
        { label: `Sắc bén (Sharpness) — tốn 2 cấp`, desc: `Giá sách gần đó: ${nearby} (càng nhiều càng mạnh) · Cấp hiện tại: ${xpLevel}`, button: 'Phù phép',
          enabled: xpLevel >= 2 && !!SPECIAL_ITEMS[tool],
          onClick: () => { xpLevel -= 2; const e = toolEnchants.get(tool) || {}; e.sharpness = (e.sharpness || 0) + 1; toolEnchants.set(tool, e); updateXpHud(); unlockAdvancement('enchanter'); showNotice('✨ Đã phù phép Sắc bén!'); closeCrafting(); } },
        { label: `Bền bỉ (Unbreaking) — tốn 1 cấp`, desc: `Giảm một nửa hao mòn công cụ · Cấp: ${xpLevel}`, button: 'Phù phép',
          enabled: xpLevel >= 1 && !!SPECIAL_ITEMS[tool],
          onClick: () => { xpLevel -= 1; const e = toolEnchants.get(tool) || {}; e.unbreaking = true; toolEnchants.set(tool, e); updateXpHud(); unlockAdvancement('enchanter'); showNotice('✨ Đã phù phép Bền bỉ!'); closeCrafting(); } }
    ];
    openGenericPanel('✨ Bàn phù phép', 'Dùng cấp XP để phù phép công cụ đang cầm.', acts);
}
function countNearbyBookshelves() {
    let n = 0;
    for (let dx = -3; dx <= 3; dx++) for (let dy = -1; dy <= 2; dy++) for (let dz = -3; dz <= 3; dz++) {
        if (worldBlocks.get(getPosKey(Math.round(player.position.x) + dx, Math.round(player.position.y) + dy, Math.round(player.position.z) + dz)) === BLOCK_TYPES.BOOKSHELF) n++;
    }
    return n;
}
function openGrindstonePanel() {
    
    const tool = selectedTool;
    const ench = tool ? toolEnchants.get(tool) : null;
    const hasEnch = ench && Object.keys(ench).length > 0;
    const toolName = (tool && SPECIAL_ITEMS[tool]) ? SPECIAL_ITEMS[tool].name : (tool || '');
    const enchNames = hasEnch ? Object.keys(ench).map(k => k === 'sharpness' ? `Sắc bén ${ench[k]}` : k === 'unbreaking' ? 'Bền bỉ' : k === 'efficiency' ? `Hiệu suất ${ench[k]}` : k).join(', ') : '';
    openGenericPanel('🪨 Đá mài (Grindstone)', 'Gỡ phù phép khỏi công cụ đang cầm và nhận lại XP — như Minecraft thật.', [
        { label: tool ? (hasEnch ? `Gỡ phù phép khỏi ${toolName}: ${enchNames}` : `${toolName} chưa có phù phép nào`) : 'Hãy cầm một công cụ đã phù phép rồi mở đá mài',
          desc: hasEnch ? 'Gỡ hết phù phép, nhận lại một ít XP.' : 'Phù phép ở Bàn phù phép (tốn cấp XP).',
          button: 'Gỡ', enabled: !!tool && !!hasEnch,
          onClick: () => { const e = toolEnchants.get(tool) || {}; const xp = Math.max(1, (e.sharpness || 0) * 4 + (e.unbreaking ? 3 : 0) + (e.efficiency || 0) * 3); toolEnchants.delete(tool); gainXP(xp); showNotice(`🪨 Đã gỡ phù phép, nhận ${xp} XP!`); closeCrafting(); } }
    ]);
}
function openAnvilPanel() {
    const tool = selectedTool;
    openGenericPanel('🔨 Đe', 'Sửa công cụ đang cầm bằng 1 thỏi sắt.', [
        { label: tool ? `Sửa ${SPECIAL_ITEMS[tool].name} (độ bền ${getToolDurability(tool)}/${getToolMaxDurability(tool)})` : 'Hãy cầm một công cụ (kiếm/cúp/rìu/cung) rồi mở đe',
          desc: `Thỏi sắt đang có: ${getCraftingMaterialCount('iron_ingot')}`, button: 'Sửa',
          enabled: !!tool && getCraftingMaterialCount('iron_ingot') > 0,
          onClick: () => { craftingMaterials.set('iron_ingot', getCraftingMaterialCount('iron_ingot') - 1); toolDurability.set(tool, getToolMaxDurability(tool)); showNotice(`Đã sửa ${SPECIAL_ITEMS[tool].name}!`); closeCrafting(); } }
    ]);
}
function openStonecutterPanel() {
    const slabId = BLOCK_TYPES['STONE_SLAB'], stairsId = BLOCK_TYPES['STONE_STAIRS'];
    openGenericPanel('🪨 Máy cắt đá', 'Cắt đá thành tấm / cầu thang.', [
        { label: `Đá → Tấm đá (có ${getCraftingMaterialCount(BLOCK_TYPES.STONE)})`, button: 'Cắt',
          enabled: getCraftingMaterialCount(BLOCK_TYPES.STONE) > 0,
          onClick: () => { craftingMaterials.set(BLOCK_TYPES.STONE, getCraftingMaterialCount(BLOCK_TYPES.STONE) - 1); addCraftingMaterial(slabId, 1); showNotice('Đã cắt thành Tấm đá!'); closeCrafting(); } },
        { label: `Đá → Cầu thang đá`, button: 'Cắt',
          enabled: getCraftingMaterialCount(BLOCK_TYPES.STONE) > 0,
          onClick: () => { craftingMaterials.set(BLOCK_TYPES.STONE, getCraftingMaterialCount(BLOCK_TYPES.STONE) - 1); addCraftingMaterial(stairsId, 1); showNotice('Đã cắt thành Cầu thang đá!'); closeCrafting(); } }
    ]);
}
function getInteract(type) {
    const fam = blockFam(type);
    if (type === BLOCK_TYPES.CRAFTING_TABLE || fam === 'crafting') return 'crafting';
    if (fam === 'furnace') return 'furnace';
    if (fam === 'chest') return 'chest';
    if (fam === 'enchant') return 'enchant';
    if (fam === 'anvil') return 'anvil';
    if (fam === 'stonecutter') return 'stonecutter';
    if (fam === 'composter') return 'composter';
    if (fam === 'door') return 'door';
    if (fam === 'lever') return 'lever';
    if (fam === 'button') return 'button';
    if (fam === 'note') return 'note';
    if (fam === 'jukebox') return 'jukebox';
    if (fam === 'brewing') return 'brewing';
    if (fam === 'cauldron') return 'cauldron';
    if (fam === 'hopper') return 'hopper';
    if (fam === 'beacon') return 'beacon';
    if (fam === 'spawner') return 'spawner';
    if (type === BLOCK_TYPES.REDSTONE_REPEATER) return 'repeater';
    if (type === BLOCK_TYPES.COMPARATOR) return 'comparator';
    if (type === BLOCK_TYPES.TARGET) return 'target';
    if (fam === 'grindstone') return 'grindstone';
    if (fam === 'loom' || fam === 'smithing' || fam === 'cartography' || fam === 'fletching' || fam === 'lectern') return 'workbench';
    if (type === BLOCK_TYPES.BED || fam === 'bed') return 'bed';
    if (type === BLOCK_TYPES.CAMPFIRE) return 'campfire';
    return 'none';
}
function isPoweredAt(x, y, z) {
    for (const [dx, dy, dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[0,0,0]]) {
        if (powerState.get(getPosKey(x + dx, y + dy, z + dz))) return true;
    }
    return false;
}
function updateRedstone(delta) {
    redstoneTimer -= delta;
    if (redstoneTimer > 0) return;
    redstoneTimer = 0.3;
    
    
    const feet = blockAt(player.position.x, player.position.y - PLAYER_HEIGHT + 0.2, player.position.z);
    const feetKey = getPosKey(Math.round(player.position.x), Math.round(player.position.y - PLAYER_HEIGHT + 0.2), Math.round(player.position.z));
    if (blockFam(feet) === 'plate') { powerState.set(feetKey, true); lastPlateKey = feetKey; }
    else if (lastPlateKey) { powerState.delete(lastPlateKey); lastPlateKey = null; }
    const px = Math.round(player.position.x), py = Math.round(player.position.y), pz = Math.round(player.position.z);
    for (let dx = -6; dx <= 6; dx++) for (let dy = -3; dy <= 3; dy++) for (let dz = -6; dz <= 6; dz++) {
        const x = px + dx, y = py + dy, z = pz + dz;
        const t = worldBlocks.get(getPosKey(x, y, z));
        if (!t) continue;
        const fam = blockFam(t);
        if (fam === 'piston' && isPoweredAt(x, y, z)) {
            const fx = x + 1, fy = y, fz = z;
            const front = worldBlocks.get(getPosKey(fx, fy, fz));
            if (front && !worldBlocks.has(getPosKey(fx + 1, fy, fz)) && !UNBREAKABLE_TYPES.has(front)) {
                setBlockInternal(fx, fy, fz, 0); setBlockInternal(fx + 1, fy, fz, front);
                spawnParticles(fx + 1, fy, fz, 6, '#8d6e63', 1.5, 0.4);
            }
        }
        if (fam === 'dispenser' && isPoweredAt(x, y, z) && !powerState.get('disp_' + getPosKey(x, y, z))) {
            powerState.set('disp_' + getPosKey(x, y, z), true);
            spawnProjectile('arrow', x, y + 0.5, z, player.position.x, player.position.y, player.position.z, false);
            setTimeout(() => powerState.delete('disp_' + getPosKey(x, y, z)), 1000);
        }
        if (fam === 'dropper' && isPoweredAt(x, y, z)) {
            spawnParticles(x, y + 1, z, 6, '#8a8a8a', 1.5, 0.4);
        }
        
        if (t === BLOCK_TYPES.REDSTONE_REPEATER) {
            const key = getPosKey(x, y, z);
            const inPowered = powerState.get(getPosKey(x - 1, y, z)) || powerState.get(getPosKey(x, y - 1, z)) || powerState.get(getPosKey(x, y, z - 1)) || powerState.get(getPosKey(x, y, z + 1));
            const delayMs = (repeaterDelay.get(key) || 1) * 200;
            if (inPowered && !powerState.get('rep_' + key)) {
                powerState.set('rep_' + key, true);
                setTimeout(() => { powerState.set(getPosKey(x + 1, y, z), true); setTimeout(() => powerState.delete(getPosKey(x + 1, y, z)), 1000); powerState.delete('rep_' + key); }, delayMs);
            }
        }
        
        if (t === BLOCK_TYPES.DAYLIGHT_DETECTOR) {
            if (getDaylightInfo().daylight > 0.5) powerState.set(getPosKey(x, y, z), true);
            else powerState.delete(getPosKey(x, y, z));
        }
    }
}
const FALLING_FAMS = new Set(['powder']);
function isFallingBlock(type) {
    return type === BLOCK_TYPES.SAND || type === BLOCK_TYPES.GRAVEL || type === BLOCK_TYPES.RED_SAND || blockFam(type) === 'powder';
}
function updateLiquidFlow(delta) {
    flowTimer -= delta;
    if (flowTimer > 0) return;
    flowTimer = 0.5;
    const px = Math.round(player.position.x), py = Math.round(player.position.y), pz = Math.round(player.position.z);
    let spread = 0;
    for (const [key, t] of Array.from(worldBlocks)) {
        if (spread >= 12) break;
        if (t !== BLOCK_TYPES.WATER && t !== BLOCK_TYPES.LAVA) continue;
        const [x, y, z] = key.split(',').map(Number);
        if (Math.abs(x - px) > 24 || Math.abs(z - pz) > 24 || Math.abs(y - py) > 12) continue;
        const below = worldBlocks.get(getPosKey(x, y - 1, z));
        const trySet = (nx, ny, nz) => {
            const cur = worldBlocks.get(getPosKey(nx, ny, nz));
            if (!cur) { setBlockInternal(nx, ny, nz, t); spread++; return true; }
            if (t === BLOCK_TYPES.WATER && cur === BLOCK_TYPES.LAVA) { setBlockInternal(nx, ny, nz, BLOCK_TYPES.OBSIDIAN); spread++; return true; }
            if (t === BLOCK_TYPES.LAVA && cur === BLOCK_TYPES.WATER) { setBlockInternal(nx, ny, nz, BLOCK_TYPES.COBBLESTONE); spread++; return true; }
            return false;
        };
        if (!below) { trySet(x, y - 1, z); continue; }
        if (below === BLOCK_TYPES.LAVA && t === BLOCK_TYPES.WATER) { trySet(x, y - 1, z); continue; }
        if (below === BLOCK_TYPES.WATER && t === BLOCK_TYPES.LAVA) { trySet(x, y - 1, z); continue; }
        for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) if (spread < 12) trySet(x + dx, y, z + dz);
    }
}



const fireBlocks = new Map(); 
let fireTick = 0, fireHurtTimer = 0;
function isFlammable(type) {
    if (!type) return false;
    const fam = blockFam(type);
    if (fam === 'wood' || fam === 'leaves' || fam === 'wool' || fam === 'carpet' ||
        fam === 'plant' || fam === 'crop' || fam === 'candle' || fam === 'banner' || fam === 'sapling') return true;
    return type === BLOCK_TYPES.PLANKS || type === BLOCK_TYPES.HAY || type === BLOCK_TYPES.BOOKSHELF ||
        type === BLOCK_TYPES.TNT || type === BLOCK_TYPES.CAMPFIRE || type === BLOCK_TYPES.CRAFTING_TABLE;
}
function fireBurnTime(type) {
    const fam = blockFam(type);
    if (fam === 'leaves' || fam === 'plant' || fam === 'crop') return 3 + Math.random() * 3;
    if (fam === 'wool' || fam === 'carpet' || fam === 'candle' || fam === 'banner') return 5 + Math.random() * 3;
    return 8 + Math.random() * 7; 
}
function igniteBlock(x, y, z, sync = true) {
    const key = getPosKey(x, y, z);
    const type = worldBlocks.get(key);
    if (!isFlammable(type) || fireBlocks.has(key)) return false;
    fireBlocks.set(key, fireBurnTime(type));
    spawnParticles(x + 0.5, y + 0.5, z + 0.5, 10, '#ff8a3d', 2, 0.6);
    playSound('ignite');
    if (sync) sendNetwork({ type: 'ignite', x, y, z });
    return true;
}
function extinguishFire(x, y, z, steam = true) {
    const key = getPosKey(x, y, z);
    if (!fireBlocks.has(key)) return false;
    fireBlocks.delete(key);
    if (steam) spawnParticles(x + 0.5, y + 0.5, z + 0.5, 8, '#cfd8dc', 1.5, 0.6);
    return true;
}
function updateFire(delta) {
    fireTick -= delta;
    fireHurtTimer -= delta;
    if (fireHurtTimer <= 0) {
        const fx = Math.round(player.position.x), fy = Math.round(player.position.y - PLAYER_HEIGHT + 0.5), fz = Math.round(player.position.z);
        let nearFire = false;
        for (const [dx, dy, dz] of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]])
            if (fireBlocks.has(getPosKey(fx + dx, fy + dy, fz + dz))) { nearFire = true; break; }
        if (nearFire && gameMode === 'survival') { damageLocalPlayer(1, 'Lửa'); fireHurtTimer = 1; }
    }
    if (fireTick > 0) return;
    fireTick = 0.25;
    const px = Math.round(player.position.x), pz = Math.round(player.position.z);
    for (const [key, t] of Array.from(fireBlocks)) {
        const [x, y, z] = key.split(',').map(Number);
        if (Math.abs(x - px) > 24 || Math.abs(z - pz) > 24) continue;
        let wet = false;
        for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]])
            if (worldBlocks.get(getPosKey(x + dx, y + dy, z + dz)) === BLOCK_TYPES.WATER) { wet = true; break; }
        if (wet || (weather.raining && !worldBlocks.get(getPosKey(x, y + 1, z)))) { extinguishFire(x, y, z); continue; }
        spawnParticles(x + 0.5, y + 0.7, z + 0.5, 2, '#ff8a3d', 1.2, 0.5);
        if (Math.random() < 0.4) spawnParticles(x + 0.5, y + 1.1, z + 0.5, 1, '#555555', 0.8, 1.0);
        const nt = t - 0.25;
        if (nt <= 0) {
            fireBlocks.delete(key);
            spawnParticles(x + 0.5, y + 0.5, z + 0.5, 10, '#555555', 1.8, 0.8);
            removeBlockAt(x, y, z, false, false); 
            continue;
        }
        fireBlocks.set(key, nt);
        if (fireBlocks.size < 40) {
            for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) {
                if (Math.random() < 0.12) igniteBlock(x + dx, y + dy, z + dz);
            }
        }
    }
}
function updateGrowthAndDecay(delta) {
    growthTimer -= delta;
    if (growthTimer > 0) return;
    growthTimer = 1.0;
    const px = Math.round(player.position.x), pz = Math.round(player.position.z);
    let done = 0;
    for (const [key, t] of Array.from(worldBlocks)) {
        if (done >= 8) break;
        const [x, y, z] = key.split(',').map(Number);
        if (Math.abs(x - px) > 20 || Math.abs(z - pz) > 20) continue;
        const fam = blockFam(t);
        if (fam === 'leaves') {
            let nearWood = false;
            for (let dx = -3; dx <= 3 && !nearWood; dx++) for (let dy = -2; dy <= 2 && !nearWood; dy++) for (let dz = -3; dz <= 3 && !nearWood; dz++)
                if (blockFam(worldBlocks.get(getPosKey(x + dx, y + dy, z + dz))) === 'wood') nearWood = true;
            
            
            
            
            if (!nearWood && Math.random() < 0.3) { setBlockInternal(x, y, z, 0); if (Math.random() < 0.05) spawnDrop('sapling', x + 0.5, y + 0.5, z + 0.5, 1); done++; }
        } else if (fam === 'sapling') {
            const tm = (growthTimers.get(key) || 0) + 1;
            growthTimers.set(key, tm);
            if (tm >= 20) { growthTimers.delete(key); setBlockInternal(x, y, z, 0); forEachTreeBlock(x, z, (bx, by, bz, bt) => { if (!worldBlocks.has(getPosKey(bx, by, bz))) setBlockInternal(bx, by, bz, bt); }); done++; }
        } else if (fam === 'crop') {
            
            
            const below = worldBlocks.get(getPosKey(x, y - 1, z));
            const soilOk = below === BLOCK_TYPES.FARMLAND || below === BLOCK_TYPES.DIRT ||
                below === BLOCK_TYPES.GRASS || blockFam(below) === 'dirt';
            let waterOk = false;
            if (soilOk) {
                for (let dx = -4; dx <= 4 && !waterOk; dx++) for (let dz = -4; dz <= 4 && !waterOk; dz++) for (let dy = -1; dy <= 0 && !waterOk; dy++)
                    if (worldBlocks.get(getPosKey(x + dx, y + dy, z + dz)) === BLOCK_TYPES.WATER) waterOk = true;
            }
            if (!soilOk || !waterOk) continue;
            const tm = (growthTimers.get(key) || 0) + 1;
            growthTimers.set(key, tm);
            if (tm >= 30) { growthTimers.delete(key); grownCrops.add(key); spawnParticles(x, y, z, 4, '#e6c34a', 1, 0.5); done++; }
        } else if (t === BLOCK_TYPES.SUGAR_CANE || t === BLOCK_TYPES.CACTUS) {
            
            const above = worldBlocks.get(getPosKey(x, y + 1, z));
            const below = worldBlocks.get(getPosKey(x, y - 1, z));
            const belowOk = t === BLOCK_TYPES.SUGAR_CANE
                ? (below === BLOCK_TYPES.SAND || below === BLOCK_TYPES.DIRT || below === BLOCK_TYPES.GRASS || below === BLOCK_TYPES.SUGAR_CANE)
                : (below === BLOCK_TYPES.SAND || below === BLOCK_TYPES.CACTUS);
            let height = 1;
            for (let dy = -1; dy >= -3; dy--) if (worldBlocks.get(getPosKey(x, y + dy, z)) === t) height++; else break;
            if (!above && belowOk && height < 3 && Math.random() < 0.2) { setBlockInternal(x, y + 1, z, t); done++; }
        } else if (t === BLOCK_TYPES.CHORUS_PLANT) {
            if (Math.random() < 0.1 && !worldBlocks.has(getPosKey(x, y + 1, z))) { setBlockInternal(x, y + 1, z, BLOCK_TYPES.CHORUS_PLANT); done++; }
        }
    }
    
    let burned = 0;
    for (const [key, t] of Array.from(worldBlocks)) {
        if (burned >= 2) break;
        if (t !== BLOCK_TYPES.LAVA) continue;
        const [x, y, z] = key.split(',').map(Number);
        if (Math.abs(x - px) > 20 || Math.abs(z - pz) > 20) continue;
        for (const [dx, dy, dz] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]]) {
            const nt = worldBlocks.get(getPosKey(x + dx, y + dy, z + dz));
            if (nt && isFlammable(nt) && Math.random() < 0.2) {
                if (igniteBlock(x + dx, y + dy, z + dz)) burned++;
            }
        }
    }
}
function updateDynamicLights(delta) {
    lightTimer -= delta;
    if (lightTimer > 0) return;
    lightTimer = 1.0;
    while (dynamicLights.length < 6) {
        const l = new THREE.PointLight(0xffc46b, 1.2, 14, 1.5); scene.add(l); dynamicLights.push(l);
    }
    const px = player.position.x, py = player.position.y, pz = player.position.z;
    const found = [];
    for (const [key, t] of worldBlocks) {
        const fam = blockFam(t);
        const isLight = t === BLOCK_TYPES.TORCH || t === BLOCK_TYPES.LANTERN || t === BLOCK_TYPES.GLOWSTONE ||
            t === BLOCK_TYPES.SEA_LANTERN || t === BLOCK_TYPES.CAMPFIRE || t === BLOCK_TYPES.LAVA ||
            fam === 'light' || fam === 'candle' || (fam === 'lamp' && isPoweredAt(...key.split(',').map(Number)));
        if (!isLight) continue;
        const [x, y, z] = key.split(',').map(Number);
        const d = Math.hypot(x - px, y - py, z - pz);
        if (d < 30) found.push({ x, y, z, d, color: BLOCK_DEFS[t] ? BLOCK_DEFS[t].color : '#ffc46b' });
    }
    
    for (const key of fireBlocks.keys()) {
        const [x, y, z] = key.split(',').map(Number);
        const d = Math.hypot(x - px, y - py, z - pz);
        if (d < 30) found.push({ x, y, z, d, color: '#ff8a3d' });
    }
    found.sort((a, b) => a.d - b.d);
    for (let i = 0; i < dynamicLights.length; i++) {
        const l = dynamicLights[i];
        if (found[i]) { l.visible = true; l.position.set(found[i].x, found[i].y + 0.5, found[i].z); l.color.set(found[i].color); }
        else l.visible = false;
    }
}
const STARTING_MATERIALS = {
    
    
    
    
};

const CRAFTING_RECIPES = [
    {
        id: 'torch',
        result: BLOCK_TYPES.TORCH,
        name: 'Đuốc',
        ingredients: [['stick', 1], ['coal', 1]],
        unlock: true,
        basic: true,
        hint: 'Nguồn sáng nhỏ cho ban đêm'
    },
    {
        id: 'lantern',
        result: BLOCK_TYPES.LANTERN,
        name: 'Đèn lồng',
        ingredients: [['raw_iron', 1], ['coal', 1], [BLOCK_TYPES.GLASS, 1]],
        unlock: true,
        hint: 'Nguồn sáng mạnh hơn đuốc'
    },
    {
        id: 'planks',
        result: BLOCK_TYPES.PLANKS,
        name: 'Ván gỗ',
        ingredients: [[BLOCK_TYPES.WOOD, 1]],
        basic: true
    },
    {
        id: 'crafting_table',
        result: BLOCK_TYPES.CRAFTING_TABLE,
        name: 'Bàn chế tạo',
        ingredients: [[BLOCK_TYPES.PLANKS, 4]],
        basic: true,
        hint: 'Đặt xuống đất rồi chuột phải để mở giao diện chế tạo'
    },
    {
        id: 'glass',
        result: BLOCK_TYPES.GLASS,
        name: 'Kính',
        ingredients: [[BLOCK_TYPES.SAND, 2], ['coal', 1]]
    },
    {
        id: 'tnt',
        result: BLOCK_TYPES.TNT,
        name: 'TNT',
        ingredients: [[BLOCK_TYPES.SAND, 4], ['coal', 1]]
    },
    {
        id: 'ice',
        result: BLOCK_TYPES.ICE,
        name: 'Băng',
        ingredients: [[BLOCK_TYPES.SNOW, 2]]
    },
    {
        id: 'glowstone',
        result: BLOCK_TYPES.GLOWSTONE,
        name: 'Đá phát sáng',
        ingredients: [['raw_gold', 1], ['diamond', 1]]
    },
    {
        id: 'sword',
        result: SPECIAL_ITEMS.sword.id,
        name: 'Kiếm sắt',
        ingredients: [['iron_ingot', 2], ['stick', 1]],
        unlock: true,
        hint: 'Sát thương 6, mạnh hơn tay — công thức vanilla: 2 thỏi sắt + 1 gậy'
    },
    {
        id: 'pickaxe',
        result: SPECIAL_ITEMS.pickaxe.id,
        name: 'Cúp đá',
        ingredients: [[BLOCK_TYPES.COBBLESTONE, 3], ['stick', 2]],
        unlock: true,
        hint: 'Đào đá/quặng nhận thêm nguyên liệu — công thức vanilla: 3 đá cuội + 2 gậy'
    },
    {
        id: 'axe',
        result: SPECIAL_ITEMS.axe.id,
        name: 'Rìu đá',
        ingredients: [[BLOCK_TYPES.COBBLESTONE, 3], ['stick', 2]],
        unlock: true,
        hint: 'Chặt gỗ nhận thêm nguyên liệu — công thức vanilla: 3 đá cuội + 2 gậy'
    },
    {
        id: 'bed',
        result: BLOCK_TYPES.BED,
        name: 'Giường',
        ingredients: [[BLOCK_TYPES.WOOL, 2], [BLOCK_TYPES.PLANKS, 2]],
        hint: 'Đặt xuống rồi chuột phải để ngủ qua đêm'
    },
    {
        id: 'campfire',
        result: BLOCK_TYPES.CAMPFIRE,
        name: 'Lửa trại',
        ingredients: [[BLOCK_TYPES.WOOD, 2], ['coal', 1]],
        hint: 'Đứng gần để nấu thịt sống thành thịt nướng'
    },
    {
        id: 'bookshelf',
        result: BLOCK_TYPES.BOOKSHELF,
        name: 'Giá sách',
        ingredients: [[BLOCK_TYPES.WOOD, 2], [BLOCK_TYPES.PLANKS, 1]],
        hint: 'Trang trí nhà của bạn'
    }
];

CRAFTING_RECIPES.push(
    { id: 'blaze_powder', result: 'blaze_powder', name: 'Bột Blaze', ingredients: [['blaze_rod', 1]], hint: 'Nguyên liệu pha chế + Mắt Ender' },
    { id: 'eye_of_ender', result: SPECIAL_ITEMS.eye_of_ender.id, name: 'Mắt Ender', ingredients: [['ender_pearl', 1], ['blaze_powder', 1]], unlock: true, hint: 'Chuột phải vào khung cổng End để kích hoạt' },
    { id: 'bow', result: SPECIAL_ITEMS.bow.id, name: 'Cung', ingredients: [[BLOCK_TYPES.WOOD, 2], ['string', 2]], unlock: true, hint: 'Chuột trái bắn tên' },
    { id: 'diamond_pickaxe', result: SPECIAL_ITEMS.diamond_pickaxe.id, name: 'Cúp kim cương', ingredients: [['diamond', 3], [BLOCK_TYPES.WOOD, 2]], unlock: true, hint: 'Đào được obsidian và mảnh vỡ cổ đại' },
    { id: 'end_portal_frame', result: BLOCK_TYPES.END_PORTAL_FRAME, name: 'Khung cổng End', ingredients: [[BLOCK_TYPES.OBSIDIAN, 2], ['ender_pearl', 1]], hint: 'Đặt 12 khung thành vòng 3x3' },
    { id: 'nether_bricks_craft', result: BLOCK_TYPES.NETHER_BRICKS, name: 'Gạch địa ngục', ingredients: [[BLOCK_TYPES.NETHERRACK, 4]] },
    { id: 'quartz_block_craft', result: BLOCK_TYPES.QUARTZ_BLOCK, name: 'Khối thạch anh', ingredients: [['quartz', 4]] },
    { id: 'purpur_craft', result: BLOCK_TYPES.PURPUR_BLOCK, name: 'Khối purpur', ingredients: [[BLOCK_TYPES.CHORUS_FLOWER, 2], [BLOCK_TYPES.END_STONE, 1]] },
    { id: 'gold_block_craft', result: BLOCK_TYPES.GOLD_BLOCK, name: 'Khối vàng', ingredients: [['gold_ingot', 9]] },
    { id: 'iron_block_craft', result: BLOCK_TYPES.IRON_BLOCK, name: 'Khối sắt', ingredients: [['iron_ingot', 9]] },
    { id: 'diamond_block_craft', result: BLOCK_TYPES.DIAMOND_BLOCK, name: 'Khối kim cương', ingredients: [['diamond', 9]] },
    { id: 'iron_ingot_craft', result: 'iron_ingot', name: 'Thỏi sắt (từ sắt thô)', ingredients: [['raw_iron', 1]], hint: 'Hoặc nung trong lò' },
    { id: 'flint_and_steel', result: SPECIAL_ITEMS.lighter.id, name: 'Bật lửa (làm lại)', ingredients: [['flint', 1], ['iron_ingot', 1]], unlock: true, hint: 'Châm TNT / mở cổng Địa Ngục' },
    
    { id: 'stick', result: 'stick', name: 'Gậy', ingredients: [[BLOCK_TYPES.PLANKS, 2]], count: 4, basic: true, hint: 'Dùng làm cán dụng cụ' },
    
    { id: 'wood_pickaxe', result: 'wood_pickaxe', name: 'Cúp gỗ', ingredients: [[BLOCK_TYPES.PLANKS, 3], ['stick', 2]], hint: 'Đào đá/quặng cấp thấp' },
    { id: 'iron_pickaxe', result: 'iron_pickaxe', name: 'Cúp sắt', ingredients: [['iron_ingot', 3], ['stick', 2]], hint: 'Đào được kim cương, vàng, sắt' },
    { id: 'gold_pickaxe', result: 'gold_pickaxe', name: 'Cúp vàng', ingredients: [['gold_ingot', 3], ['stick', 2]], hint: 'Đào nhanh nhất, độ bền thấp' },
    { id: 'netherite_ingot', result: 'netherite_ingot', name: 'Thỏi netherite', ingredients: [['netherite_scrap', 4], ['gold_ingot', 4]], hint: 'Vanilla: 4 mảnh netherite + 4 thỏi vàng' },
    { id: 'netherite_pickaxe', result: 'netherite_pickaxe', name: 'Cúp netherite', ingredients: [['netherite_ingot', 3], ['stick', 2]], hint: 'Cúp mạnh nhất' },
    
    { id: 'wood_axe', result: 'wood_axe', name: 'Rìu gỗ', ingredients: [[BLOCK_TYPES.PLANKS, 3], ['stick', 2]], hint: 'Chặt gỗ nhanh hơn tay' },
    { id: 'iron_axe', result: 'iron_axe', name: 'Rìu sắt', ingredients: [['iron_ingot', 3], ['stick', 2]] },
    { id: 'gold_axe', result: 'gold_axe', name: 'Rìu vàng', ingredients: [['gold_ingot', 3], ['stick', 2]], hint: 'Chặt nhanh nhất, độ bền thấp' },
    { id: 'diamond_axe', result: 'diamond_axe', name: 'Rìu kim cương', ingredients: [['diamond', 3], ['stick', 2]] },
    { id: 'netherite_axe', result: 'netherite_axe', name: 'Rìu netherite', ingredients: [['netherite_ingot', 3], ['stick', 2]] },
    
    { id: 'wood_shovel', result: 'wood_shovel', name: 'Xẻng gỗ', ingredients: [[BLOCK_TYPES.PLANKS, 1], ['stick', 2]], hint: 'Đào đất/cát/sỏi nhanh' },
    { id: 'stone_shovel', result: 'stone_shovel', name: 'Xẻng đá', ingredients: [[BLOCK_TYPES.COBBLESTONE, 1], ['stick', 2]] },
    { id: 'iron_shovel', result: 'iron_shovel', name: 'Xẻng sắt', ingredients: [['iron_ingot', 1], ['stick', 2]] },
    { id: 'gold_shovel', result: 'gold_shovel', name: 'Xẻng vàng', ingredients: [['gold_ingot', 1], ['stick', 2]] },
    { id: 'diamond_shovel', result: 'diamond_shovel', name: 'Xẻng kim cương', ingredients: [['diamond', 1], ['stick', 2]] },
    { id: 'netherite_shovel', result: 'netherite_shovel', name: 'Xẻng netherite', ingredients: [['netherite_ingot', 1], ['stick', 2]] },
    
    { id: 'wood_hoe', result: 'wood_hoe', name: 'Cuốc gỗ', ingredients: [[BLOCK_TYPES.PLANKS, 2], ['stick', 2]], hint: 'Cày đất trồng cây' },
    { id: 'stone_hoe', result: 'stone_hoe', name: 'Cuốc đá', ingredients: [[BLOCK_TYPES.COBBLESTONE, 2], ['stick', 2]] },
    { id: 'iron_hoe', result: 'iron_hoe', name: 'Cuốc sắt', ingredients: [['iron_ingot', 2], ['stick', 2]] },
    { id: 'gold_hoe', result: 'gold_hoe', name: 'Cuốc vàng', ingredients: [['gold_ingot', 2], ['stick', 2]] },
    { id: 'diamond_hoe', result: 'diamond_hoe', name: 'Cuốc kim cương', ingredients: [['diamond', 2], ['stick', 2]] },
    { id: 'netherite_hoe', result: 'netherite_hoe', name: 'Cuốc netherite', ingredients: [['netherite_ingot', 2], ['stick', 2]] },
    
    { id: 'wood_sword', result: 'wood_sword', name: 'Kiếm gỗ', ingredients: [[BLOCK_TYPES.PLANKS, 2], ['stick', 1]] },
    { id: 'stone_sword', result: 'stone_sword', name: 'Kiếm đá', ingredients: [[BLOCK_TYPES.COBBLESTONE, 2], ['stick', 1]] },
    { id: 'gold_sword', result: 'gold_sword', name: 'Kiếm vàng', ingredients: [['gold_ingot', 2], ['stick', 1]] },
    { id: 'diamond_sword', result: 'diamond_sword', name: 'Kiếm kim cương', ingredients: [['diamond', 2], ['stick', 1]] },
    { id: 'netherite_sword', result: 'netherite_sword', name: 'Kiếm netherite', ingredients: [['netherite_ingot', 2], ['stick', 1]] },
    
    { id: 'leather_helmet', result: 'leather_helmet', name: 'Mũ da', ingredients: [['leather', 5]] },
    { id: 'leather_chestplate', result: 'leather_chestplate', name: 'Áo da', ingredients: [['leather', 8]] },
    { id: 'leather_leggings', result: 'leather_leggings', name: 'Quần da', ingredients: [['leather', 7]] },
    { id: 'leather_boots', result: 'leather_boots', name: 'Giày da', ingredients: [['leather', 4]] },
    
    { id: 'gold_helmet', result: 'gold_helmet', name: 'Mũ vàng', ingredients: [['gold_ingot', 5]] },
    { id: 'gold_chestplate', result: 'gold_chestplate', name: 'Áo vàng', ingredients: [['gold_ingot', 8]] },
    { id: 'gold_leggings', result: 'gold_leggings', name: 'Quần vàng', ingredients: [['gold_ingot', 7]] },
    { id: 'gold_boots', result: 'gold_boots', name: 'Giày vàng', ingredients: [['gold_ingot', 4]] },
    
    { id: 'iron_helmet', result: 'iron_helmet', name: 'Mũ sắt', ingredients: [['iron_ingot', 5]] },
    { id: 'iron_chestplate', result: 'iron_chestplate', name: 'Áo giáp sắt', ingredients: [['iron_ingot', 8]] },
    { id: 'iron_leggings', result: 'iron_leggings', name: 'Quần sắt', ingredients: [['iron_ingot', 7]] },
    { id: 'iron_boots', result: 'iron_boots', name: 'Giày sắt', ingredients: [['iron_ingot', 4]] },
    
    { id: 'diamond_helmet', result: 'diamond_helmet', name: 'Mũ kim cương', ingredients: [['diamond', 5]] },
    { id: 'diamond_chestplate', result: 'diamond_chestplate', name: 'Áo giáp kim cương', ingredients: [['diamond', 8]] },
    { id: 'diamond_leggings', result: 'diamond_leggings', name: 'Quần kim cương', ingredients: [['diamond', 7]] },
    { id: 'diamond_boots', result: 'diamond_boots', name: 'Giày kim cương', ingredients: [['diamond', 4]] },
    
    { id: 'netherite_helmet', result: 'netherite_helmet', name: 'Mũ netherite', ingredients: [['netherite_ingot', 5]] },
    { id: 'netherite_chestplate', result: 'netherite_chestplate', name: 'Áo netherite', ingredients: [['netherite_ingot', 8]] },
    { id: 'netherite_leggings', result: 'netherite_leggings', name: 'Quần netherite', ingredients: [['netherite_ingot', 7]] },
    { id: 'netherite_boots', result: 'netherite_boots', name: 'Giày netherite', ingredients: [['netherite_ingot', 4]] },
    
    
    
    
    { id: 'golden_apple', result: 'golden_apple', name: 'Táo vàng', ingredients: [['apple', 1], ['gold_ingot', 8]], hint: 'Hồi máu dần trong 6 giây' },
    { id: 'enchanted_golden_apple', result: 'enchanted_golden_apple', name: 'Táo vàng phù phép', ingredients: [['apple', 1], [BLOCK_TYPES.GOLD_BLOCK, 8]], hint: 'Vanilla: 1 táo + 8 khối vàng — ăn để mở thành tựu Quá mạnh!' }
);
function initCraftingMaterials() {
    craftingMaterials.clear();
    for (const [type, count] of Object.entries(STARTING_MATERIALS)) {
        craftingMaterials.set(Number(type), count);
    }
}

function getCraftingMaterialCount(type) {
    return craftingMaterials.get(type) || 0;
}

function addCraftingMaterial(type, amount = 1) {
    
    if (gameMode !== 'creative') obtainedItems.add(type);
    if (type === 'diamond' && getCraftingMaterialCount('diamond') <= 0 && amount > 0) unlockAdvancement('diamonds');
    if (type === 'blaze_rod' && getCraftingMaterialCount('blaze_rod') <= 0 && amount > 0) unlockAdvancement('into_fire');
    if ((!BLOCK_DEFS[type] && !MATERIAL_DEFS[type]) || amount <= 0) return;
    craftingMaterials.set(type, getCraftingMaterialCount(type) + amount);
    
    
    if (craftingOpen && !genericPanelOpen) renderCraftingUI();
}

function canAffordRecipe(recipe) {
    
    
    return recipe.ingredients.every(([type, count]) => (FOOD_DEFS[type] ? getFoodCount(type) : getCraftingMaterialCount(type)) >= count);
}

function consumeRecipeIngredients(recipe) {
    for (const [type, count] of recipe.ingredients) {
        if (FOOD_DEFS[type]) addFood(type, -count);
        else craftingMaterials.set(type, getCraftingMaterialCount(type) - count);
    }
}

const RECIPE_CATS = {
    torch: 'Trang trí', lantern: 'Trang trí', bed: 'Trang trí', campfire: 'Trang trí', bookshelf: 'Trang trí',
    planks: 'Khối', cobblestone: 'Khối', glass: 'Khối', tnt: 'Khối', ice: 'Khối', glowstone: 'Khối',
    crafting_table: 'Khối', end_portal_frame: 'Khối', nether_bricks_craft: 'Khối', quartz_block_craft: 'Khối',
    purpur_craft: 'Khối', gold_block_craft: 'Khối', iron_block_craft: 'Khối', diamond_block_craft: 'Khối',
    sword: 'Công cụ', pickaxe: 'Công cụ', axe: 'Công cụ', bow: 'Công cụ', diamond_pickaxe: 'Công cụ',
    flint_and_steel: 'Công cụ',
    wood_pickaxe: 'Công cụ', iron_pickaxe: 'Công cụ', gold_pickaxe: 'Công cụ', netherite_pickaxe: 'Công cụ',
    wood_axe: 'Công cụ', iron_axe: 'Công cụ', gold_axe: 'Công cụ', diamond_axe: 'Công cụ', netherite_axe: 'Công cụ',
    wood_shovel: 'Công cụ', stone_shovel: 'Công cụ', iron_shovel: 'Công cụ', gold_shovel: 'Công cụ', diamond_shovel: 'Công cụ', netherite_shovel: 'Công cụ',
    wood_hoe: 'Công cụ', stone_hoe: 'Công cụ', iron_hoe: 'Công cụ', gold_hoe: 'Công cụ', diamond_hoe: 'Công cụ', netherite_hoe: 'Công cụ',
    wood_sword: 'Công cụ', stone_sword: 'Công cụ', gold_sword: 'Công cụ', diamond_sword: 'Công cụ', netherite_sword: 'Công cụ',
    leather_helmet: 'Giáp', leather_chestplate: 'Giáp', leather_leggings: 'Giáp', leather_boots: 'Giáp',
    gold_helmet: 'Giáp', gold_chestplate: 'Giáp', gold_leggings: 'Giáp', gold_boots: 'Giáp',
    iron_helmet: 'Giáp', iron_chestplate: 'Giáp', iron_leggings: 'Giáp', iron_boots: 'Giáp',
    diamond_helmet: 'Giáp', diamond_chestplate: 'Giáp', diamond_leggings: 'Giáp', diamond_boots: 'Giáp',
    netherite_helmet: 'Giáp', netherite_chestplate: 'Giáp', netherite_leggings: 'Giáp', netherite_boots: 'Giáp',
    stick: 'Nguyên liệu',
    blaze_powder: 'Nguyên liệu', eye_of_ender: 'Nguyên liệu', iron_ingot_craft: 'Nguyên liệu',
    golden_apple: 'Đồ ăn', enchanted_golden_apple: 'Đồ ăn'
};
const RECIPE_CAT_ORDER = ['Công cụ', 'Giáp', 'Khối', 'Trang trí', 'Nguyên liệu', 'Đồ ăn'];
function renderCraftingUI() {
    if (!craftingGridEl) return;
    craftingGridEl.innerHTML = '';
    const searchEl = document.getElementById('crafting-search');
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
    
    
    const visible = CRAFTING_RECIPES.filter(r => (!q || r.name.toLowerCase().includes(q) || r.id.includes(q)) && (craftingViaTable || r.basic));
    if (!craftingViaTable) {
        const note = document.createElement('div');
        note.className = 'recipe-cat-header';
        note.innerText = '🧰 Chế tạo nhanh — chỉ có công thức cơ bản. Chế Bàn chế tạo, đặt xuống rồi chuột phải vào bàn để mở đầy đủ công thức.';
        craftingGridEl.appendChild(note);
    }
    if (visible.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'recipe-cat-header';
        empty.innerText = 'Không tìm thấy công thức nào.';
        craftingGridEl.appendChild(empty);
    }
    for (const cat of RECIPE_CAT_ORDER) {
        const group = visible.filter(r => (RECIPE_CATS[r.id] || 'Khối') === cat);
        if (!group.length) continue;
        const header = document.createElement('div');
        header.className = 'recipe-cat-header';
        header.innerText = cat;
        craftingGridEl.appendChild(header);
        for (const recipe of group) {
            const resultDef = getItemDef(recipe.result);
            const alreadyUnlocked = recipe.unlock && unlockedCraftables.has(recipe.result);
            
            
            const ownsIt = recipe.unlock && !BLOCK_DEFS[recipe.result] && (hotbarSlots.includes(recipe.result) || offhandItem === recipe.result);
            const affordable = canAffordRecipe(recipe);
            const card = document.createElement('div');
            card.className = 'recipe-card' + (recipe.unlock && !alreadyUnlocked ? ' locked' : '');
            const ingredientsHtml = recipe.ingredients.map(([type, count]) => {
                const def = getMaterialDef(type);
                const have = getCraftingMaterialCount(type);
                const enough = have >= count;
                return `<span class="${enough ? '' : 'ingredient-missing'}">${def.name} ${have}/${count}</span>`;
            }).join(' + ');
            card.innerHTML = `
                <div class="recipe-result"></div>
                <div class="recipe-info">
                    <div class="recipe-name">${recipe.name}${recipe.unlock ? (alreadyUnlocked ? ' (đã mở khóa)' : ' (mở khóa)') : ''}</div>
                    <div class="recipe-ingredients">${ingredientsHtml}${recipe.hint ? `<br>${recipe.hint}` : ''}</div>
                </div>
                <button class="recipe-craft" data-recipe="${recipe.id}" ${(ownsIt || !affordable) ? 'disabled' : ''}>${ownsIt ? 'Đã có' : 'Chế tạo'}</button>
            `;
            paintItemPreview(card.querySelector('.recipe-result'), recipe.result);
            const button = card.querySelector('.recipe-craft');
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                craftRecipe(recipe.id);
            });
            craftingGridEl.appendChild(card);
        }
    }

    if (craftingHintEl) {
        const total = Array.from(craftingMaterials.values()).reduce((sum, n) => sum + n, 0);
        craftingHintEl.innerText = `Phá block để nhận nguyên liệu. Tổng nguyên liệu: ${total}.`;
    }
}

function craftRecipe(recipeId) {
    const recipe = CRAFTING_RECIPES.find(r => r.id === recipeId);
    if (!recipe) return false;
    
    
    
    
    const ownsIt = !BLOCK_DEFS[recipe.result] && (hotbarSlots.includes(recipe.result) || offhandItem === recipe.result);
    
    
    
    
    
    const TOOL_KINDS = new Set(['sword', 'pickaxe', 'axe', 'shovel', 'hoe', 'bow', 'shears', 'fishing_rod', 'flint_and_steel', 'bucket', 'armor']);
    const _toolDef = SPECIAL_ITEMS[recipe.result];
    const isSingleTool = !!_toolDef && (TOOL_KINDS.has(_toolDef.kind) || recipe.result === 'lighter');
    if (isSingleTool && ownsIt && recipe.result !== SPECIAL_ITEMS.eye_of_ender.id) {
        showNotice(`${recipe.name} bạn đã có rồi.`);
        return false;
    }
    if (!canAffordRecipe(recipe)) {
        showNotice('Bạn chưa đủ nguyên liệu để chế tạo.');
        return false;
    }

    consumeRecipeIngredients(recipe);
    
    
    if (gameMode !== 'creative') obtainedItems.add(recipe.result);

    if (recipe.unlock) {
        unlockedCraftables.add(recipe.result);
        
        
        if (recipe.result === SPECIAL_ITEMS.eye_of_ender.id) addCraftingMaterial('eye_of_ender', 1);
        
        
        
        if (BLOCK_DEFS[recipe.result]) {
            addCraftingMaterial(recipe.result, recipe.count || (recipe.result === BLOCK_TYPES.TORCH ? 4 : 1));
            updateHotbarUI();
        }
        if (!ITEM_ORDER.includes(recipe.result)) ITEM_ORDER.push(recipe.result);
        initHotbar();
        initInventory();
        showNotice(`Đã chế tạo ${recipe.name}! Đã thêm vào kho đồ.`);
    } else {
        
        
        if (FOOD_DEFS[recipe.result]) addFood(recipe.result, recipe.count || 1);
        else if (BLOCK_DEFS[recipe.result] || MATERIAL_DEFS[recipe.result] || typeof recipe.result === 'string') addCraftingMaterial(recipe.result, recipe.count || 1);
        
        
        if (BLOCK_DEFS[recipe.result]) updateHotbarUI();
        showNotice(FOOD_DEFS[recipe.result] ? `Đã chế tạo ${recipe.name}! (+1 đồ ăn)` : `Đã chế tạo ${recipe.name}! (+1 vào kho nguyên liệu)`);
    }

    if (recipe.result === 'pickaxe') unlockAdvancement('getting_an_upgrade');
    selectItem(recipe.result);
    playSound('craft');
    renderCraftingUI();
    return true;
}

let craftingViaTable = false; 
function openCrafting(viaTable = false) {
    if (isDead) return;
    if (craftingOpen) { 
        craftingViaTable = viaTable;
        const ct = document.getElementById('crafting-title'); if (ct) ct.innerText = viaTable ? '🛠 BÀN CHẾ TẠO' : '🛠 CHẾ TẠO NHANH';
        renderCraftingUI();
        return;
    }
    if (isUiOpen()) return;
    craftingOpen = true; genericPanelOpen = false;
    craftingViaTable = viaTable;
    const ct = document.getElementById('crafting-title'); if (ct) ct.innerText = viaTable ? '🛠 BÀN CHẾ TẠO' : '🛠 CHẾ TẠO NHANH';
    const cs = document.getElementById('crafting-search'); if (cs) cs.style.display = '';
    lookTouchId = null;
    clearKeys();
    exitPointerLockQuiet();
    if (craftingEl) craftingEl.classList.add('open');
    renderCraftingUI();
    playSound('inventory');
}

function closeCrafting() {
    if (!craftingOpen) return;
    craftingOpen = false; genericPanelOpen = false;
    craftingViaTable = false;
    const ct = document.getElementById('crafting-title'); if (ct) ct.innerText = '🛠 BÀN CHẾ TẠO';
    const cs = document.getElementById('crafting-search'); if (cs) cs.style.display = '';
    if (craftingEl) craftingEl.classList.remove('open');
    playSound('inventory');

    if (!isTouchMode && !isDead) {
        try {
            const promise = document.body.requestPointerLock();
            if (promise && promise.catch) {
                promise.catch(() => {
                    if (!isLocked && !isUiOpen()) blocker.style.display = 'flex';
                });
            }
            setTimeout(() => {
                if (!isLocked && !isUiOpen()) blocker.style.display = 'flex';
            }, 350);
        } catch (e) {
            blocker.style.display = 'flex';
        }
    }
}

function getHotbarKeyLabel(item, idx) {
    return String(idx + 1);
}

const TOOL_EMOJI = { lighter: '🔥', sword: '⚔️', axe: '🪓', pickaxe: '⛏️', diamond_pickaxe: '⛏️', bow: '🏹', eye_of_ender: '👁️' };
const blockPreviewCache = new Map();
function getBlockPreviewURL(type) {
    if (blockPreviewCache.has(type)) return blockPreviewCache.get(type);
    let url = '';
    try {
        const mat = getBlockMaterial(type);
        const m = Array.isArray(mat) ? mat[2] : mat; 
        if (m && m.map && m.map.image) url = m.map.image.toDataURL();
    } catch (e) { url = ''; }
    blockPreviewCache.set(type, url);
    return url;
}

function paintItemPreview(el, item) {
    if (!el) return;
    const def = getItemDef(item);
    el.style.backgroundImage = '';
    el.style.backgroundColor = def.color;
    el.style.fontSize = '';
    el.innerText = def.icon || '';
    if (typeof item === 'number' && BLOCK_DEFS[item]) {
        const url = getBlockPreviewURL(item);
        if (url) { el.style.backgroundImage = `url(${url})`; el.style.backgroundColor = 'transparent'; el.innerText = ''; }
    } else if (SPECIAL_ITEMS[item] && TOOL_EMOJI[item]) {
        el.style.backgroundColor = 'rgba(0,0,0,0.25)';
        el.innerText = TOOL_EMOJI[item];
        el.style.fontSize = '20px';
    }
}
function getItemDef(item) {
    if (SPECIAL_ITEMS[item]) return SPECIAL_ITEMS[item];
    if (typeof item === 'string') return MATERIAL_DEFS[item] || { name: item, color: '#cccccc', icon: '?' };
    return BLOCK_DEFS[Number(item)] || BLOCK_DEFS[BLOCK_TYPES.STONE];
}

function currentItemKey() {
    return hotbarSlots[selectedHotbarIndex];
}

function selectItem(item) {
    
    hotbarSlots[selectedHotbarIndex] = item;
    selectHotbarSlot(selectedHotbarIndex);
}

function getToolDamage() {
    const it = SPECIAL_ITEMS[selectedTool];
    let base = (it && typeof it.damage === 'number') ? it.damage : 1; 
    const ench = toolEnchants.get(selectedTool);
    if (ench && ench.sharpness) base += 0.5 * (ench.sharpness + 1); 
    if (ench && ench.smite) base += 1.25 * ench.smite; 
    return base;
}

function getToolTierInfo(tool) {
    const it = SPECIAL_ITEMS[tool];
    if (!it || !it.kind) return { kind: 'none', speed: 1, tier: 0 };
    return { kind: it.kind, speed: it.speed || 1, tier: it.tier || 0 };
}
const SHOVEL_TYPES = [BLOCK_TYPES.DIRT, BLOCK_TYPES.SAND, BLOCK_TYPES.GRAVEL, BLOCK_TYPES.SNOW, BLOCK_TYPES.CLAY, BLOCK_TYPES.GRASS, 56, 57, 58, 72];

function getToolBreakBonus(type) {
    
    
    const t = getToolTierInfo(selectedTool);
    if (t.kind === 'pickaxe') {
        if ([
            BLOCK_TYPES.STONE, BLOCK_TYPES.COBBLESTONE, BLOCK_TYPES.MOSSY_COBBLESTONE,
            BLOCK_TYPES.COAL_ORE, BLOCK_TYPES.IRON_ORE, BLOCK_TYPES.GOLD_ORE,
            BLOCK_TYPES.DIAMOND_ORE, BLOCK_TYPES.OBSIDIAN, BLOCK_TYPES.ICE,
            BLOCK_TYPES.GLOWSTONE, BLOCK_TYPES.BRICK
        ].includes(type)) return 1;
    }
    if (t.kind === 'axe') {
        if ([
            BLOCK_TYPES.WOOD, BLOCK_TYPES.PLANKS, BLOCK_TYPES.LEAVES,
            BLOCK_TYPES.BOOKSHELF, BLOCK_TYPES.HAY, BLOCK_TYPES.CRAFTING_TABLE,
            BLOCK_TYPES.BED
        ].includes(type)) return 1;
    }
    return 0;
}

function initHotbar() {
    hotbarEl.innerHTML = '';
    hotbarSlots.forEach((item, idx) => {
        const def = getItemDef(item);
        const slot = document.createElement('div');
        slot.className = 'hotbar-slot';
        slot.dataset.item = String(item);
        slot.innerHTML = `
            <span class="slot-key">${idx + 1}</span>
            <div class="slot-preview"></div>
            <span class="slot-name">${def.name}</span>
            <span class="slot-count"></span>
            <div class="durability-bar"><div class="durability-fill"></div></div>
        `;
        slot.addEventListener('click', (e) => {
            e.stopPropagation();
            if (suppressNextClick) return;
            selectHotbarSlot(idx);
        });
        slot.addEventListener('mousedown', (e) => e.stopPropagation());
        slot.draggable = true;
        slot.addEventListener('dragstart', (e) => {
            if (hotbarSlots[idx] === null || hotbarSlots[idx] === undefined) { e.preventDefault(); return; }
            e.dataTransfer.setData('text/plain', String(hotbarSlots[idx]));
            e.dataTransfer.effectAllowed = 'move';
            startDrag(hotbarSlots[idx], 'hotbar', idx, e.clientX, e.clientY);
        });
        slot.addEventListener('dragend', () => cancelDrag());
        slot.addEventListener('dragover', (e) => {
            if (!dragState) return;
            e.preventDefault(); e.dataTransfer.dropEffect = 'move';
            slot.classList.add('drag-over');
        });
        slot.addEventListener('dragleave', () => slot.classList.remove('drag-over'));
        slot.addEventListener('drop', (e) => { e.preventDefault(); endDragOnHotbar(idx); });
        bindTouchDrag(slot, item, 'hotbar', idx);
        hotbarEl.appendChild(slot);
    });
    updateHotbarUI();
}

function updateHotbarUI() {
    document.querySelectorAll('.hotbar-slot').forEach((slot, i) => {
        const item = hotbarSlots[i];
        slot.classList.toggle('active', i === selectedHotbarIndex);
        const prev = slot.querySelector('.slot-preview');
        const nm = slot.querySelector('.slot-name');
        const countEl = slot.querySelector('.slot-count');
        if (item === undefined || item === null) {
            slot.dataset.item = '';
            if (prev) { prev.style.backgroundImage = ''; prev.style.backgroundColor = 'transparent'; prev.innerText = ''; }
            if (nm) nm.innerText = '';
            if (countEl) countEl.innerText = '';
            return;
        }
        slot.dataset.item = String(item);
        const def = getItemDef(item);
        if (prev) paintItemPreview(prev, item);
        if (nm) nm.innerText = def.name;
        if (countEl) {
            countEl.innerText = gameMode === 'survival' && BLOCK_DEFS[Number(item)]
                ? String(getBlockCount(Number(item))) : '';
        }
        
        const durFill = slot.querySelector('.durability-fill');
        const durBar = slot.querySelector('.durability-bar');
        if (durFill && durBar) {
            if (typeof item === 'string' && SPECIAL_ITEMS[item] && toolDurability.has(item)) {
                const d = getToolDurability(item);
                const maxD = getToolMaxDurability(item);
                const frac = Math.max(0, d) / maxD;
                durBar.style.display = 'block';
                durFill.style.width = `${Math.round(frac * 100)}%`;
                durFill.style.background = frac > 0.5 ? '#4caf50' : frac > 0.2 ? '#ff9800' : '#f44336';
            } else {
                durBar.style.display = 'none';
            }
        }
        
        if (typeof item === 'string' && SPECIAL_ITEMS[item] && toolDurability.has(item)) {
            slot.title = `${def.name} — Độ bền: ${getToolDurability(item)}/${getToolMaxDurability(item)}`;
        } else if (def && def.name) {
            slot.title = def.name;
        }
    });
    updateInventorySelection();
    updateOffhandUI();
}


let dragState = null; 
let dragGhostEl = null;
let suppressNextClick = false;
let ptrDrag = null;
function getDragGhost() { if (!dragGhostEl) dragGhostEl = document.getElementById('drag-ghost'); return dragGhostEl; }
function showDragGhost(item, x, y) {
    const g = getDragGhost(); if (!g) return;
    g.style.display = 'flex';
    g.style.left = (x - 22) + 'px'; g.style.top = (y - 22) + 'px';
    const def = getItemDef(item);
    g.style.backgroundColor = def.color;
    g.style.backgroundImage = '';
    g.innerText = def.icon || '';
    if (typeof item === 'number' && BLOCK_DEFS[item]) {
        const url = getBlockPreviewURL(item);
        if (url) { g.style.backgroundImage = `url(${url})`; g.style.backgroundColor = 'transparent'; g.innerText = ''; }
    } else if (SPECIAL_ITEMS[item] && TOOL_EMOJI[item]) { g.innerText = TOOL_EMOJI[item]; }
}
function hideDragGhost() { const g = getDragGhost(); if (g) g.style.display = 'none'; }
function clearDragHighlights() { document.querySelectorAll('.hotbar-slot.drag-over').forEach(s => s.classList.remove('drag-over')); }
function assignHotbarSlot(idx, item) {
    if (idx < 0 || idx >= hotbarSlots.length) return;
    hotbarSlots[idx] = item;
    selectHotbarSlot(idx);
}
function startDrag(item, from, fromIndex, x, y) {
    dragState = { item, from, fromIndex };
    showDragGhost(item, x, y);
}
function finishDragClickSuppress() { suppressNextClick = true; setTimeout(() => { suppressNextClick = false; }, 80); }
function endDragOnHotbar(idx) {
    if (!dragState) return;
    const { item, from, fromIndex } = dragState;
    if (from === 'hotbar' && fromIndex === idx) { selectHotbarSlot(idx); }
    else if (from === 'hotbar') {
        const tmp = hotbarSlots[idx]; hotbarSlots[idx] = item; hotbarSlots[fromIndex] = tmp;
        selectHotbarSlot(idx);
    } else { assignHotbarSlot(idx, item); }
    dragState = null; hideDragGhost(); clearDragHighlights();
    finishDragClickSuppress();
}
function endDragOnInventory() {
    if (!dragState) return;
    if (dragState.from === 'hotbar') {
        hotbarSlots[dragState.fromIndex] = null;
        if (selectedHotbarIndex === dragState.fromIndex) selectHotbarSlot(Math.max(0, dragState.fromIndex - 1));
        updateHotbarUI();
        showNotice('Đã lấy vật phẩm ra khỏi thanh công cụ.');
    }
    dragState = null; hideDragGhost(); clearDragHighlights();
    finishDragClickSuppress();
}
function cancelDrag() { dragState = null; hideDragGhost(); clearDragHighlights(); if (ptrDrag) { clearTimeout(ptrDrag.timer); ptrDrag = null; } }
function hotbarSlotIndexFromPoint(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return -1;
    const slot = el.closest ? el.closest('.hotbar-slot') : null;
    if (!slot) return -1;
    return [...document.querySelectorAll('.hotbar-slot')].indexOf(slot);
}
function highlightSlotAtPoint(x, y) {
    clearDragHighlights();
    const idx = hotbarSlotIndexFromPoint(x, y);
    if (idx >= 0) {
        const slot = document.querySelectorAll('.hotbar-slot')[idx];
        if (slot) slot.classList.add('drag-over');
    }
    return idx;
}

function bindTouchDrag(el, item, from, fromIndex) {
    el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse') return;
        if (from === 'hotbar' && (item === null || item === undefined)) return;
        ptrDrag = { item, from, fromIndex, x0: e.clientX, y0: e.clientY,
            timer: setTimeout(() => { startDrag(item, from, fromIndex, e.clientX, e.clientY); el.classList.add('dragging'); }, 250) };
    });
    el.addEventListener('pointermove', (e) => {
        if (!ptrDrag) return;
        if (dragState) { showDragGhost(dragState.item, e.clientX, e.clientY); highlightSlotAtPoint(e.clientX, e.clientY); }
        else if (Math.hypot(e.clientX - ptrDrag.x0, e.clientY - ptrDrag.y0) > 12) { clearTimeout(ptrDrag.timer); ptrDrag = null; }
    });
    const finishPtr = (e) => {
        if (!ptrDrag && !dragState) return;
        const wasDragging = !!dragState;
        if (ptrDrag) { clearTimeout(ptrDrag.timer); ptrDrag = null; }
        el.classList.remove('dragging');
        if (!wasDragging) return;
        const idx = hotbarSlotIndexFromPoint(e.clientX, e.clientY);
        if (idx >= 0) endDragOnHotbar(idx);
        else if (e.target && e.target.closest && e.target.closest('#inventory-panel')) endDragOnInventory();
        else cancelDrag();
    };
    el.addEventListener('pointerup', finishPtr);
    el.addEventListener('pointercancel', () => { if (ptrDrag) { clearTimeout(ptrDrag.timer); ptrDrag = null; } el.classList.remove('dragging'); cancelDrag(); });
}
document.addEventListener('touchmove', (e) => { if (dragState) e.preventDefault(); }, { passive: false });







const INV_STORAGE_COUNT = 27;
const INV_SINGLE_KINDS = new Set(['armor', 'sword', 'pickaxe', 'axe', 'shovel', 'hoe', 'bow', 'shears', 'fishing_rod', 'flint_and_steel', 'bucket', 'boat', 'shield', 'totem', 'saddle', 'spyglass', 'horse']);
const INV_SINGLE_IDS = new Set(['lighter', 'elytra']);
function getMaxStack(id) {
    const def = SPECIAL_ITEMS[id];
    if (def) {
        if (INV_SINGLE_KINDS.has(def.kind) || INV_SINGLE_IDS.has(id)) return 1;
        if (id === 'ender_pearl') return 16;
        return 64;
    }
    if (id === BLOCK_TYPES.BED) return 1; 
    return 64;
}
let invSlots = Array.from({ length: INV_STORAGE_COUNT }, () => null); 
let invCursor = null; 
let invCraftGrid = [null, null, null, null]; 
let invCraftResult = null; 
let invLedgerSnap = null; 
let invOverflow = new Map(); 
let invCreativePage = 0; 
let invDrag = null; 



const INV_LOG_IDS = [BLOCK_TYPES.WOOD, BLOCK_TYPES.BIRCH_LOG, BLOCK_TYPES.SPRUCE_LOG, BLOCK_TYPES.JUNGLE_LOG, BLOCK_TYPES.ACACIA_LOG, BLOCK_TYPES.DARK_OAK_LOG];
const INV2X2_RECIPES = [
    { id: 'planks', result: BLOCK_TYPES.PLANKS, count: 1, ingredients: [[INV_LOG_IDS, 1]] },
    { id: 'stick', result: 'stick', count: 4, ingredients: [[BLOCK_TYPES.PLANKS, 2]] },
    { id: 'crafting_table', result: BLOCK_TYPES.CRAFTING_TABLE, count: 1, ingredients: [[BLOCK_TYPES.PLANKS, 4]] },
    { id: 'torch', result: BLOCK_TYPES.TORCH, count: 4, ingredients: [['stick', 1], ['coal', 1]] },
    { id: 'flint_and_steel', result: SPECIAL_ITEMS.lighter.id, count: 1, ingredients: [['flint', 1], ['iron_ingot', 1]] },
    { id: 'eye_of_ender', result: SPECIAL_ITEMS.eye_of_ender.id, count: 1, ingredients: [['ender_pearl', 1], ['blaze_powder', 1]] },
];



function invEquipmentReserved() {
    const m = new Map();
    const addSingle = (id) => { if (id !== null && id !== undefined && getMaxStack(id) === 1) m.set(id, (m.get(id) || 0) + 1); };
    const addOffhand = (id) => { if (id !== null && id !== undefined) m.set(id, (m.get(id) || 0) + 1); }; 
    for (const s of hotbarSlots) addSingle(s);
    for (const s of Object.values(armorSlots)) addSingle(s);
    addOffhand(offhandItem);
    return m;
}
function invSlotTotal(id) {
    let n = 0;
    for (const s of invSlots) if (s && s.id === id) n += s.count;
    return n;
}
function invStoreStack(id, count) {
    
    if (count <= 0) return 0;
    const max = getMaxStack(id);
    for (let i = 0; i < invSlots.length && count > 0; i++) {
        const s = invSlots[i];
        if (s && s.id === id && s.count < max) { const a = Math.min(max - s.count, count); s.count += a; count -= a; }
    }
    for (let i = 0; i < invSlots.length && count > 0; i++) {
        if (!invSlots[i]) { const put = Math.min(max, count); invSlots[i] = { id, count: put }; count -= put; }
    }
    return count;
}
function invReconcileSlots() {
    
    if (gameMode === 'creative') return; 
    const equip = invEquipmentReserved();
    const gridTotal = new Map();
    for (const s of invCraftGrid) if (s) gridTotal.set(s.id, (gridTotal.get(s.id) || 0) + s.count);
    const desired = new Map();
    const addDesired = (map) => {
        for (const [id, n] of map) {
            if (n <= 0) continue;
            const d = n - (equip.get(id) || 0) - (gridTotal.get(id) || 0) - (invOverflow.get(id) || 0);
            if (d > 0) desired.set(id, (desired.get(id) || 0) + d);
        }
    };
    addDesired(craftingMaterials); addDesired(foodInventory);
    
    for (let i = invSlots.length - 1; i >= 0; i--) {
        const s = invSlots[i]; if (!s) continue;
        const have = invSlotTotal(s.id), want = desired.get(s.id) || 0;
        if (have > want) { const cut = Math.min(s.count, have - want); s.count -= cut; if (s.count <= 0) invSlots[i] = null; }
    }
    
    const place = (id, need) => {
        need -= 0;
        let left = need;
        left = invStoreStack(id, left);
        return left;
    };
    for (const [id, d] of desired) {
        const have = invSlotTotal(id);
        if (have < d) place(id, d - have);
    }
    for (const [id, n] of [...invOverflow.entries()]) {
        if (n <= 0) { invOverflow.delete(id); continue; }
        const left = invStoreStack(id, n);
        if (left <= 0) invOverflow.delete(id); else invOverflow.set(id, left);
    }
}
function invOpen() {
    invCursor = null;
    invDrag = null;
    invLedgerSnap = { materials: new Map(craftingMaterials), food: new Map(foodInventory) };
    invCreativePage = 0;
    if (gameMode === 'creative') {
        invSlots = Array.from({ length: INV_STORAGE_COUNT }, () => null);
    } else {
        invReconcileSlots();
    }
    invUpdateCraftResult();
}
function invWriteBack() {
    
    
    
    if (invCursor) {
        const left = invStoreStack(invCursor.id, invCursor.count);
        if (left > 0) spawnDrop(invCursor.id, player.position.x, player.position.y + 0.5, player.position.z, left);
        invCursor = null;
    }
    invUpdateCursorEl();
    if (gameMode === 'creative') return;
    const totals = new Map();
    const add = (id, n) => { if (id !== null && id !== undefined && n > 0) totals.set(id, (totals.get(id) || 0) + n); };
    for (const s of invSlots) if (s) add(s.id, s.count);
    for (const s of invCraftGrid) if (s) add(s.id, s.count);
    for (const [id, n] of invEquipmentReserved()) add(id, n);
    for (const [id, n] of invOverflow) add(id, n);
    if (invLedgerSnap) {
        for (const [id, now] of craftingMaterials) { const d = now - (invLedgerSnap.materials.get(id) || 0); if (d !== 0) add(id, d); }
        for (const [id, now] of foodInventory) { const d = now - (invLedgerSnap.food.get(id) || 0); if (d !== 0) add(id, d); }
    }
    craftingMaterials.clear();
    foodInventory.clear();
    for (const [id, n] of totals) {
        if (n <= 0) continue;
        if (FOOD_DEFS[id]) foodInventory.set(id, n);
        else craftingMaterials.set(id, n);
    }
    updateHotbarUI(); renderFoodHud();
}

function invCursorTake(slot) {
    
    if (!slot || invCursor) return false;
    invCursor = { id: slot.id, count: slot.count, dur: slot.dur };
    return true;
}
function invCursorPlace(slotObj, isRight) {
    
    
    if (!invCursor) return 'none';
    const cur = invCursor;
    if (!slotObj) {
        if (isRight) { invCursor = { id: cur.id, count: 1, dur: cur.dur }; return 'placed'; }
        invCursor = null; return 'placed';
    }
    if (slotObj.id === cur.id) {
        const max = getMaxStack(cur.id);
        if (slotObj.count >= max) return 'none';
        const move = isRight ? 1 : Math.min(max - slotObj.count, cur.count);
        slotObj.count += move; cur.count -= move;
        if (cur.count <= 0) invCursor = null;
        return 'merged';
    }
    
    const tmp = { id: slotObj.id, count: slotObj.count, dur: slotObj.dur };
    slotObj.id = cur.id; slotObj.count = cur.count; slotObj.dur = cur.dur;
    invCursor = tmp;
    return 'swapped';
}
function invClickStorage(i, e) {
    const isRight = e && e.button === 2;
    const isShift = e && e.shiftKey;
    if (gameMode === 'creative') { invClickCreativeStorage(i, e); return; }
    if (isShift) { invShiftClickStorage(i); return; }
    const slot = invSlots[i];
    if (!invCursor) {
        if (!slot) return;
        if (isRight && slot.count > 1) {
            const half = Math.ceil(slot.count / 2);
            invCursor = { id: slot.id, count: half, dur: slot.dur };
            slot.count -= half;
            if (slot.count <= 0) invSlots[i] = null;
        } else {
            invCursor = { id: slot.id, count: slot.count, dur: slot.dur };
            invSlots[i] = null;
        }
    } else {
        if (!slot) {
            if (isRight) { invSlots[i] = { id: invCursor.id, count: 1, dur: invCursor.dur }; invCursor.count -= 1; if (invCursor.count <= 0) invCursor = null; }
            else { invSlots[i] = { id: invCursor.id, count: invCursor.count, dur: invCursor.dur }; invCursor = null; }
        } else {
            const res = invCursorPlace(slot, isRight);
            if (res === 'swapped') {  }
        }
    }
    invAfterChange();
}
function invShiftClickStorage(i) {
    
    
    const slot = invSlots[i];
    if (!slot) return;
    const id = slot.id;
    if (hotbarSlots.includes(id)) {
        
        const idx = hotbarSlots.indexOf(id);
        hotbarSlots[idx] = null;
        if (getMaxStack(id) === 1) invStoreStack(id, 1); 
        selectHotbarSlot(Math.max(0, idx - 1));
        showNotice(`Đã gỡ ${getItemDef(id).name} khỏi thanh công cụ.`);
    } else {
        let idx = hotbarSlots.findIndex(s => s === null || s === undefined);
        if (idx < 0) idx = selectedHotbarIndex;
        const old = hotbarSlots[idx];
        hotbarSlots[idx] = id;
        if (getMaxStack(id) === 1) invSlots[i] = null; 
        if (old !== null && old !== undefined && getMaxStack(old) === 1) invStoreStack(old, 1); 
        selectHotbarSlot(idx);
    }
    invAfterChange();
}
function invDoubleClickStorage(i) {
    
    if (invCursor) return;
    const slot = invSlots[i];
    if (!slot) return;
    const id = slot.id, max = getMaxStack(id);
    let got = 0;
    for (let j = 0; j < invSlots.length && got < max; j++) {
        const s = invSlots[j];
        if (s && s.id === id) { const take = Math.min(max - got, s.count); got += take; s.count -= take; if (s.count <= 0) invSlots[j] = null; }
    }
    if (got > 0) { invCursor = { id, count: got }; invAfterChange(); }
}
function invClickCreativeStorage(i, e) {
    
    
    const page = invCreativeItems().items;
    const id = page[i];
    if (e && e.shiftKey) {
        if (id === undefined || id === null) return;
        let idx = hotbarSlots.findIndex(s => s === null || s === undefined);
        if (idx < 0) idx = selectedHotbarIndex;
        hotbarSlots[idx] = id;
        selectHotbarSlot(idx);
        invAfterChange();
        return;
    }
    if (!invCursor) {
        if (id === undefined || id === null) return;
        invCursor = { id, count: getMaxStack(id) };
    } else {
        invCursor = null; 
        showNotice('Đã xóa đồ trên chuột (kho Sáng tạo).');
    }
    invAfterChange();
}
function invCreativeItems() {
    const q = (document.getElementById('inv-search') ? document.getElementById('inv-search').value : '').trim().toLowerCase();
    let list = ITEM_ORDER;
    if (q) list = ITEM_ORDER.filter(it => { const d = getItemDef(it); return d.name.toLowerCase().includes(q) || String(it).toLowerCase().includes(q); });
    const pages = Math.max(1, Math.ceil(list.length / INV_STORAGE_COUNT));
    if (invCreativePage >= pages) invCreativePage = pages - 1;
    if (invCreativePage < 0) invCreativePage = 0;
    return { items: list.slice(invCreativePage * INV_STORAGE_COUNT, (invCreativePage + 1) * INV_STORAGE_COUNT), page: invCreativePage, pages };
}
function invClickCraft(i, e) {
    const isRight = e && e.button === 2;
    const slot = invCraftGrid[i];
    if (!invCursor) {
        if (!slot) return;
        if (isRight && slot.count > 1) {
            const half = Math.ceil(slot.count / 2);
            invCursor = { id: slot.id, count: half };
            slot.count -= half;
            if (slot.count <= 0) invCraftGrid[i] = null;
        } else {
            invCursor = { id: slot.id, count: slot.count };
            invCraftGrid[i] = null;
        }
    } else {
        if (!slot) {
            if (isRight) { invCraftGrid[i] = { id: invCursor.id, count: 1 }; invCursor.count -= 1; if (invCursor.count <= 0) invCursor = null; }
            else { invCraftGrid[i] = { id: invCursor.id, count: invCursor.count }; invCursor = null; }
        } else invCursorPlace(slot, isRight);
    }
    invUpdateCraftResult();
    invAfterChange();
}
function invGridCounts() {
    const m = new Map();
    for (const s of invCraftGrid) if (s) m.set(s.id, (m.get(s.id) || 0) + s.count);
    return m;
}
function invMatchRecipe(recipe, counts) {
    let total = 0;
    for (const [idOrList, need] of recipe.ingredients) {
        const ids = Array.isArray(idOrList) ? idOrList : [idOrList];
        let have = 0;
        for (const id of ids) have += counts.get(id) || 0;
        if (have < need) return false;
        total += need;
    }
    let gridTotal = 0;
    for (const n of counts.values()) gridTotal += n;
    return gridTotal === total; 
}
function invUpdateCraftResult() {
    const counts = invGridCounts();
    invCraftResult = null;
    if (counts.size === 0) return;
    for (const r of INV2X2_RECIPES) {
        if (invMatchRecipe(r, counts)) { invCraftResult = { id: r.result, count: r.count, recipe: r }; return; }
    }
}
function invConsumeGrid(recipe) {
    for (const [idOrList, need] of recipe.ingredients) {
        const ids = Array.isArray(idOrList) ? idOrList : [idOrList];
        let left = need;
        for (let i = 0; i < invCraftGrid.length && left > 0; i++) {
            const s = invCraftGrid[i];
            if (s && ids.includes(s.id)) { const take = Math.min(left, s.count); s.count -= take; left -= take; if (s.count <= 0) invCraftGrid[i] = null; }
        }
    }
}
function invClickResult(e) {
    if (!invCraftResult) return;
    const r = invCraftResult.recipe;
    const isShift = e && e.shiftKey;
    if (isShift) {
        
        let made = 0;
        while (invCraftResult && made < 64) {
            invConsumeGrid(r);
            const left = invStoreStack(r.result, r.count);
            if (left > 0) { spawnDrop(r.result, player.position.x, player.position.y + 0.5, player.position.z, left); }
            made++;
            if (gameMode !== 'creative') obtainedItems.add(r.result);
            invUpdateCraftResult();
        }
        if (made > 0) showNotice(`Đã chế tạo ${getItemDef(r.result).name} x${made * r.count}!`);
        invAfterChange();
        return;
    }
    if (!invCursor) {
        invConsumeGrid(r);
        invCursor = { id: r.result, count: r.count };
        if (gameMode !== 'creative') obtainedItems.add(r.result);
        invUpdateCraftResult();
        invAfterChange();
        return;
    }
    if (invCursor.id === r.result) {
        const max = getMaxStack(r.result);
        if (invCursor.count < max) {
            const add = Math.min(max - invCursor.count, r.count);
            invConsumeGrid(r);
            invCursor.count += add;
            if (gameMode !== 'creative') obtainedItems.add(r.result);
            invUpdateCraftResult();
            invAfterChange();
        }
    }
}
function invClickArmorSlot(slot) {
    
    
    const worn = armorSlots[slot];
    if (!invCursor) {
        if (!worn) return;
        invCursor = { id: worn, count: 1, dur: armorDurability[slot] || undefined };
        armorSlots[slot] = null;
        armorDurability[slot] = 0;
        renderArmorSlots(); updateLocalAvatarArmor();
        invAfterChange();
        return;
    }
    const def = SPECIAL_ITEMS[invCursor.id];
    if (!def || def.kind !== 'armor' || def.armorSlot !== slot) {
        showNotice(`Ô này chỉ mặc được đồ ${slot === 'helmet' ? 'mũ' : slot === 'chestplate' ? 'áo giáp' : slot === 'leggings' ? 'quần' : 'giày'}.`);
        return;
    }
    const oldDur = armorDurability[slot] || 0;
    const newDur = invCursor.dur || def.durability || 100;
    invCursor = worn ? { id: worn, count: 1, dur: oldDur || undefined } : null;
    armorSlots[slot] = def.id;
    armorDurability[slot] = newDur;
    renderArmorSlots(); updateLocalAvatarArmor();
    showNotice(`🛡️ Đã mặc ${def.name}! (Giáp: ${getArmorPoints()} điểm)`);
    playSound('craft');
    if (def.id.startsWith('iron_')) unlockAdvancement('suit_up');
    if (['diamond_helmet', 'diamond_chestplate', 'diamond_leggings', 'diamond_boots'].every(s => armorSlots[SPECIAL_ITEMS[s].armorSlot] === s)) unlockAdvancement('cover_me_with_diamonds');
    invAfterChange();
}
function invClickOffhand() {
    
    
    if (!invCursor) {
        if (!offhandItem) return;
        invCursor = { id: offhandItem, count: 1 }; 
        offhandItem = null;
        updateOffhandUI();
        invAfterChange();
        return;
    }
    const def = SPECIAL_ITEMS[invCursor.id];
    if (def && def.kind === 'armor') {
        showNotice('Giáp không cầm được ở tay phụ — hãy mặc vào ô giáp.');
        return;
    }
    const old = offhandItem;
    if (getMaxStack(invCursor.id) === 1) {
        offhandItem = invCursor.id;
        invCursor = old ? { id: old, count: 1 } : null;
    } else {
        
        offhandItem = invCursor.id;
        invCursor.count -= 1;
        if (invCursor.count <= 0) invCursor = null;
        if (old) { const left = invStoreStack(old, 1); if (left > 0) invCursor = { id: old, count: left }; }
    }
    updateOffhandUI();
    invAfterChange();
}
function invClickHotbarRow(i, e) {
    
    
    if (e && e.shiftKey) {
        const old = hotbarSlots[i];
        hotbarSlots[i] = null;
        if (old !== null && old !== undefined && getMaxStack(old) === 1) invStoreStack(old, 1);
        selectHotbarSlot(Math.max(0, i - 1));
        invAfterChange();
        return;
    }
    if (!invCursor) { selectHotbarSlot(i); invAfterChange(); return; }
    if (getMaxStack(invCursor.id) === 1) {
        const old = hotbarSlots[i];
        hotbarSlots[i] = invCursor.id;
        invCursor = (old !== null && old !== undefined && getMaxStack(old) === 1) ? { id: old, count: 1 } : null;
        if (old !== null && old !== undefined && getMaxStack(old) !== 1) {  }
        selectHotbarSlot(i);
        invAfterChange();
        return;
    }
    showNotice('Hotbar chỉ gán đồ — bấm Shift+click trên ô kho để gán nhanh.');
}
function invAfterChange() {
    renderInventoryGrid(document.getElementById('inv-search') ? document.getElementById('inv-search').value : '');
    renderArmorSlots();
    updateOffhandUI();
    updateHotbarUI();
    invUpdateCursorEl();
}
function invUpdateCursorEl() {
    const el = document.getElementById('inv-cursor');
    if (!el) return;
    if (!invCursor || !inventoryOpen) { el.style.display = 'none'; return; }
    el.style.display = 'flex';
    const pv = el.querySelector('.inv-preview');
    const cnt = el.querySelector('.inv-count');
    if (pv) paintItemPreview(pv, invCursor.id);
    if (cnt) cnt.innerText = invCursor.count > 1 ? String(invCursor.count) : '';
}
document.addEventListener('pointermove', (e) => {
    if (!inventoryOpen || !invCursor) return;
    const el = document.getElementById('inv-cursor');
    if (el) { el.style.left = (e.clientX - 22) + 'px'; el.style.top = (e.clientY - 22) + 'px'; }
});
let invSearchBound = false;
function renderInventoryGrid(filter) {
    if (!inventoryGridEl) return;
    const q = (filter || '').trim().toLowerCase();
    const isCreative = gameMode === 'creative';
    const pager = document.getElementById('inv-pager');
    inventoryGridEl.innerHTML = '';
    if (isCreative) {
        
        const { items, page, pages } = invCreativeItems();
        for (let k = 0; k < INV_STORAGE_COUNT; k++) {
            const id = items[k];
            const slot = document.createElement('div');
            slot.className = 'inv-slot';
            slot.dataset.idx = String(k);
            if (id !== undefined && id !== null) {
                slot.innerHTML = `<div class="inv-preview"></div><span class="inv-count">${getMaxStack(id) > 1 ? getMaxStack(id) : ''}</span>`;
                paintItemPreview(slot.querySelector('.inv-preview'), id);
                slot.title = getItemDef(id).name + ' — Sáng tạo: bấm để lấy 1 stack';
            }
            slot.addEventListener('click', (e) => { e.stopPropagation(); if (suppressNextClick) return; invClickCreativeStorage(k, e); });
            slot.addEventListener('contextmenu', (e) => { e.preventDefault(); });
            bindInvSlotDrag(slot, 'storage', k);
            inventoryGridEl.appendChild(slot);
        }
        if (pager) {
            pager.style.display = 'flex';
            const lbl = document.getElementById('inv-page-label');
            if (lbl) lbl.innerText = `Trang ${page + 1}/${pages}`;
        }
    } else {
        if (pager) pager.style.display = 'none';
        for (let i = 0; i < INV_STORAGE_COUNT; i++) {
            const s = invSlots[i];
            const slot = document.createElement('div');
            slot.className = 'inv-slot';
            slot.dataset.idx = String(i);
            if (s) {
                slot.innerHTML = `<div class="inv-preview"></div><span class="inv-count">${s.count > 1 ? s.count : ''}</span>`;
                paintItemPreview(slot.querySelector('.inv-preview'), s.id);
                const def = getItemDef(s.id);
                slot.title = def.name + (s.count > 1 ? ` x${s.count}` : '');
                if (q && !def.name.toLowerCase().includes(q) && !String(s.id).toLowerCase().includes(q)) slot.classList.add('filtered-out');
            }
            slot.addEventListener('click', (e) => { e.stopPropagation(); if (suppressNextClick) return; invClickStorage(i, e); });
            slot.addEventListener('dblclick', (e) => { e.stopPropagation(); if (suppressNextClick) return; invDoubleClickStorage(i); });
            slot.addEventListener('contextmenu', (e) => { e.preventDefault(); if (suppressNextClick) return; invClickStorage(i, { button: 2, shiftKey: e.shiftKey }); });
            bindInvSlotDrag(slot, 'storage', i);
            inventoryGridEl.appendChild(slot);
        }
        if (!invSlots.some(s => s) && !invOverflow.size) {
            const empty = document.createElement('div');
            empty.innerText = 'Kho trống — hãy đào block, chặt gỗ để thu thập đồ!';
            empty.style.cssText = 'color:#bbb;grid-column:1/-1;text-align:center;padding:8px;';
            inventoryGridEl.appendChild(empty);
        }
    }
    renderInvHotbarRow();
    renderInvCraftArea();
    if (inventoryOpen) { renderArmorSlots(); updateOffhandUI(); invUpdateCursorEl(); }
}
function renderInvHotbarRow() {
    const row = document.getElementById('inv-hotbar-row');
    if (!row) return;
    row.innerHTML = '';
    for (let i = 0; i < hotbarSlots.length; i++) {
        const item = hotbarSlots[i];
        const slot = document.createElement('div');
        slot.className = 'inv-slot' + (i === selectedHotbarIndex ? ' active' : '');
        slot.dataset.idx = String(i);
        if (item !== null && item !== undefined) {
            const cnt = (typeof item === 'number' && BLOCK_DEFS[item]) ? getBlockCount(item) : '';
            slot.innerHTML = `<div class="inv-preview"></div><span class="inv-count">${cnt || ''}</span>`;
            paintItemPreview(slot.querySelector('.inv-preview'), item);
            slot.title = getItemDef(item).name + ' — bấm để chọn';
        } else {
            slot.title = `Ô hotbar ${i + 1} (trống)`;
        }
        slot.addEventListener('click', (e) => { e.stopPropagation(); if (suppressNextClick) return; invClickHotbarRow(i, e); });
        slot.addEventListener('contextmenu', (e) => { e.preventDefault(); });
        bindInvSlotDrag(slot, 'hotbar', i);
        row.appendChild(slot);
    }
}
function renderInvCraftArea() {
    document.querySelectorAll('.inv-craft-slot').forEach(el => {
        const i = Number(el.dataset.craft);
        const s = invCraftGrid[i];
        const pv = el.querySelector('.inv-preview');
        const oldCnt = el.querySelector('.inv-count');
        if (oldCnt) oldCnt.remove();
        if (s) {
            if (pv) paintItemPreview(pv, s.id);
            el.title = getItemDef(s.id).name + (s.count > 1 ? ` x${s.count}` : '');
            if (s.count > 1) { const c = document.createElement('span'); c.className = 'inv-count'; c.innerText = String(s.count); el.appendChild(c); }
        } else {
            if (pv) { pv.style.backgroundImage = ''; pv.style.backgroundColor = 'transparent'; pv.innerText = ''; }
            el.title = 'Ô chế tạo';
        }
    });
    const res = document.getElementById('inv-craft-result');
    if (res) {
        const pv = res.querySelector('.inv-preview');
        const cnt = res.querySelector('.inv-count');
        if (invCraftResult) {
            if (pv) paintItemPreview(pv, invCraftResult.id);
            if (cnt) cnt.innerText = invCraftResult.count > 1 ? String(invCraftResult.count) : '';
            res.title = getItemDef(invCraftResult.id).name + ` x${invCraftResult.count} — bấm để lấy (Shift+click lấy hết)`;
        } else {
            if (pv) { pv.style.backgroundImage = ''; pv.style.backgroundColor = 'transparent'; pv.innerText = ''; }
            if (cnt) cnt.innerText = '';
            res.title = 'Kết quả chế tạo';
        }
    }
    const off = document.getElementById('inv-offhand');
    if (off) {
        const pv = off.querySelector('.inv-preview');
        const nm = off.querySelector('.inv-slot-name');
        if (offhandItem) {
            if (pv) paintItemPreview(pv, offhandItem);
            if (nm) nm.innerText = getItemDef(offhandItem).name;
            off.title = getItemDef(offhandItem).name + ' — bấm để lấy ra';
        } else {
            if (pv) { pv.style.backgroundImage = ''; pv.style.backgroundColor = 'transparent'; pv.innerText = '🛡'; }
            if (nm) nm.innerText = 'Tay phụ';
            off.title = 'Tay phụ — khiên, totem... (không mặc được giáp)';
        }
    }
}

function bindInvSlotDrag(el, from, index) {
    el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        invDrag = { from, index, x0: e.clientX, y0: e.clientY, moved: false };
        
        
        try { el.setPointerCapture(e.pointerId); } catch (err) {  }
    });
    el.addEventListener('pointermove', (e) => {
        if (!invDrag || invDrag.from !== from || invDrag.index !== index) return;
        if (Math.hypot(e.clientX - invDrag.x0, e.clientY - invDrag.y0) > 12) {
            invDrag.moved = true;
            const item = invDragItem(invDrag);
            if (item !== null && item !== undefined) showDragGhost(item, e.clientX, e.clientY);
        }
    });
    const finish = (e) => {
        if (!invDrag || invDrag.from !== from || invDrag.index !== index) return;
        const wasDrag = invDrag.moved;
        const src = invDrag;
        invDrag = null;
        hideDragGhost();
        if (!wasDrag) return;
        const target = document.elementFromPoint(e.clientX, e.clientY);
        if (!target) return;
        const tSlot = target.closest ? target.closest('.inv-slot, .armor-slot') : null;
        if (!tSlot) return;
        suppressNextClick = true; setTimeout(() => { suppressNextClick = false; }, 80);
        invDropOnto(src, tSlot);
    };
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', () => { if (invDrag) { invDrag = null; hideDragGhost(); } });
}
function invDragItem(d) {
    if (d.from === 'storage') { const s = invSlots[d.index]; return s ? s.id : null; }
    if (d.from === 'craft') { const s = invCraftGrid[d.index]; return s ? s.id : null; }
    if (d.from === 'armor') return armorSlots[d.index];
    if (d.from === 'offhand') return offhandItem;
    if (d.from === 'hotbar') return hotbarSlots[d.index];
    return null;
}
function invDropOnto(src, tSlot) {
    if (invCursor) return;
    let picked = false;
    if (src.from === 'storage') {
        if (gameMode === 'creative') { const id = invCreativeItems().items[src.index]; if (id === undefined || id === null) return; invCursor = { id, count: getMaxStack(id) }; picked = true; }
        else { const s = invSlots[src.index]; if (!s) return; invCursor = { id: s.id, count: s.count, dur: s.dur }; invSlots[src.index] = null; picked = true; }
    } else if (src.from === 'craft') {
        const s = invCraftGrid[src.index]; if (!s) return;
        invCursor = { id: s.id, count: s.count }; invCraftGrid[src.index] = null; invUpdateCraftResult(); picked = true;
    } else if (src.from === 'armor') {
        const w = armorSlots[src.index]; if (!w) return;
        invCursor = { id: w, count: 1, dur: armorDurability[src.index] || undefined };
        armorSlots[src.index] = null; armorDurability[src.index] = 0;
        renderArmorSlots(); updateLocalAvatarArmor(); picked = true;
    } else if (src.from === 'offhand') {
        if (!offhandItem) return;
        invCursor = { id: offhandItem, count: 1 }; offhandItem = null; updateOffhandUI(); picked = true;
    } else if (src.from === 'hotbar') {
        const h = hotbarSlots[src.index];
        if (h === null || h === undefined) return;
        if (getMaxStack(h) !== 1) { showNotice('Hotbar chỉ gán đồ — kéo từ ô kho, không kéo từ hotbar.'); return; }
        invCursor = { id: h, count: 1 }; hotbarSlots[src.index] = null; picked = true;
    }
    if (!picked) return;
    if (tSlot.classList.contains('armor-slot')) invClickArmorSlot(tSlot.dataset.slot);
    else if (tSlot.id === 'inv-offhand') invClickOffhand();
    else if (tSlot.classList.contains('inv-craft-slot')) invClickCraft(Number(tSlot.dataset.craft), { button: 0 });
    else if (tSlot.id === 'inv-craft-result') {  }
    else if (tSlot.closest && tSlot.closest('#inv-hotbar-row')) invClickHotbarRow(Number(tSlot.dataset.idx), { button: 0 });
    else if (tSlot.closest && tSlot.closest('#inventory-grid')) {
        if (gameMode === 'creative') invClickCreativeStorage(Number(tSlot.dataset.idx), { button: 0 });
        else invClickStorage(Number(tSlot.dataset.idx), { button: 0 });
    }
    invAfterChange();
}
function initInventory() {
    if (!inventoryEl || !inventoryGridEl) return;
    
    
    
    if (!invSearchBound) {
        invSearchBound = true;
        const searchEl = document.getElementById('inv-search');
        if (searchEl) searchEl.addEventListener('input', () => renderInventoryGrid(searchEl.value));
    }

    renderArmorSlots();
    const openCraftBtn = document.getElementById('btn-open-crafting');
    if (openCraftBtn && !openCraftBtn._bound) {
        openCraftBtn._bound = true;
        openCraftBtn.addEventListener('click', () => { closeInventory(); openCrafting(false); });
    }
    document.querySelectorAll('.armor-slot').forEach(el => {
        if (!el._bound) {
            el._bound = true;
            el.addEventListener('click', (e) => { e.stopPropagation(); if (suppressNextClick) return; invClickArmorSlot(el.dataset.slot); });
            el.addEventListener('contextmenu', (e) => { e.preventDefault(); });
            bindInvSlotDrag(el, 'armor', el.dataset.slot);
        }
    });
    
    document.querySelectorAll('.inv-craft-slot').forEach(el => {
        if (!el._bound) {
            el._bound = true;
            el.addEventListener('click', (e) => { e.stopPropagation(); if (suppressNextClick) return; invClickCraft(Number(el.dataset.craft), e); });
            el.addEventListener('contextmenu', (e) => { e.preventDefault(); if (suppressNextClick) return; invClickCraft(Number(el.dataset.craft), { button: 2 }); });
            bindInvSlotDrag(el, 'craft', Number(el.dataset.craft));
        }
    });
    const resEl = document.getElementById('inv-craft-result');
    if (resEl && !resEl._bound) {
        resEl._bound = true;
        resEl.addEventListener('click', (e) => { e.stopPropagation(); if (suppressNextClick) return; invClickResult(e); });
        resEl.addEventListener('contextmenu', (e) => { e.preventDefault(); });
    }
    const offEl = document.getElementById('inv-offhand');
    if (offEl && !offEl._bound) {
        offEl._bound = true;
        offEl.addEventListener('click', (e) => { e.stopPropagation(); if (suppressNextClick) return; invClickOffhand(); });
        offEl.addEventListener('contextmenu', (e) => { e.preventDefault(); });
        bindInvSlotDrag(offEl, 'offhand', 0);
    }
    const prevBtn = document.getElementById('inv-page-prev');
    const nextBtn = document.getElementById('inv-page-next');
    if (prevBtn && !prevBtn._bound) { prevBtn._bound = true; prevBtn.addEventListener('click', () => { invCreativePage = Math.max(0, invCreativePage - 1); renderInventoryGrid(document.getElementById('inv-search') ? document.getElementById('inv-search').value : ''); }); }
    if (nextBtn && !nextBtn._bound) { nextBtn._bound = true; nextBtn.addEventListener('click', () => { invCreativePage++; renderInventoryGrid(document.getElementById('inv-search') ? document.getElementById('inv-search').value : ''); }); }
    if (!inventoryListenersBound) {
        if (btnInventoryClose) btnInventoryClose.addEventListener('click', (e) => {
            e.stopPropagation();
            closeInventory();
        });

        inventoryEl.addEventListener('click', (e) => {
            if (suppressNextClick) return;
            if (e.target === inventoryEl) closeInventory();
        });

        if (btnCraftingClose) btnCraftingClose.addEventListener('click', (e) => {
            e.stopPropagation();
            closeCrafting();
        });

        if (craftingEl) {
            craftingEl.addEventListener('click', (e) => {
                if (suppressNextClick) return;
                if (e.target === craftingEl) closeCrafting();
            });
        }
        inventoryListenersBound = true;
    }
}


function paintGridPreviews() {
    if (!inventoryGridEl) return;
    const cells = Array.from(inventoryGridEl.querySelectorAll('.inv-item'));
    let i = 0;
    const step = () => {
        const end = Math.min(cells.length, i + 120);
        for (; i < end; i++) {
            const cell = cells[i];
            if (!cell.isConnected) continue;
            const pv = cell.querySelector('.inv-preview');
            if (pv) { const it = cell.dataset.item; paintItemPreview(pv, /^\d+$/.test(it) ? Number(it) : it); }
        }
        if (i < cells.length) setTimeout(step, 0);
    };
    step();
}
function updateInventorySelection() {
    if (!inventoryGridEl) return;
    const current = String(currentItemKey());
    inventoryGridEl.querySelectorAll('.inv-slot').forEach(slot => {
        const s = invSlots[Number(slot.dataset.idx)];
        slot.classList.toggle('active', !!s && String(s.id) === current);
    });
    document.querySelectorAll('#inv-hotbar-row .inv-slot').forEach((slot, i) => slot.classList.toggle('active', i === selectedHotbarIndex));
}

function openInventory() {
    if (isUiOpen() || isDead) return;
    inventoryOpen = true;
    document.body.classList.add('inv-open');
    lookTouchId = null;
    clearKeys();
    exitPointerLockQuiet();
    if (inventoryEl) inventoryEl.classList.add('open');
    invOpen(); 
    const _searchEl = document.getElementById('inv-search');
    renderInventoryGrid(_searchEl ? _searchEl.value : '');
    updateInventorySelection();
    playSound('inventory');
}

function closeInventory() {
    if (!inventoryOpen) return;
    invWriteBack(); 
    inventoryOpen = false;
    document.body.classList.remove('inv-open');
    if (inventoryEl) inventoryEl.classList.remove('open');
    playSound('inventory');

    if (!isTouchMode && !isDead) {
        try {
            const promise = document.body.requestPointerLock();
            if (promise && promise.catch) {
                promise.catch(() => {
                    if (!isLocked && !isUiOpen()) blocker.style.display = 'flex';
                });
            }
            setTimeout(() => {
                if (!isLocked && !isUiOpen()) blocker.style.display = 'flex';
            }, 350);
        } catch (e) {
            blocker.style.display = 'flex';
        }
    }
}

function toggleInventory() {
    if (inventoryOpen) closeInventory();
    else { openInventory(); unlockAdvancement('minecraft'); }
}


let adminPanelBound = false;
let adminBlockOptionsBuilt = false;
function relockPointer() {
    if (isTouchMode || isDead) return;
    try {
        const promise = document.body.requestPointerLock();
        if (promise && promise.catch) promise.catch(() => { if (!isLocked && !isUiOpen()) blocker.style.display = 'flex'; });
        setTimeout(() => { if (!isLocked && !isUiOpen()) blocker.style.display = 'flex'; }, 350);
    } catch (e) { blocker.style.display = 'flex'; }
}
function sendAdminCommand(cmd) {
    if (!cmd) return;
    if (playMode === 'single') { executeLocalAdmin(cmd); return; }
    sendNetwork({ type: 'admin_command', command: cmd });
}
function executeLocalAdmin(cmd) {
    
    const parts = cmd.trim().split(/\s+/);
    const c = (parts[0] || '').replace(/^\//, '').toLowerCase();
    if (c === 'gamemode') {
        const m = (parts[1] || '').toLowerCase();
        if (m === 'creative' || m === 'survival') applyGameMode(m);
        else showNotice('Dùng: /gamemode creative|survival');
    } else if (c === 'time') {
        const label = (parts[2] || parts[1] || '').toLowerCase();
        const phases = { day: 0.05, noon: 0.25, night: 0.65, midnight: 0.75 };
        if (phases[label] !== undefined) { setDayPhase(phases[label]); showNotice(`🕐 Đã đổi thời gian: ${label}.`); }
        else showNotice('Dùng: /time set day|night|noon|midnight');
    } else if (c === 'weather') {
        const w = (parts[1] || '').toLowerCase();
        if (w === 'clear') setWeather(false, true);
        else if (w === 'rain' || w === 'thunder') { setWeather(true, true); if (w === 'thunder') triggerLightningFlash(); }
        else showNotice('Dùng: /weather clear|rain|thunder');
    } else if (c === 'give') {
        const id = Math.round(Number(parts[2] || parts[1]));
        const amt = Math.max(1, Math.min(64, Math.round(Number(parts[3] || parts[2])) || 1));
        if (BLOCK_DEFS[id]) {
            addCraftingMaterial(id, amt);
            updateHotbarUI();
            showNotice(`🎁 Đã cho bạn ${amt}x ${BLOCK_DEFS[id].name}!`);
        } else showNotice('Block không hợp lệ (ID 1-1004).');
    } else if (c === 'heal') {
        myHealth = MAX_HEALTH; hunger = MAX_HEALTH;
        lastHeartsRendered = -1; lastHungerActive = -1;
        renderHearts(); renderHunger();
        showNotice('💚 Đã hồi đầy máu + no!');
    } else if (c === 'unstuck') {
        unstuckPlayer();
    } else if (c === 'spawn') {
        const mob = (parts[1] || '').toLowerCase();
        if (ANIMAL_TYPES[mob]) spawnAnimal(mob, Math.round(player.position.x) + 2, Math.round(player.position.y), Math.round(player.position.z));
        else showNotice('Quái không hợp lệ: ' + Object.keys(ANIMAL_TYPES).join(', '));
    } else if (c === 'clearmobs') { clearAnimals(); showNotice('🧹 Đã xóa hết quái/vật.'); }
    else if (c === 'kill') { damageLocalPlayer(999, 'lệnh admin', true); }
    else if (c === 'tp' || c === 'kick' || c === 'ban' || c === 'pardon') {
        showNotice('Chơi đơn không có người chơi khác để ' + c + '.');
    } else showNotice('Lệnh không rõ: ' + cmd);
}
function openAdminPanel() {
    if (!isAdmin) { showNotice('⛔ Chỉ admin mới mở được bảng Admin.'); return; }
    if (isUiOpen() || isDead) return;
    adminOpen = true;
    lookTouchId = null;
    clearKeys();
    exitPointerLockQuiet();
    const panel = document.getElementById('admin-panel');
    const psel = document.getElementById('admin-player-select');
    if (psel) {
        psel.innerHTML = '';
        const me = document.createElement('option');
        me.value = String(myPlayerId); me.innerText = myPlayerName + ' #' + myPlayerId + ' (Bạn)';
        psel.appendChild(me);
        for (const p of knownPlayers.values()) {
            if (p.id === myPlayerId) continue;
            const o = document.createElement('option');
            
            o.value = String(p.id); o.innerText = p.name + ' #' + p.id + (p.isAdmin ? ' 👑' : '');
            psel.appendChild(o);
        }
    }
    const bsel = document.getElementById('admin-block-select');
    if (bsel && !adminBlockOptionsBuilt) {
        adminBlockOptionsBuilt = true;
        Object.keys(BLOCK_DEFS).map(Number).sort((a, b) => a - b).forEach(id => {
            const o = document.createElement('option');
            o.value = String(id); o.innerText = `${id} — ${BLOCK_DEFS[id].name}`;
            bsel.appendChild(o);
        });
        bsel.value = '16';
    }
    const msel = document.getElementById('admin-mob-select');
    if (msel && !msel.options.length) {
        Object.keys(ANIMAL_TYPES).forEach(m => {
            const o = document.createElement('option');
            o.value = m; o.innerText = ANIMAL_TYPES[m].name;
            msel.appendChild(o);
        });
    }
    if (panel) panel.classList.add('open');
    if (!adminPanelBound) {
        adminPanelBound = true;
        const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); };
        const selPlayer = () => (document.getElementById('admin-player-select') || {}).value || String(myPlayerId);
        const selPlayerName = () => {
            const id = Number(selPlayer());
            const p = knownPlayers.get(id);
            return p ? p.name : myPlayerName;
        };
        const selBlock = () => (document.getElementById('admin-block-select') || {}).value || '16';
        const selAmt = () => Math.max(1, Math.min(64, Number((document.getElementById('admin-amount') || {}).value) || 1));
        const selMob = () => (document.getElementById('admin-mob-select') || {}).value || 'zombie';
        on('admin-gm-creative', () => sendAdminCommand('/gamemode creative ' + selPlayer()));
        on('admin-gm-survival', () => sendAdminCommand('/gamemode survival ' + selPlayer()));
        on('admin-time-day', () => sendAdminCommand('/time set day'));
        on('admin-time-noon', () => sendAdminCommand('/time set noon'));
        on('admin-time-night', () => sendAdminCommand('/time set night'));
        on('admin-time-midnight', () => sendAdminCommand('/time set midnight'));
        on('admin-weather-clear', () => sendAdminCommand('/weather clear'));
        on('admin-weather-rain', () => sendAdminCommand('/weather rain'));
        on('admin-weather-thunder', () => sendAdminCommand('/weather thunder'));
        on('admin-tp-to', () => sendAdminCommand('/tp ' + selPlayer()));
        on('admin-tp-here', () => sendAdminCommand('/tp ' + selPlayer() + ' ' + myPlayerId));
        on('admin-give-me', () => sendAdminCommand('/give ' + myPlayerId + ' ' + selBlock() + ' ' + selAmt()));
        on('admin-give-player', () => sendAdminCommand('/give ' + selPlayer() + ' ' + selBlock() + ' ' + selAmt()));
        on('admin-heal', () => sendAdminCommand('/heal ' + selPlayer()));
        on('admin-kill', () => sendAdminCommand('/kill ' + selPlayer()));
        on('admin-kick', () => sendAdminCommand('/kick ' + selPlayer()));
        on('admin-ban', () => sendAdminCommand('/ban ' + selPlayer()));
        
        
        on('admin-pardon', () => {
            const typed = ((document.getElementById('admin-pardon-name') || {}).value || '').trim();
            sendAdminCommand('/pardon ' + (typed || selPlayerName()));
        });
        on('admin-spawn', () => sendAdminCommand('/spawn ' + selMob()));
        on('admin-clearmobs', () => sendAdminCommand('/clearmobs'));
        on('admin-reset', () => { closeAdminPanel(); requestResetMap(); });
        on('admin-close', () => closeAdminPanel());
        const ap = document.getElementById('admin-panel');
        if (ap) ap.addEventListener('click', (e) => { if (e.target === ap) closeAdminPanel(); });
    }
    playSound('inventory');
}
function closeAdminPanel() {
    if (!adminOpen) return;
    adminOpen = false;
    const panel = document.getElementById('admin-panel');
    if (panel) panel.classList.remove('open');
    playSound('inventory');
    relockPointer();
}
function openChat(initial = '') {
    if (isUiOpen() || isDead) return;
    chatOpen = true;
    lookTouchId = null;
    clearKeys();
    exitPointerLockQuiet();
    const box = document.getElementById('chat-box');
    const input = document.getElementById('chat-input');
    if (box) box.style.display = 'flex';
    if (input) { input.value = typeof initial === 'string' ? initial : ''; input.focus(); }
}
function closeChat() {
    if (!chatOpen) return;
    chatOpen = false;
    const box = document.getElementById('chat-box');
    if (box) box.style.display = 'none';
    relockPointer();
}
function sendChat() {
    const input = document.getElementById('chat-input');
    const text = (input ? input.value : '').trim();
    closeChat();
    if (!text) return;
    
    
    if (text.toLowerCase() === '/unstuck') { unstuckPlayer(); return; }
    if (text.startsWith('/')) { sendAdminCommand(text); return; }
    if (playMode === 'multiplayer') sendNetwork({ type: 'chat', text: text.slice(0, 200) });
    else showChatMessage('Bạn', text);
}

function setupTouchControls() {
    if (!isTouchMode) return;

    const bindHold = (id, code) => {
        const el = document.getElementById(id);
        if (!el) return;
        const press = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isUiOpen()) return;
            keys[code] = true;
        };
        const release = (e) => {
            e.preventDefault();
            e.stopPropagation();
            keys[code] = false;
        };
        el.addEventListener('pointerdown', press);
        el.addEventListener('pointerup', release);
        el.addEventListener('pointercancel', release);
        el.addEventListener('pointerleave', release);
    };

    bindHold('btn-forward', 'KeyW');
    bindHold('btn-back', 'KeyS');
    bindHold('btn-left', 'KeyA');
    bindHold('btn-right', 'KeyD');
    bindHold('btn-jump', 'Space');
    bindHold('btn-sneak', 'ShiftLeft'); 

    const mineBtn = document.getElementById('btn-mine');
    if (mineBtn) {
        const stopMining = (e) => {
            if (e) { e.preventDefault(); e.stopPropagation(); }
            isBreaking = false;
            breakingKey = null;
            breakingProgress = 0;
            updateBreakProgressUI();
        };
        mineBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isUiOpen() || !isLocked || isDead) return;
            if (performance.now() < breakCooldownUntil) return;
            const t = getTarget();
            if (!t) return;
            if (t.type !== 'block') { performAttack(); return; }
            if (selectedTool === LIGHTER_ITEM.id) { performAttack(); return; }
            if (gameMode === 'creative') { breakBlockAt(t); return; } 
            warnWrongTool(t);
            isBreaking = true;
            breakingKey = getPosKey(t.x, t.y, t.z);
            breakingProgress = 0;
            swingHeldItem();
        });
        mineBtn.addEventListener('pointerup', stopMining);
        mineBtn.addEventListener('pointercancel', stopMining);
        mineBtn.addEventListener('pointerleave', stopMining);
    }
    
    const jumpBtn = document.getElementById('btn-jump');
    if (jumpBtn) {
        let lastJumpTap = 0;
        jumpBtn.addEventListener('pointerdown', () => {
            if (isUiOpen() || isDead) return;
            const now = performance.now();
            if (now - lastJumpTap < 350) toggleFlyMode();
            lastJumpTap = now;
        });
    }

    const placeBtn = document.getElementById('btn-place');
    if (placeBtn) {
        const stopPlacing = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } isPlacing = false; };
        placeBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isUiOpen()) return;
            isPlacing = true;
            lastPlaceAt = 0;
            performUse();
        });
        placeBtn.addEventListener('pointerup', stopPlacing);
        placeBtn.addEventListener('pointercancel', stopPlacing);
        placeBtn.addEventListener('pointerleave', stopPlacing);
    }

    if (btnInventoryMobile) {
        btnInventoryMobile.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            suppressNextClick = true; setTimeout(() => { suppressNextClick = false; }, 350);
            toggleInventory();
        });
    }

    
    
    
    
    
    
    
    const throwBtn = document.getElementById('btn-throw');
    if (throwBtn) {
        let throwDownStamp = null; 
        let throwCueTimer = null;
        throwBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (isUiOpen() || isDead || !isLocked) return;
            throwDownStamp = e.timeStamp;
            if (throwCueTimer) clearTimeout(throwCueTimer);
            throwCueTimer = setTimeout(() => { throwBtn.classList.add('throw-holding'); throwCueTimer = null; }, 500);
        });
        throwBtn.addEventListener('pointerup', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (throwDownStamp === null) return;
            if (throwCueTimer) { clearTimeout(throwCueTimer); throwCueTimer = null; }
            throwBtn.classList.remove('throw-holding');
            const heldMs = e.timeStamp - throwDownStamp;
            throwDownStamp = null;
            if (heldMs >= 500) throwStack(); else throwSelectedItem();
        });
        throwBtn.addEventListener('pointercancel', () => {
            if (throwCueTimer) { clearTimeout(throwCueTimer); throwCueTimer = null; }
            throwBtn.classList.remove('throw-holding');
            throwDownStamp = null;
        });
    }

    
    const craftBtn = document.getElementById('btn-craft');
    if (craftBtn) {
        craftBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (isDead) return;
            suppressNextClick = true; setTimeout(() => { suppressNextClick = false; }, 350);
            if (craftingOpen) closeCrafting();
            else openCrafting(false);
        });
    }

    
    const offBtn = document.getElementById('btn-offhand');
    if (offBtn) {
        offBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (isUiOpen() || isDead || !isLocked) return;
            swapOffhand();
        });
    }

    
    const gmBtn = document.getElementById('btn-gamemode');
    if (gmBtn) {
        gmBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (isUiOpen() || isDead) return;
            toggleGamemode();
        });
        updateGamemodeButton();
    }

    
    
    
    
    const chatBtn = document.getElementById('btn-chat');
    if (chatBtn) {
        chatBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (isDead) return;
            if (chatOpen) closeChat(); else openChat();
        });
    }

    
    const playersBtn = document.getElementById('btn-players');
    if (playersBtn) {
        playersBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); e.stopPropagation();
            togglePlayersList();
        });
    }
    const menuBtn = document.getElementById('btn-menu');
    if (menuBtn) {
        menuBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (isDead) return;
            pauseOpen = true;
            const pm = document.getElementById('pause-menu');
            if (pm) pm.style.display = 'flex';
        });
    }
}



let prevTime = performance.now();
let frames = 0;
let lastFpsUpdate = prevTime;
let lastNetSync = prevTime;
let fpsLowSeconds = 0;
let lowFpsSince = 0, highFpsSince = 0; 
let fpsHighSeconds = 0;

const fpsVal = document.getElementById('fps-val');
const posVal = document.getElementById('pos-val');
const mobilePosEl = document.getElementById('mobile-pos');
let lastMobilePos = { x: null, y: null, z: null }; 
const blocksCount = document.getElementById('blocks-count');
const gameModeBadgeEl = document.getElementById('gamemode-badge');
const waterOverlayEl = document.getElementById('water-overlay');
const breakProgressEl = document.getElementById('break-progress');
const breakProgressFillEl = document.getElementById('break-progress-fill');
let bobPhase = 0;
let lastStepIndex = 0; 
let lastStepPos = { x: 0, z: 0 }; 
let wasStepActive = false; 
let pendingSafeLand = null; 

function checkPortalTeleport(delta) {
    if (!isLocked || isDead) { portalTimer = 0; return; }
    if (portalCooldown > 0) { portalCooldown -= delta; return; }
    const px = player.position.x, pz = player.position.z;
    const feetY = player.position.y - PLAYER_HEIGHT, headY = player.position.y - 0.2;
    
    
    
    const isPortalBlock = t => t === BLOCK_TYPES.NETHER_PORTAL || t === BLOCK_TYPES.END_PORTAL;
    let portalType = 0;
    outer: for (let bx = Math.floor(px - 0.3); bx <= Math.floor(px + 0.3); bx++)
        for (let by = Math.floor(feetY); by <= Math.floor(headY); by++)
            for (let bz = Math.floor(pz - 0.3); bz <= Math.floor(pz + 0.3); bz++) {
                const t = worldBlocks.get(getPosKey(bx, by, bz));
                if (isPortalBlock(t)) { portalType = t; break outer; }
            }
    if (!portalType) { portalTimer = 0; return; }
    portalTimer += delta;
    if (portalTimer >= 3) {
        portalTimer = 0; portalCooldown = 2;
        const isEndPortal = portalType === BLOCK_TYPES.END_PORTAL;
        if (isEndPortal) {
            if (currentDimension === 'end') switchDimension('overworld');
            else switchDimension('end');
        } else if (currentDimension === 'overworld') {
            const nx = Math.floor(player.position.x / 8), nz = Math.floor(player.position.z / 8);
            switchDimension('nether', nx, nz);
            const found = findPortalNear(nx, nz, 'nether', 16);
            if (found) placePlayerAtPortal(found.x, found.y, found.z);
            else { const built = buildNetherPortalAt(nx, getTerrainHeight(nx, nz), nz); placePlayerAtPortal(built.x, built.y, built.z); }
        } else if (currentDimension === 'nether') {
            const ox = Math.floor(player.position.x * 8), oz = Math.floor(player.position.z * 8);
            switchDimension('overworld', ox, oz);
            const found = findPortalNear(ox, oz, 'overworld', 16);
            if (found) placePlayerAtPortal(found.x, found.y, found.z);
            else { const built = buildNetherPortalAt(ox, getTerrainHeight(ox, oz), oz); placePlayerAtPortal(built.x, built.y, built.z); }
        }
    }
}
function animate() {
    requestAnimationFrame(animate);

    const time = performance.now();
    
    
    const delta = Math.min((time - prevTime) / 1000, 0.1);
    prevTime = time;

    frames++;
    if (time > lastFpsUpdate + 1000) {
        const currentFps = Math.round((frames * 1000) / (time - lastFpsUpdate));
        fpsVal.innerText = currentFps;
        if (currentFps >= 50) {
            fpsVal.style.color = '#4CAF50';
        } else if (currentFps >= 30) {
            fpsVal.style.color = '#ffeb3b';
        } else {
            fpsVal.style.color = '#f44336';
        }
        
        
        
        if (currentFps < 25) { if (!lowFpsSince) lowFpsSince = time; highFpsSince = 0; }
        else if (currentFps > 50) { if (!highFpsSince) highFpsSince = time; lowFpsSince = 0; }
        else { lowFpsSince = 0; highFpsSince = 0; }
        if (lowFpsSince && time - lowFpsSince >= 2000 && RENDER_DISTANCE > 1) {
            RENDER_DISTANCE--;
            lowFpsSince = 0;
            updateChunks(true);
            showNotice(`📉 FPS thấp (${currentFps}) — đã giảm tầm nhìn xuống ${RENDER_DISTANCE}.`);
        } else if (lowFpsSince && time - lowFpsSince >= 2000) {
            
            const pr = renderer.getPixelRatio();
            if (pr > 0.75) { renderer.setPixelRatio(Math.max(0.75, pr - 0.25)); showNotice(`📉 FPS thấp (${currentFps}) — đã giảm độ phân giải render.`); }
            lowFpsSince = 0;
        } else if (highFpsSince && time - highFpsSince >= 10000 && RENDER_DISTANCE < (isTouchMode ? 2 : 3)) {
            
            
            
            if (chunkLoadQueue.length === 0) {
                RENDER_DISTANCE++;
                highFpsSince = 0;
                updateChunks(true);
                const maxPr = isTouchMode ? 1 : 1.2;
                if (renderer.getPixelRatio() < maxPr) renderer.setPixelRatio(Math.min(maxPr, renderer.getPixelRatio() + 0.25));
            } else {
                highFpsSince = 0; 
            }
        }
        lastFpsUpdate = time;
        frames = 0;
        posVal.innerText = `${player.position.x.toFixed(1)}, ${player.position.y.toFixed(1)}, ${player.position.z.toFixed(1)}`;
        blocksCount.innerText = worldBlocks.size;
    }

    
    if (isTouchMode && mobilePosEl) {
        const mx = Math.floor(player.position.x), my = Math.floor(player.position.y), mz = Math.floor(player.position.z);
        if (mx !== lastMobilePos.x || my !== lastMobilePos.y || mz !== lastMobilePos.z) {
            lastMobilePos = { x: mx, y: my, z: mz };
            mobilePosEl.innerText = `Position: ${mx}, ${my}, ${mz}`;
        }
    }

    
    
    
    if (gameStarted) {
        updateChunks();
        processChunkQueue(isTouchMode ? 2 : 4);
        processDirtyChunks(isTouchMode ? 2 : 4);
        updateChunkVisibility();
        if (showWorldLoading) {
            updateLoadingOverlay();
            if (chunkLoadQueue.length === 0) { showWorldLoading = false; updateLoadingOverlay(); }
        }
    }

    
    
    
    applyPendingSafeLand();

    
    
    
    
    const stepActive = isLocked && !isUiOpen();
    if (stepActive && !wasStepActive) { lastStepPos.x = player.position.x; lastStepPos.z = player.position.z; }
    wasStepActive = stepActive;

    if (isLocked && !isUiOpen()) {
        updatePhysics(delta);
        updateDroppedItems(delta);
        updateLocalAvatar(); 

        
        
        const isMoving = (keys['KeyW'] || keys['KeyA'] || keys['KeyS'] || keys['KeyD']) && player.onGround && !isFlying;
        
        
        let movedDist = Math.hypot(player.position.x - lastStepPos.x, player.position.z - lastStepPos.z);
        lastStepPos.x = player.position.x; lastStepPos.z = player.position.z;
        
        
        
        
        
        
        if (movedDist > 1) movedDist = 0;
        
        
        
        const reallyMoving = isMoving && movedDist > 0.01;
        if (reallyMoving) bobPhase += delta * (isSprinting ? 11 : 8);
        if (reallyMoving) {
            
            const stepIndex = Math.floor(bobPhase / Math.PI);
            if (stepIndex !== lastStepIndex) { lastStepIndex = stepIndex; playSound('step'); }
        }
        if (reallyMoving && comfortSettings.headBob) camera.position.y += Math.sin(bobPhase * 2) * 0.02;
        if (shakeTrauma > 0) {
            camera.position.x += (Math.random() - 0.5) * 0.08 * shakeTrauma;
            camera.position.y += (Math.random() - 0.5) * 0.08 * shakeTrauma;
            shakeTrauma = Math.max(0, shakeTrauma - delta * 2.5);
        }
        
        const targetFov = isFlying || isSprinting ? Math.min(85, comfortSettings.fov + 4) : comfortSettings.fov;
        if (Math.abs(camera.fov - targetFov) > 0.1) {
            camera.fov += (targetFov - camera.fov) * Math.min(1, delta * 6);
            camera.updateProjectionMatrix();
        }

        
        if (waterOverlayEl) {
            const liquid = playerLiquidState();
            if (liquid.headInLava) {
                waterOverlayEl.style.background = 'rgba(255, 80, 0, 0.45)';
                waterOverlayEl.style.opacity = '1';
            } else if (liquid.headInWater) {
                waterOverlayEl.style.background = 'rgba(40, 90, 220, 0.35)';
                waterOverlayEl.style.opacity = '1';
            } else {
                waterOverlayEl.style.opacity = '0';
            }
        }

        
        if (heldSwing > 0) {
            heldSwing = Math.max(0, heldSwing - delta * 3);
            heldItemMesh.rotation.x = 0.3 - Math.sin(heldSwing * Math.PI) * 0.9;
        }

        
        const needLiquidHL = selectedTool === 'bucket' || selectedTool === 'fishing_rod';
        const target = isTouchMode ? getTargetTouch(needLiquidHL) : getTarget(needLiquidHL);
        if (target && target.type === 'block') {
            highlightBox.position.set(target.x, target.y, target.z);
            highlightBox.visible = true;
            highlightFill.position.set(target.x, target.y, target.z);
            highlightFill.visible = true;
            highlightHalo.position.set(target.x, target.y, target.z);
            highlightHalo.visible = true;
            
            const p = (isBreaking && breakingKey === getPosKey(target.x, target.y, target.z)) ? breakingProgress : 0;
            highlightBox.material.color.setRGB(0.2 + p * 0.8, 0.2 * (1 - p), 0.2 * (1 - p));
        } else {
            highlightBox.visible = false;
            highlightFill.visible = false;
            highlightHalo.visible = false;
        }

        
        if (isBreaking && time < breakCooldownUntil) {
            breakingProgress = 0;
            updateBreakProgressUI();
        } else if (isBreaking && target && target.type === 'block') {
            const key = getPosKey(target.x, target.y, target.z);
            if (key !== breakingKey) {
                breakingKey = key;
                breakingProgress = 0;
                warnWrongTool(target);
            }
            breakingProgress += delta / getBreakTime(worldBlocks.get(key) || BLOCK_TYPES.STONE);
            updateBreakProgressUI();
            if (breakingProgress >= 1) {
                breakingProgress = 0;
                isBreaking = false;
                breakingKey = null;
                updateBreakProgressUI();
                breakBlockAt(target);
            }
        } else if (isBreaking) {
            breakingProgress = 0;
            updateBreakProgressUI();
        }

        
        if (isPlacing && !isUiOpen() && !isDead) {
            const now = performance.now();
            if (now - lastPlaceAt >= 220) { lastPlaceAt = now; performUse(); }
        }

        if (time - lastNetSync > 50 && socket && socket.readyState === WebSocket.OPEN && !isDead) {
            lastNetSync = time;
            socket.send(JSON.stringify({
                type: 'move',
                x: player.position.x,
                y: player.position.y,
                z: player.position.z,
                yaw: euler.y,
                pitch: euler.x,
                dimension: currentDimension
            }));
        }
    } else {
        highlightBox.visible = false;
        highlightFill.visible = false;
        highlightHalo.visible = false;
    }

    updateFallingSand(delta);
    updatePrimedTNT(time);
    updateParticles(delta);
    updateProjectiles(delta);
    updateLiquidFlow(delta);
    updateGrowthAndDecay(delta);
    updateFire(delta);
    updateRedstone(delta);
    updateHoppers(delta);
    updateSpawners(delta);
    
    if (beaconBuff && beaconBuff.effect === 'regen' && performance.now() < beaconBuff.until) {
        beaconRegenAcc = (beaconRegenAcc || 0) + delta;
        if (beaconRegenAcc >= 5) { beaconRegenAcc = 0; if (myHealth > 0 && myHealth < MAX_HEALTH) { myHealth = Math.min(MAX_HEALTH, myHealth + 1); renderHearts(); } }
    }
    if (beaconBuff && performance.now() >= beaconBuff.until) { beaconBuff = null; showNotice('🔆 Hiệu ứng đèn hiệu đã hết.'); }
    updateDynamicLights(delta);
    checkPortalTeleport(delta);

    remotePlayers.forEach((avatar) => {
        if (!avatar.visible) return;

        avatar.position.lerp(avatar.userData.targetPos, 0.25);
        avatar.rotation.y = avatar.userData.targetYaw;

        const distToTarget = avatar.position.distanceTo(avatar.userData.targetPos);
        if (distToTarget > 0.02) {
            const legAngle = Math.sin(time * 0.012) * 0.45;
            avatar.userData.legLeft.rotation.x = legAngle;
            avatar.userData.legRight.rotation.x = -legAngle;
            avatar.userData.armLeft.rotation.x = -legAngle;
            avatar.userData.armRight.rotation.x = legAngle;
        } else {
            avatar.userData.legLeft.rotation.x = 0;
            avatar.userData.legRight.rotation.x = 0;
            avatar.userData.armLeft.rotation.x = 0;
            avatar.userData.armRight.rotation.x = 0;
        }
    });

    
    clouds.children.forEach(cloud => {
        cloud.position.x += 0.3 * delta;
        if (cloud.position.x > player.position.x + 130) cloud.position.x -= 260;
        if (cloud.position.x < player.position.x - 130) cloud.position.x += 260;
        if (cloud.position.z > player.position.z + 130) cloud.position.z -= 260;
        if (cloud.position.z < player.position.z - 130) cloud.position.z += 260;
    });

    
    
    if (playMode === 'single') {
        updateDayNight(delta);
        updateWeather(delta);
    } else {
        updateWeatherVisual(delta); 
    }
    updateHunger(delta);
    updateEating(delta);
    updateDebugOverlay(delta);
    updateAir(delta);
    updateFireStatus(delta);
    updateXPOrbs(delta, time);
    updateEndCrystalHealing(delta);
    updateWorldBorder(delta);
    sessionSaveAcc += delta;
    if (sessionSaveAcc >= 5) { sessionSaveAcc = 0; saveSessionState(); }
    updateCampfireCooking(delta);
    updateFishing(delta);
    biomeTrackAcc = (biomeTrackAcc || 0) + delta;
    if (biomeTrackAcc >= 5) { biomeTrackAcc = 0; trackBiome(); }
    updateCampfireEffects(delta, time);
    isSprinting = (keyDown('sprint') || sprintToggle) &&
        (keyDown('forward') || keyDown('left') || keyDown('back') || keyDown('right')) && !isFlying;
    updateAnimals(delta, time);

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

setInterval(() => {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'ping', t: performance.now() }));
    }
}, 2000);


window.addEventListener('beforeunload', () => {
    if (gameStarted && playMode === 'single') {
        try { saveSpWorld(snapshotModeWorld()); } catch (e) {}
    }
});


initComfortSettingsUI();
startMusicLoop();
if (camera) { camera.fov = comfortSettings.fov; camera.updateProjectionMatrix(); }
initMaterials();
initCraftingMaterials();



initWeather();
initFoodInventory();
generateWorld();
initHotbar();
initInventory();
updateHeldItem();
updateGameModeBadge();
applyDayPhase();
updateDimensionBadge();
updateXpHud();
setupTouchControls();
const statsToggleBtn = document.getElementById('btn-stats-toggle');
if (statsToggleBtn) statsToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const st = document.getElementById('stats');
    if (st) st.classList.toggle('collapsed');
});
const adminBtn = document.getElementById('btn-admin');
if (adminBtn) adminBtn.addEventListener('click', (e) => { e.stopPropagation(); openAdminPanel(); });
const craftHudBtn = document.getElementById('btn-craft-hud');
if (craftHudBtn) craftHudBtn.addEventListener('click', (e) => { e.stopPropagation(); if (isDead) return; if (craftingOpen) closeCrafting(); else openCrafting(false); });
const chatInputEl = document.getElementById('chat-input');
if (chatInputEl) chatInputEl.addEventListener('keydown', (e) => {
    if (e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); sendChat(); }
    else if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); closeChat(); }
    e.stopPropagation();
});
updateAdminUI();
if (blocker) blocker.style.display = 'none'; 


renderHearts();
animate();
