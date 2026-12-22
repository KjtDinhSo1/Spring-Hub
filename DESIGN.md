# Design system — Xuân Tình Nguyện 2027

Phong cách (kiểu C, "thanh bên đỏ son"): trang bên trong có menu dọc màu đỏ sẫm bên trái, nội dung nền kem, thẻ trắng viền mảnh không đổ bóng, nút đỏ bo góc 8px, tiêu đề chữ có chân. Trang đăng nhập giữ khung màu đào trên nền đỏ theo hình mẫu, vì dê và mây trắng cần nền đào mới nổi. Họa tiết Tết (đèn lồng, dê, hoa, mây) chỉ dùng để trang trí, không dùng cho nội dung. Đèn lồng, câu đối, mây vàng và bánh chưng được cắt từ `asset/tet/Bộ sticker Tết Đinh Mùi 2027.png` thành các file `lantern-round`, `lantern-tall`, `scroll`, `cloud-gold`, `banh-chung` trong `asset/tet/`.

Mọi giá trị nằm trong `:root` ở [style.css](style.css). Không viết mã màu, cỡ chữ hay khoảng cách trực tiếp vào component; biểu đồ trong [app.js](app.js) cũng đọc màu từ token.

## Token

| Nhóm | Token | Dùng cho |
|---|---|---|
| Màu thương hiệu | `--red-600` / `--red-700` / `--red-900` | nút chính, số liệu / hover / tiêu đề |
| | `--gold-400` / `--gold-600` / `--gold-200` | điểm nhấn Tết, biểu đồ, vạch mục đang chọn / chữ trên thanh bên |
| Nền | `--red-900` / `--cream-50` / `--cream-100` / `--surface` | thanh bên / nền nội dung, hover / dải chào, nền nhạt / thẻ, ô nhập |
| | `--peach-300` / `--peach-100` | chỉ cho trang đăng nhập và tag "Từ chối" |
| Viền | `--line` / `--line-strong` | viền thường / viền khi hover |
| Chữ | `--ink` / `--muted` / `--placeholder` | chữ chính / chữ phụ / gợi ý |
| Ngữ nghĩa | `--success-*`, `--warn-*`, `--danger-*`, `--neutral-*` | tag trạng thái |
| Họ chữ | `--font-sans` (Be Vietnam Pro), `--font-serif` (Playfair Display), `--font-script` (Dancing Script, chỉ giấy chứng nhận) | |
| Cỡ chữ | `--text-xs` 12 · `sm` 13 · `base` 15 · `md` 17 · `lg` 24 · `xl` 32 | |
| Khoảng cách | `--s-1`…`--s-7` = 4 · 8 · 12 · 16 · 24 · 32 · 48 | |
| Bo góc | `--r-sm` 8 · `md` 10 · `lg` 14 · `xl` 28 · `pill` | nút và mục menu `sm`, ô nhập `md`, thẻ `lg`, khung đăng nhập `xl`, tag và số đếm `pill` |
| Độ nổi | thẻ dùng viền `--line` thay bóng; `--shadow-2` (form đăng nhập, toast), `--ring` (focus) | |
| Chuyển động | `--dur` 160ms, `--ease` | tắt khi người dùng bật giảm chuyển động |

## Component

