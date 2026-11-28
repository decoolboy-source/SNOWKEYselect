# SNOWKEYselect — Thiết bị Snowkey (PWA)

Ứng dụng web (PWA) tra cứu và chọn thiết bị Snowkey (đá vảy · silo trữ đá · vận chuyển · cân đá · dàn ngưng bay hơi). Chạy **offline** sau lần mở đầu tiên, có giỏ chọn
thiết bị và xuất phiếu yêu cầu báo giá (CSV / In-PDF / Word).

- Địa chỉ: https://decoolboy-source.github.io/SNOWKEYselect/
- Hãng: **Snowkey (Fujian Snowman — Snowkey Flake Ice)** — mỗi hãng là một app riêng (xem danh sách app trên
  https://decoolboy-source.github.io/cong-cu/).
- Tách ngày 2026-11-26 từ EEselect (app nhiều hãng, đã ngừng): giữ nguyên giao diện và
  cách tra, chỉ giữ dữ liệu của hãng này, trang chủ đi thẳng vào các dòng sản phẩm.

## Dữ liệu

`data.js` (hằng `DATABASE.brands`, chỉ hãng Snowkey): 16 dòng sản phẩm, 217 model/mục:

- Bốc hơi đá vảy (Flake Ice Evaporator) — Series S — 21 model
- Máy đá vảy hoàn chỉnh (Complete Machine) — 20 model
- Máy đá vảy lắp trên tàu (On-board — SFM) — 7 model
- Silo trữ đá — Rake Method (AIS) — 14 model
- Silo trữ đá — Pedrail-type (BIS) — 5 model
- Silo trữ đá — Screw type (CIS) — 4 model
- Silo trữ đá — Orbital type (DIS) — 4 model
- Hệ thống vận chuyển vít tải (TSL) — 5 model
- Hệ thống vận chuyển khí nén (ID) — 9 model
- Cân đá vít tải (LWT) — 5 model
- Cân đá khí nén dạng phễu (QWT) — 8 model
- Dàn ngưng bay hơi SEC (quạt hướng trục hút đỉnh) — 55 model, có bảng hệ số hiệu chỉnh R717 và R22/R134a
- Dàn ngưng bay hơi SLC (quạt ly tâm thổi cạnh) — 21 model
- Dàn ngưng bay hơi VC (quạt ly tâm đặt đáy) — 13 model
- Dàn ngưng bay hơi SVC (quạt ly tâm đặt đáy, 2 quạt) — 13 model
- Dàn ngưng bay hơi STC (ngược dòng, quạt hướng trục) — 13 model

Dàn ngưng (`kind: "condenser"`): mỗi model có `heatRejection, fanQty, fanAirFlow` (mỗi quạt;
SEC ghép quạt khác cỡ ghi dạng chuỗi `"50000 + 41000"`), `fanPower, pumpQty, pumpFlow` (mỗi bơm),
`pumpPower, pipeDN, ammonia, waterUsage, shipWeight` (trọng lượng tịnh), `operWeight, A, B, H` (L×W×H).
Dòng SEC có `correctionTables` (nội suy 2 chiều nhiệt độ ngưng tụ × bầu ướt); các dòng khác chọn
trực tiếp theo nhiệt thải đã hiệu chỉnh. Nguồn và các lỗi in của catalogue ghi trong `notes` từng dòng.

Giao diện hiện chỉ có tiếng Việt.

Số liệu trích từ catalogue của hãng, chỉ để **tham khảo sơ bộ** — đối chiếu tài liệu gốc
hoặc nhà cung cấp trước khi chọn thiết bị cho dự án thực tế.

## Cấu trúc thư mục

```
index.html      Giao diện
app.js          Logic tra cứu, giỏ báo giá, xuất phiếu
data.js         Dữ liệu thiết bị của hãng — sửa/thêm model ở đây
data-io.js      Xuất/Nhập dữ liệu JSON (chuẩn chung các app)
nasa-ui.css     Giao diện CHUNG các app chọn thiết bị (giống hệt nhau giữa các app)
icons.js        Bộ icon CHUNG (trích từ Lucide, chạy offline)
style.css       Phần riêng của app
manifest.json   Khai báo PWA
sw.js           Service worker — cache offline
icons/          Icon app
```

## Chạy thử trên máy

App là file tĩnh, không cần cài gói:

```
python -m http.server 8080
```

rồi mở http://localhost:8080/ (không mở bằng `file://` vì service worker không chạy).

## Triển khai

Repo GitHub `decoolboy-source/SNOWKEYselect`, GitHub Pages từ nhánh `main`, thư mục gốc.
App chạy tại `/SNOWKEYselect/` chung origin với site chính và các app khác, nên:

- Service worker đăng ký tương đối `./sw.js`, scope `./`.
- Cache tên `SNOWKEYselect-v<số>`; khi kích hoạt chỉ xoá cache có tiền tố này.
- Khoá localStorage có tiền tố `SNOWKEYselect:`.
- File xuất dữ liệu `SNOWKEYselect_YYYYMMDD.json` (`app: "SNOWKEYselect"`, `schemaVersion: 1`).

Cập nhật: sửa code/dữ liệu, tăng `CACHE_NAME` trong `sw.js` và `BUILD_VERSION` trong
`app.js`, push lên `main`. Dòng "build ..." cuối trang cho biết bản đang chạy.

## Lịch sử phiên bản

### 2026-11-28.1 — `SNOWKEYselect-v3`

Thêm dàn ngưng bay hơi Snowkey: 5 dòng SEC/SLC/VC/SVC/STC, 115 model, theo catalogue
`1snowkey-evaporative_condenser-en_2_0.pdf` (đối chiếu `20203012-Snowkey-Dàn ngưng mới.pdf`);
điều kiện định mức, bảng hệ số hiệu chỉnh và cỡ ống SEC lấy từ catalogue SEC đời trước
(`36 Snowkey Series SEC Evaporative Condenser.pdf`). Chọn model theo nhiệt thải (+ hệ số hiệu chỉnh
với SEC), thêm vào giỏ báo cáo như các dòng khác.

### 2026-11-26.1 — bản đầu `SNOWKEYselect-v1`

Tách từ EEselect: chỉ dữ liệu Snowkey (Fujian Snowman — Snowkey Flake Ice); khoá lưu trữ, cache,
file xuất dữ liệu dùng tiền tố `SNOWKEYselect`.
