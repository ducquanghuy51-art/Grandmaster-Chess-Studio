# Grandmaster Chess Studio

Ứng dụng cờ vua React chạy trên web và Android qua Capacitor. Bàn cờ, Stockfish 19 WASM, font, âm thanh và thư viện khai cuộc/tàn cuộc được đóng gói trong ứng dụng để chơi ngoại tuyến.

## Tính năng

- Đấu với AI ở bốn cấp độ hoặc hai người trên cùng thiết bị.
- Đồng hồ tự do đếm thời gian đã dùng cho từng bên. Các chế độ siêu chớp, chớp và nhanh đếm thời gian còn lại, có cộng giờ theo cấu hình. Ván mới mặc định 15 phút + 10 giây.
- Thanh người chơi hiển thị Đến lượt đi hoặc Đang chờ. Dùng Hòa hoặc Thua để kết thúc ván sau khi xác nhận. Khi đấu AI, đề nghị hòa được chấp nhận ngay.
- Phân tích Stockfish trong Web Worker, gợi ý, thư viện khai cuộc/tàn cuộc, xoay bàn, hoàn tác và xem lại nước đi.
- Nhập và xuất FEN/PGN, tùy chọn màu quân, chủ đề, âm thanh và độ khó.
- Chạm quân rồi chạm ô đích trên màn hình cảm ứng. Có rung nhẹ khi đi quân và khi kết thúc ván trên thiết bị hỗ trợ.
- Tự lưu ván, thiết lập và kết quả trên thiết bị. Đồng hồ dừng khi chuyển ứng dụng xuống nền. Khi mở lại, ván được giữ ở trạng thái tạm dừng.
- Bố cục thích ứng cho điện thoại và máy tính bảng, có vùng an toàn cho thanh hệ thống.

## Chạy bản web

Cần Node.js 22.12 trở lên và npm.

~~~sh
npm ci
npm run dev
~~~

Mở http://localhost:3000. Kiểm tra và dựng bản web bằng các lệnh sau.

~~~sh
npm run lint
npm test
npm run build
npm run preview
~~~

Dự án cũng giữ khóa `bun.lock` cho người dùng Bun.

## Dựng Android trên máy cá nhân

Cài Android Studio, JDK 21, Android SDK Platform 36 và Android SDK Build-Tools 36.0.0. Trong SDK Manager, cài Platform-Tools nếu muốn cài lên thiết bị. Đặt `JAVA_HOME` trỏ tới JDK 21 và `ANDROID_HOME` trỏ tới thư mục SDK. Android Studio có thể tự cấu hình đường dẫn SDK trong `android/local.properties`.

1. Cài thư viện và đồng bộ tài nguyên.

   ~~~sh
   npm ci
   npm run android:sync
   ~~~

2. Mở Android Studio bằng `npm run android:open`, chờ Gradle đồng bộ, chọn thiết bị rồi bấm Run. Để xuất bản phát hành, chọn **Build → Generate Signed Bundle / APK**, chọn APK hoặc Android App Bundle và dùng khóa ký của bạn.
3. Hoặc dựng bằng dòng lệnh từ thư mục `android`.

   Windows PowerShell

   ~~~powershell
   cd android
   .\gradlew.bat assembleDebug
   .\gradlew.bat bundleRelease
   ~~~

   macOS/Linux

   ~~~sh
   cd android
   chmod +x gradlew
   ./gradlew assembleDebug
   ./gradlew bundleRelease
   ~~~

APK thử nghiệm ở `android/app/build/outputs/apk/debug/app-debug.apk`. AAB ở `android/app/build/outputs/bundle/release/`. Bản release mặc định chưa cấu hình khóa ký. Hãy ký bằng khóa phát hành của bạn trước khi phân phối. Không đưa khóa hoặc mật khẩu vào Git.