| Component | Biến thể | Trạng thái |
|---|---|---|
| `.btn` | mặc định (đỏ), `.ghost` (viền), `.link` (chữ), `.on-dark` (trên thanh bên), `.sm`, `.wide` | hover, active, focus (ring), disabled |
| Ô nhập / `select` | cao 44px, `select` có mũi tên riêng | hover, focus (ring), `:user-invalid` viền đỏ |
| `.card` | `.kpi`, `.act` (lịch xé: tháng trên, ngày dưới), `.note` (`.unread` có chấm đỏ), `.banner` | |
| Bảng | `table.cols3` cố định 3 cột cho hai bảng đơn đăng ký | hover hàng |
| `.tag` | `pending`, `approved`, `rejected` (có chấm màu), `auto` (không chấm) | |
| `.side` + `.tabs` | menu dọc trên nền `--red-900`, mục đang chọn có nền sáng và vạch vàng, số đếm vàng; dưới 900px thành thanh ngang cuộn được | hover, selected, focus (viền vàng) |
| `.pick` | danh sách checkbox chọn chiến sĩ, có "Chọn tất cả" | hover hàng |
| `.seg` + `.legend` | thanh chia phần cho số liệu một hoạt động (đơn đăng ký, điểm danh); màu `.c-red` / `.c-gold` / `.c-dark` / `.c-line` khớp với biểu đồ Tổng quan | |
| `[hidden]` | luôn ẩn hẳn (ghi đè `label { display: grid }`), dùng cho ô loại vật phẩm chỉ hiện khi chọn "Trực quyên góp" | |
| `.tag.kind` | nhãn loại hoạt động ("Trực quyên góp") cạnh tên hoạt động | |
| `table.donations` | sổ quyên góp 3 cột: người quyên góp (MSSV, SĐT), vật phẩm (ngày), người nhập (MSSV, giờ nhập) | hover hàng |
| `.link-title` | tên hoạt động trong bảng thống kê, bấm để mở trang chi tiết | hover, focus |
| `details.done` | mục "Đã hoàn thành" gập được ở trang Hoạt động của BCH, chứa hoạt động đã qua ngày (mới nhất ở trên); ô ngày đổi sang nền `--muted` | gập / mở (nhớ trạng thái khi quay lại), hover viền |
| `.shifts` | form chọn ca trực của chiến sĩ: mỗi ngày một `fieldset.pick` 4 ca (kèm số người/chỉ tiêu), tag trạng thái giờ chọn ca | mở (20:00 hôm trước – 12:00 hôm đó), khoá (`fieldset:disabled`), ca đủ người (checkbox disabled) |
| `table.shift-att` | bảng điểm danh theo ca cho trực quyên góp: select gọn cao 32px, cột cuối là số ca có mặt / tổng ca và tag Đạt / Chưa đạt | |
| `.countdown` + `.clock` | đồng hồ lật đếm ngược Tết (ngày : giờ : phút : giây), ô hai nửa `--red-700` / `--red-900`, số `--gold-200`; dùng ở trang đăng nhập và dải chào | chạy từng giây; qua giao thừa đổi thành lời chúc |
| `.day-pick` | hàng nút chọn ngày điểm danh của hoạt động nhiều ngày; ngày đang chọn là nút đặc, còn lại `.ghost` | `aria-pressed` |

## File Excel

Xuất bằng `xlsx-js-style` (SheetJS 0.18.5 có ghi định dạng ô). Màu lấy từ token qua `xlStyles()` trong [app.js](app.js): tiêu đề trang chữ `--red-900`, hàng tiêu đề cột nền `--red-600` chữ trắng, viền mảnh `--line-strong`, sọc `--cream-50`, nhãn ở trang tổng kết nền `--cream-100`, trạng thái "Có mặt / Đã duyệt" xanh, "Vắng / Từ chối" đỏ, "Chờ duyệt" vàng sẫm. Trang bảng dùng `xlTable()` (có lọc ở hàng tiêu đề, hàng tự giãn theo độ dài chữ), trang tổng kết dùng `xlSummary()`.

## Nên / không nên

| Nên | Không nên |
|---|---|
| Thêm màu mới thành token trước rồi mới dùng | Viết mã hex trong component |
| Một nút đỏ chính mỗi vùng, còn lại dùng `.ghost` / `.link` | Đặt nhiều nút đỏ cạnh nhau |
| Trạng thái bằng `.tag` | Dùng emoji làm trạng thái |
| Họa tiết Tết đặt `aria-hidden` / `alt=""` | Để họa tiết đè lên chữ hoặc ô nhập |
