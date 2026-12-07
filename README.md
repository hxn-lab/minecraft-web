# Minecraft Web Clone

Game Minecraft chạy trên trình duyệt, chơi local không cần cài đặt, không cần tài khoản. Đào, xây, chế tạo, đánh quái, qua Nether rồi giết Rồng Ender — chơi đơn hoặc chơi mạng LAN cùng bạn bè.

## Chạy game

```bash
git clone https://github.com/hxn-lab/minecraft-web.git
cd minecraft-web
npm start
```

Mở trình duyệt vào `http://localhost:3000`. Chơi mạng LAN: máy khác cùng WiFi vào `http://<IP-máy-chủ>:3000`.

Yêu cầu: Node.js (đã kèm sẵn thư viện `ws`, không cần `npm install`).

## Cách chơi

- **Chế độ:** Sinh tồn và Sáng tạo (đổi bằng phím `G` khi là admin, hoặc lệnh `/gamemode`)
- **Thế giới:** Overworld, Nether (cổng Obsidian + bật lửa), The End (cổng End + 12 Mắt Ender, Rồng Ender)
- **997 block** đặt/phá được, quặng, cây, nước, dung nham, redstone, piston, lò nung, rương, bàn chế tạo...
- **Kho đồ kiểu Minecraft thật:** 27 ô chứa + 9 ô hotbar + 4 ô giáp + ô tay phụ + chế tạo 2x2; bấm nhấc/đặt, chuột phải lấy nửa, Shift+click chuyển nhanh
- **Giáp:** da / sắt / vàng / kim cương / netherite; Elytra mặc ở ô giáp ngực, rơi thì lượn
- **Thành tựu:** 26 thành tựu đúng tên và điều kiện như Minecraft thật (5 nhánh)
- **Chơi mạng:** đồng bộ thời gian, thời tiết, block, quái; chat, lệnh terminal trên máy chủ

## Phím tắt

| Phím | Chức năng |
|---|---|
| `W A S D` | Di chuyển |
| `Chuột` | Ngắm, phá / đặt block |
| `Space` | Nhảy (bấm 2 lần: bay ở Sáng tạo) |
| `Shift` | Lén / cúi |
| `E` | Mở kho đồ |
| `T` | Chat, `/` gõ lệnh |
| `F` | Đổi tay phụ |
| `Q` | Ném đồ |
| `1–9` | Chọn ô hotbar |
| `G` | Đổi chế độ (admin) |
| `R` | Reset map (admin, có xác nhận) |
| `F3` | Thông tin debug |

## Lệnh chat (`/`)

`/gamemode`, `/give`, `/fill`, `/setblock`, `/time`, `/weather`, `/tp`, `/spawn`, `/summon`, `/effect`, `/enchant`, `/clear`, `/xp`, `/difficulty`, `/locate`, `/seed`, `/heal`, `/kill`, `/clearmobs`, `/kick`, `/ban`, `/msg`, `/help`... Gõ `/help` trong game để xem đầy đủ. Lệnh admin chỉ admin/op dùng được.

Máy chủ có lệnh terminal riêng: `help`, `list`, `say`, `gamemode`, `give`, `tp`, `kick`, `ban`, `pardon`, `time`, `weather`, `spawn`, `clearmobs`, `heal`, `kill`, `op`, `deop`, `difficulty`, `mute`, `unmute`, `reset`, `stop`.

## Khối đặc biệt (chỉ lấy bằng lệnh)

Barrier, Command Block (impulse / repeating / chain), Light Block, Structure Block, Jigsaw — lấy bằng `/give`, không có trong danh mục Sáng tạo.

## Phiên bản

Đang phát triển theo từng vòng rà soát: mỗi vòng sửa lỗi và kiểm tra lại toàn bộ game (desktop + mobile + chơi mạng 2 máy + lệnh terminal). Bản hiện tại: **v4.5 (Vòng 16)**.