Để cài qua USB hoặc Wi-Fi đã ghép nối, dùng `adb install -r android/app/build/outputs/apk/debug/app-debug.apk` từ thư mục gốc. Nếu có nhiều thiết bị, thêm `-s <serial>` sau `adb`.

## Dựng trên GitHub

Workflow `.github/workflows/android-build.yml` chạy khi đẩy lên `main` hoặc nhánh `feat/**`, khi mở pull request và khi chạy thủ công trong Actions. Workflow kiểm tra TypeScript, chạy test, dựng web, đồng bộ Capacitor và dựng Android.

Trong **Actions → Android build → lần chạy → Artifacts**, tải `grandmaster-chess-debug-apk` để cài thử hoặc `grandmaster-chess-release-aab-unsigned` để lấy AAB chưa ký. Không cần lưu khóa ký trong repository.

## Cấu trúc

- `src/engine` chứa luật cờ, đồng hồ, lưu ván, kỷ lục và giao tiếp Stockfish.
- `src/components` chứa bàn cờ, màn hình và các bảng điều khiển.
- `public/stockfish` chứa bộ máy WASM dùng ngoại tuyến.
- `capacitor.config.ts` và `android/` chứa cấu hình ứng dụng Android.
- `src/engine/*.test.ts` chứa kiểm thử tự động.

## Giấy phép Stockfish

Stockfish.js và Stockfish được phân phối theo GPLv3. Xem `LICENSE-Stockfish.txt` và `public/licenses/Stockfish-GPL-3.0.txt`. Tài liệu và mã nguồn tương ứng cho bộ máy đóng gói có tại [Stockfish.js v19.0.2](https://github.com/nmrugg/stockfish.js/tree/6ab3d63f7fe06d609b113f1caff2eac039542843) và [Stockfish](https://github.com/official-stockfish/Stockfish). Khi phân phối bản sửa đổi hoặc bản dựng mới, hãy thực hiện các nghĩa vụ cung cấp mã nguồn theo GPLv3.

## Giao diện ván đấu

Hai dòng ứng dụng Grandmaster Chess Studio và Grandmaster Xiangqi Studio dùng cùng cấu trúc giao diện ván đấu. Thanh trên có Xoay, Loa, Dừng/Tiếp tục, Chơi lại và Trang chủ. Bên cạnh bàn là ba bảng Thiết lập, Phân tích và Biên bản. Ở màn hình dọc hoặc chiều rộng nhỏ, bảng công cụ mở phía trên thanh tab và cuộn riêng.

Các tệp `src/components/StudioShell.tsx`, `src/studio-shell.css`, `src/components/StudioHistory.tsx` và `src/components/StudioHistory.css` giữ bố cục và thành phần chung. Các bộ chuyển đổi trong `MoveHistoryPanel.tsx` cung cấp ký hiệu nước đi và thao tác riêng cho từng loại cờ. Màu sắc lấy từ chủ đề của từng ứng dụng. Khi sửa thành phần chung, cập nhật cùng thay đổi ở cả hai repository.

Sau khi sửa giao diện, chạy `npm run lint`, `npm test` và `npm run android:sync`. Kiểm tra ba bảng, nút tạm dừng và thao tác xem lại nước đi ở cả hai hướng màn hình.

### Thành phần giao diện dùng chung

Thông tin người chơi, đồng hồ, nút Tiếp tục/Ván mới, nhóm chọn phong cách, chế độ, bên cầm quân, cấp độ và tóm tắt thành tích dùng chung `src/components/StudioUI.tsx` và `StudioUI.css`. `src/studioColors.ts` ánh xạ màu của từng trò. Các thành phần người chơi chuyển đổi quân cờ và thời gian theo luật riêng của trò chơi.

Hai repository giữ bản sao giống nhau của `StudioUI.tsx` và `StudioUI.css`. Khi sửa giao diện chung, cập nhật cả hai và chạy `npm run lint`, `npm test`, `npm run android:sync`.
