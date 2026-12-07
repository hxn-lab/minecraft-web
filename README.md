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

### Chạy trên Windows

1. Tải Node.js bản LTS ở [nodejs.org](https://nodejs.org/) (file `.msi`), cài như phần mềm bình thường, cứ bấm Next.
2. Mở Command Prompt (gõ `cmd` ở Start), chạy `node -v` — nếu hiện số phiên bản là xong.
3. Giải nén file zip của bản mới nhất (ví dụ `minecraft-v5.4.zip`).
4. Vào thư mục `minecraft` vừa giải nén, gõ `cmd` vào thanh địa chỉ của File Explorer rồi Enter (mở Command Prompt đúng thư mục đó).
5. Chạy `npm start`, rồi mở trình duyệt vào `http://localhost:3000`.
6. Muốn tắt server thì bấm `Ctrl + C` trong cửa sổ cmd đó.

Lưu ý: nếu máy báo cổng 3000 bận thì chạy `set PORT=3001 && npm start` rồi mở `http://localhost:3001`. Bạn bè cùng WiFi muốn chơi chung thì mở `http://<IP-máy-bạn>:3000` — lấy IP bằng lệnh `ipconfig` trong cmd, tìm dòng IPv4 Address.

## Cách chơi

- **Chế độ:** Sinh tồn và Sáng tạo (đổi bằng phím `G` khi là admin, hoặc lệnh `/gamemode`)
- **Thế giới:** Overworld, Nether (cổng Obsidian + bật lửa), The End (cổng End + 12 Mắt Ender, Rồng Ender); 56 biome Overworld + 5 Nether + 4 End; làng, đền, ngục, thành trì, pháo đài, Bastion, End City / End Ship
- **1.519 ID block**, quặng, cây, nước, dung nham, redstone, piston, lò nung, rương, bàn chế tạo, bàn phù phép, bàn pha thuốc...
- **Kho Sáng tạo kiểu Java:** 11 tab + tìm kiếm (tiếng Việt + tiếng Anh), 2.099 món; hình nhân vật mặc giáp trong kho đồ
- **Công thức:** 2.034 công thức (chế tạo 3×3 khớp đúng hình dạng, lò 4 loại, máy cắt đá 370 cặp, bàn rèn, pha thuốc 198)
- **Thành tựu:** 127 thành tựu đúng tên và điều kiện như Minecraft thật (5 nhánh); thanh XP, tọa độ, đếm ngày chơi
- **Dân làng:** 11 nghề + ngư dân / chăn cừu / nitwit, bảng trao đổi riêng từng nghề, lên cấp, giảm giá Hero / chữa zombie / tăng theo nhu cầu
- **Lệnh `/` đầy đủ kiểu vanilla:** xem `/help` trong game; khối đặc biệt chỉ lấy bằng lệnh (xem dưới)
- **Tùy chọn tạo map:** 6 loại thế giới (mặc định / phẳng / nước / biome lớn / khuếch đại / hang), nhập seed, bật/tắt công trình, rương bonus, hardcore, 29 gamerule
- **Màn hình load:** PC kiểu Java (lưới ô chunk) / điện thoại kiểu PE (thanh tiến trình + mẹo tiếng Việt); dấu ấn `hxn-lab` ở title / load / pause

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

Đang phát triển theo từng vòng rà soát: mỗi vòng sửa lỗi và kiểm tra lại toàn bộ game (desktop + mobile + chơi mạng 2 máy + lệnh terminal). Bản hiện tại: **v5.4 (Vòng 21 — Sát thương nổ + Giáp chơi mạng)**.

### Có gì mới ở v5.4
- **Người Sáng tạo / Khán giả bất tử với vụ nổ (đúng vanilla):** trước đây nổ TNT / giường Nether cạnh người Sáng tạo vẫn trừ máu, cả chơi đơn lẫn chơi mạng. Giờ Sáng tạo và Khán giả không mất máu vì nổ (cả TNT, giường, creeper, tinh thể End, cầu lửa ghast, mỏ neo).
- **Giáp có tác dụng khi chơi mạng:** trước đây server trừ thẳng sát thương gốc khi nổ / đánh PvP nên mặc giáp kim cương vẫn mất máu như không mặc. Giờ máy người chơi gửi số liệu giáp lên server, server tính giảm sát thương đúng công thức vanilla (điểm giáp + độ cứng + phù phép Bảo vệ / Bảo vệ khỏi nổ): kiếm kim cương 7 máu đánh vào giáp kim cương đầy đủ chỉ còn ~2 máu.
- **Vụ nổ chơi đơn tôn trọng Totem + Hấp thụ + Kháng cự:** Totem bất tử ở tay phụ cứu khỏi vụ nổ chí mạng, máu vàng (hấp thụ) chịu sát thương nổ trước, hiệu ứng Kháng cự giảm sát thương nổ.
- **Lệnh `/ban` được cả khi người chơi đã thoát:** ban theo tên (đúng vanilla) — trước đây ban người đã thoát khỏi phòng thì báo 'Không tìm thấy người chơi'. Lệnh `/pardon` gỡ ban theo tên vốn đã làm được, giờ hai lệnh nhất quán.
- **Hiệu năng:** tải chunk trung bình ~81ms (v5.3 ~93ms), không chậm đi sau các sửa trên.

### Có gì mới ở v5.3
- **Va chạm người chơi sửa đúng luật thế giới (lỗi lớn):** trước đây va chạm tính theo ô vuông làm tròn xuống/lên, trong khi thế giới dùng làm tròn — người chơi đứng cạnh tường/thang bị tính là đang kẹt trong block, game tự "gỡ kẹt" bằng cách dịch chuyển lên trên (leo thang thành ra bị đẩy lên nóc tường, đứng trên đất phẳng cũng lơ lửng cao hơn mặt đất ~0,5 ô). Giờ đứng đúng mặt đất, leo thang mượt mà khi đi vào thang.
- **Cho đồ qua mạng không còn mất đồ:** lệnh terminal `/give` (và `/give` cho người khác trong chơi mạng) cho dụng cụ khi hotbar người nhận đã đầy thì cất vào kho 27 ô, kho đầy thì rơi ra đất — trước đây đồ biến mất lặng lẽ dù thông báo vẫn nói đã cho (đặc biệt hay gặp ở Sáng tạo vì hotbar luôn 9/9).
- **Lấy đồ đặc biệt ra khỏi kho:** khi hotbar đầy mà kho còn chỗ thì đồ vào kho thay vì rơi ra đất (vd: tháo giáp khỏi giá đỡ).

### Có gì mới ở v5.2
- **Leo trèo thang / dây leo / giàn giáo (như vanilla):** giữ W để leo lên, Shift đứng yên, không bấm gì thì trượt xuống chậm và không mất máu khi chạm đất.
- **Dựng Golem bằng block:** 4 khối sắt xếp chữ T + bí ngô (thường hoặc khắc) → Iron Golem; 2 khối tuyết + bí ngô → Snow Golem (đặt bí ngô cuối hoặc đặt khối sắt/tuyết cuối đều được).
- **Stonecutter thêm 2 cặp:** prismarine → gạch đá lăng kính, tuff_bricks → tuff chạm khắc (tổng 370 cặp; tổng công thức 2.034).
- **Tầm với block đúng vanilla:** Sáng tạo 5, Sinh tồn 4.5 (trước đây 4.5 cả hai).
- **Lệnh `/give` dụng cụ:** hotbar đầy thì cất vào kho 27 ô, kho đầy thì rơi ra đất (trước đây báo lỗi và không cho đồ); đồ đặc biệt trong kho 27 ô giờ được đếm/tiêu thụ đúng khi chế tạo.

### Có gì mới ở v5.1
- **Hiệu năng khi vào game:** tải chunk nhanh hơn ~40% (từ ~166ms xuống ~93ms/chunk trên PC, ~137ms xuống ~84ms trên điện thoại), render distance tăng dần từ 2 thay vì tải ồ ạt, mesh chunk chia nhỏ theo từng khung hình, bóng chỉ đổ gần người chơi, có nút tắt đổ bóng trong Cài đặt.
- **Chơi mạng:** máy mới vào thấy ngay mob đã có từ trước (trước đây không thấy); đổi nghề dân làng được đồng bộ sang các máy khác; sau khi `/tp` vào trong núi, server nhận đúng vị trí thật của người chơi (trước đây giữ vị trí cũ trong núi nên đặt block gần đó bị từ chối oan); đổi thế giới / reset map xóa sạch mob cũ và tự đồng bộ lại.
