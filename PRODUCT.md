# Product

<!-- impeccable:product-schema 1 -->

> Các dòng có nhãn (suy luận) được suy ra từ yêu cầu ban đầu, chưa được chủ dự án xác nhận.

## Platform

web

## Stack
delegated: React + Vite (giao diện), Node 22 + Hono + SQLite có sẵn trong Node (máy chủ). Chạy bằng một lệnh, không cần dịch vụ ngoài.

## Users
- **Chủ hộ kinh doanh, shop nhỏ truyền thống**: quán ăn, shop quần áo, tạp hoá. Tự làm mọi việc, thao tác chủ yếu bằng điện thoại, giữa lúc đang bán hàng (suy luận).
- **Khách mua**: đặt món, mua quần áo và đồ dùng từ shop, săn voucher, xem live (suy luận: phần lớn dùng điện thoại).

## Product Purpose
Chủ dự án nói rõ: gộp cái hay của bốn nền tảng thành một nền tảng khác, có agent phục vụ. Quầy riêng như Shopify, voucher và đánh giá như Shopee, video ngắn và live như YouTube, TikTok. Tin tức và du lịch đã bỏ theo yêu cầu; trọng tâm là mỗi chủ shop có cửa hàng riêng trên tên miền phụ, có trợ lý dựng giúp. Trợ lý là lớp nối các phần đó: khách hỏi một câu, không phải nhớ vào mục nào.

Cho hộ kinh doanh một cửa hàng online riêng kiểu Shopify, kèm công cụ bán hàng quen thuộc của Shopee và TikTok Shop: voucher, đánh giá sao, livestream chốt đơn. AI agent làm bớt việc cho cả chủ shop lẫn khách.

## Positioning
Mỗi shop giữ được logo và quầy riêng, khách và chủ shop có thể ra lệnh bằng tiếng Việt thường ngày để agent thao tác thật trên cửa hàng.

## Capabilities and Constraints
- Cửa hàng riêng trên tên miền phụ: ba kiểu trang, màu, nền, câu chào, giới thiệu, thứ tự các mục, logo và ảnh bìa của shop. Trang chỉ bán hàng của shop đó, giỏ cũng riêng.
- Trợ lý dựng cửa hàng: nhắn tiếng Việt để đổi giao diện, viết giới thiệu và mô tả món, xem còn thiếu gì, đổi tên miền phụ.
- Sản phẩm có phân loại (size, màu, cỡ tô), tồn kho, ghi chú cho người bán.
- Voucher của shop và của sàn; voucher chỉ dùng trong live.
- Đánh giá 1 đến 5 sao, chỉ người đã nhận hàng được đánh giá; shop trả lời được.
- Video ngắn từ TikTok, YouTube, Facebook, Instagram, gắn được món đang bán.
- Livestream từ trình duyệt, ghim sản phẩm, bình luận, chốt đơn ngay trong live.
- Trợ lý chung cho khách (mua hàng, quán trên bản đồ, video) và agent cho shop (số liệu, kho, voucher, nội dung, trả lời đánh giá), cùng Page Agent thao tác trực tiếp trên trang.
- Chưa quyết định: cổng thanh toán, đơn vị vận chuyển, phí nền tảng, máy chủ livestream quy mô lớn.

## Brand Commitments
Tên: Treyorder. Chủ dự án chê bản đèn lồng, sơn mài là quá truyền thống: giao diện phải hiện đại, hợp bán hàng. Ngôn ngữ giao diện: tiếng Việt.

## Evidence on Hand
Chưa có shop, đánh giá hay số liệu thật. Dữ liệu trong bản chạy thử là dữ liệu mẫu và phải ghi rõ như vậy. Không bịa lời khen, số người dùng hay giá gói.

## Product Principles
0. Trợ lý chỉ nói điều tra được: không có thì nói không có, chưa ai chấm sao thì không khen quán ngon.
1. Chủ shop không rành công nghệ vẫn mở được quầy trong vài phút.
2. Agent phải làm được việc thật và luôn hỏi lại trước khi tốn tiền của người dùng.
3. Giá, phí ship, giảm giá luôn hiện rõ trước khi bấm đặt.
4. Shop là nhân vật chính, nền tảng đứng sau.

## Accessibility & Inclusion
Chữ dễ đọc cho người lớn tuổi, vùng bấm từ 44px, đủ tương phản WCAG AA (suy luận).
