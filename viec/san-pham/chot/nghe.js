/* Kiến thức nghề: món thuộc ngành nào, phải hỏi khách gì, phải ghi gì cho đủ, gói ra sao, món nào không được bán hoặc cần giấy tờ.
   Chỉ là dữ liệu và luật, không cần AI, trang và máy chủ dùng chung.
   Mỗi dòng: ngành | quy trình | dấu hiệu trong lời tả | cần ghi (nhãn=dấu hiệu đã ghi; ...) | gói và giao | đổi trả */
{const BANG=`Quần áo|mac|cotton|vải|size|form|tay (dài|ngắn)|cổ (tròn|tim|bẻ)|dáng (suông|rộng|ôm)|lưng thun#Chất vải=vải|cotton|len|lụa|kaki|jean|thun|linen|đũi|nỉ|da;Bảng size=size|freesize|số đo;Cách giặt=giặt|ủi#Xem đường chỉ, vết bẩn, đúng size và màu. Gói túi kín chống ẩm.#Còn nguyên tem, chưa giặt thì đổi size. Đồ lót, đồ bơi thường không nhận đổi.
Giày dép|mac|đế|mũi giày|quai|cao gót|size 3\\d|size 4\\d#Bảng size theo cm=cm|size;Chất liệu=da|vải|cao su|lưới|nhựa;Chiều cao đế=đế#Nhét giấy giữ dáng, để trong hộp, kiểm đúng đôi trái phải.#Chưa mang ra đường thì đổi size.
Phụ kiện|mac|quai đeo|khoá|dây đeo|ngăn|gọng|tròng#Kích thước=cm|mm|lít|size|inch;Chất liệu=da|vải|kim loại|nhựa|thép|inox|len|canvas|gọng#Chèn xốp món dễ méo, kiểm khoá và quai.#Còn nguyên tem thì đổi.
Trang sức|mac|bạc 925|vàng (10|14|18|24)k|đá|ngọc|mạ|karat|ni tay#Chất liệu thật=bạc|vàng|thép|inox|hợp kim|đá|ngọc|mạ;Kích cỡ=cm|mm|ni|size;Cách giữ sáng=bảo quản|tránh nước|lau#Để hộp nhỏ, quay lại lúc gói món giá cao.#Bông tai đã đeo thường không nhận đổi. Vàng bạc phải ghi đúng tuổi.
Điện tử|dien|mah|gb|ram|bluetooth|wifi|usb|type-c|inch|hz|pin|chip|cổng#Dùng cho máy nào hoặc thông số=gb|mah|inch|w|hz|bluetooth|type|cho;Bảo hành=bảo hành;Mới hay đã dùng=mới|cũ|đã dùng|like|99%|nguyên seal#Thử lên nguồn, chụp số máy, quấn chống sốc.#Giữ hộp và phụ kiện. Nói rõ thời hạn bảo hành.
Đồ điện nhà|dien|watt|lít|220v|công suất|inverter|lòng nồi|btu#Công suất=w|watt|btu|hp;Dung tích hoặc cỡ=lít|l|cm|kg;Bảo hành=bảo hành#Cắm thử trước khi gói, chèn xốp bốn góc.#Nói rõ nơi bảo hành và ai trả phí chở.
Đồ nhà|nha|phòng (khách|ngủ)|gỗ|kê|lắp|nệm|bọc|treo tường#Kích thước ngang sâu cao=cm|m;Chất liệu=gỗ|vải|sắt|kim loại|nhựa|nhung|mây|tre|gốm|da|sứ;Có lắp tại nhà không=lắp#Chụp trước khi gói, bọc góc. Hẹn giờ giao, hỏi cầu thang và thang máy.#Kiểm tra trước mặt khách. Đồ đặt riêng thường không nhận đổi.
Đồ bếp|nha|lòng|chống dính|bếp từ|lò vi sóng|rửa máy#Kích thước hoặc dung tích=cm|ml|lít|l;Chất liệu=inox|gốm|sứ|thuỷ tinh|thủy tinh|gang|nhôm|nhựa|gỗ|thép;Dùng được bếp từ hay lò vi sóng không=bếp|lò#Đồ dễ vỡ bọc từng món, lắc hộp không kêu.#Vỡ khi chở thì khách quay lúc mở hộp để đổi.
Cây hoa|cay|tưới|nắng|bóng râm|ra hoa|bầu|đất#Chiều cao và chậu=cm|chậu;Cần nắng hay râm=nắng|râm|sáng;Mấy ngày tưới một lần=tưới#Giữ ẩm gốc, đục lỗ hộp, giao trong ngày nếu là hoa cắt.#Chụp cây lúc gửi. Cây héo khi tới nơi thì báo trong ngày.
Đồ uống|uong|ml|size (m|l)|đá|đường|topping|nóng|lạnh#Nóng hay lạnh=nóng|đá|lạnh|ấm;Ngọt cỡ nào=ngọt|đường|đắng|chua;Có sữa, hạt không=sữa|hạt#Dán kín nắp, để đứng, ghi tên lên ly.#Sai món hoặc đổ thì làm lại.
Đồ ăn|an|cay|phần|gram|kg|tươi|hạn (dùng|sử dụng)|nhân|ăn liền|đông lạnh#Khối lượng hoặc mấy người ăn=g|gram|kg|phần|người|cái|hộp;Thành phần, chất dễ dị ứng=gồm|nhân|thành phần|làm từ|có;Hạn dùng và cách giữ=hạn|ngày|bảo quản|tủ lạnh|trong ngày#Tách nóng với lạnh, đồ tươi kèm đá khô hoặc gel. Ghi ngày làm.#Đồ ăn không nhận lại, hỏng thì gửi ảnh ngay khi nhận.
Nguyên liệu pha chế|an|syrup|siro|bột|trân châu|pha#Khối lượng=g|gram|kg|ml|lít;Hạn dùng=hạn|hsd;Cách pha=pha|nấu#Bọc túi chống rò, để hộp cứng.#Còn nguyên niêm phong thì đổi.
Mỹ phẩm|dep|spf|ml|da (dầu|khô|nhạy cảm|mụn)|dưỡng|tông|mùi hương|kiềm dầu#Hợp loại da hoặc tóc nào=da|tóc|môi|móng|mùi;Dung tích=ml|g|gram;Hạn dùng và số lô=hạn|hsd|lô;Số phiếu công bố=công bố|cbmp#Kiểm hạn dùng, niêm phong, bọc chống sốc và chống rò.#Đã mở nắp thì không đổi, trừ hàng lỗi. Nhắc khách thử một chút ở cổ tay.
Sức khoẻ|dep|viên|hộp|liều|vitamin|đo|huyết áp|y tế|khẩu trang#Số lượng và cách dùng=viên|cái|ngày|lần|uống|dùng;Hạn dùng=hạn|hsd;Giấy tờ công bố=công bố|đăng ký|giấy#Kiểm hạn dùng và niêm phong. Không tự tư vấn bệnh.#Không nhận lại hàng đã mở.
Đồ mẹ bé|be|bé|sơ sinh|tháng tuổi|trẻ|kg#Tuổi hoặc cân nặng dùng được=tuổi|tháng|kg|sơ sinh;Chất liệu an toàn=cotton|silicon|nhựa|bpa|gỗ|vải|inox;Hạn dùng nếu là đồ ăn, sữa=hạn|hsd|vải|cotton#Xem nhãn tuổi, niêm phong, hạn dùng.#Đồ dùng sát người bé đã mở thì không đổi.
Đồ chơi|be|bé|tuổi|mảnh|ghép|mô hình|pin aa#Tuổi chơi được=tuổi|tháng;Chất liệu=gỗ|nhựa|vải|bông|kim loại;Có chi tiết nhỏ không=chi tiết|mảnh|không có#Xem nhãn tuổi, cạnh sắc, đủ chi tiết. Phải có dấu hợp quy.#Thiếu chi tiết thì gửi bù.
Sách, văn phòng|so_|trang|tác giả|nxb|bìa|khổ|ruột#Tác giả hoặc hãng=tác giả|nxb|nhà xuất bản|hãng;Khổ và số trang=trang|cm|a4|a5;Mới hay cũ=mới|cũ|đã đọc#Bọc nilon chống ẩm, kẹp bìa cứng.#Lỗi in thì đổi cuốn khác.
Thể thao|giao|tập|kg|sân|vợt|chống trượt|đàn hồi#Cỡ hoặc cân nặng=kg|cm|size|mm;Chất liệu=cao su|da|thép|vải|nhựa|carbon|xốp;Cho người mới hay đã chơi=người mới|chuyên|tập#Bọc đầu nhọn, kiểm đủ phụ kiện.#Chưa dùng thì đổi cỡ.
Đồ xe|nang|đời xe|cc|lốp|phanh|nhớt|vành|xe (máy|ô tô|điện)#Dùng cho xe nào, đời nào=đời|xe|cho|cc;Kích cỡ hoặc thông số=inch|cm|mm|cc|l|lít|w;Bảo hành=bảo hành#Đối chiếu đời xe trước khi gửi. Dầu nhớt bọc chống rò.#Đã lắp thì không đổi, trừ hàng lỗi.
Nhạc cụ|dien|dây đàn|phím|gỗ|âm|tone#Kích thước=inch|cm|phím|size;Chất gỗ hoặc vật liệu=gỗ|kim loại|nhựa;Cho người mới hay đã chơi=người mới|tập|chuyên#Chùng dây, chèn cổ đàn, hộp cứng.#Kiểm âm lúc nhận, trầy do chở thì báo ngay.
Thú cưng|giao|chó|mèo|thú cưng|hạt|boss#Cho con gì, nặng bao nhiêu=chó|mèo|chim|cá|hamster|kg;Khối lượng hoặc cỡ=kg|g|gram|cm|size;Hạn dùng nếu là đồ ăn=hạn|hsd|cm|size#Kiểm hạn dùng, túi không rách.#Túi đã mở thì không đổi.
Dụng cụ|nang|mũi khoan|volt|v|thép|vít|ren|lưỡi#Thông số=v|w|mm|cm|kg;Bộ gồm những gì=gồm|bộ|kèm;Bảo hành=bảo hành#Che lưỡi sắc, tách pin khỏi máy.#Thử máy lúc nhận.
Vật liệu, điện nước|nang|m2|mét|phi|cuộn|bao|thùng|ống#Quy cách=mm|cm|m|kg|phi|lít;Tính theo gì=mét|cuộn|bao|thùng|m2|cái|cây|hộp;Dùng trong nhà hay ngoài trời=trong nhà|ngoài trời#Đếm đủ, hàng dài hàng nặng hẹn xe và người bốc.#Hàng cắt theo số đo không nhận lại.
Nông nghiệp|cay|hạt giống|phân|gieo|trồng|nảy mầm|ha#Dùng cho cây nào=rau|cây|lúa|hoa|ăn trái;Khối lượng=g|gram|kg|lít|ml|hạt;Cách dùng và hạn=hạn|gieo|pha|tưới|bón#Túi kín chống ẩm, để xa đồ ăn.#Còn nguyên bao thì đổi.
Quà tặng, đặt làm|dat|khắc tên|in theo|thiệp|set quà|handmade|thủ công|đặt làm#Làm mất mấy ngày=ngày;Khắc hay in được gì=khắc|in|thêu|ghi;Kích thước=cm|ml|size#Gửi bản xem trước cho khách duyệt rồi mới làm.#Đồ làm riêng không nhận đổi, trừ khi làm sai.
In ấn, bao bì|dat|in|cán màng|decal|khổ|offset|hộp giấy#Kích thước=cm|mm|a4|a5|a6;Chất giấy hoặc vật liệu=giấy|decal|nhựa|vải|kraft|gsm;Số lượng ít nhất=từ|ít nhất|cái|hộp|tờ#Khách duyệt bản mẫu trước khi in. Đếm đủ số.#In sai bản đã duyệt thì in lại.
Đồ thờ, đồ lễ|nha|bàn thờ|cúng|lư|hương|trầm|phong thuỷ|phong thủy#Kích thước=cm|nén|g;Chất liệu=gỗ|đồng|gốm|sứ|trầm|giấy|đá;Hợp dịp nào=tết|rằm|giỗ|khai trương|lễ|cúng#Bọc kỹ, giao trước ngày lễ.#Kiểm trước mặt khách.
Hàng số|so|tài khoản|bản quyền|key|tải về|file|khoá học|khóa học|template|ebook#Nhận bằng cách nào=email|tải|link|mã|gửi;Dùng được bao lâu=tháng|năm|vĩnh viễn|trọn đời;Dùng trên máy nào=windows|mac|điện thoại|web|canva|pdf|excel#Chỉ gửi mã sau khi đã nhận tiền. Không xin mật khẩu của khách.#Mã lỗi thì đổi mã. Mã đã dùng thì không hoàn.
Vé, du lịch|hen|đêm|khởi hành|vé|phòng|tour|lịch trình#Ngày giờ dùng được=ngày|giờ|thứ;Gồm những gì=gồm|bao gồm;Huỷ đổi ra sao=huỷ|hủy|đổi#Gửi mã và giờ tập trung cho khách. Nhắc trước một ngày.#Ghi rõ huỷ trước mấy ngày thì hoàn bao nhiêu.
Dịch vụ|hen|buổi|giờ|tận nhà|đặt lịch|thợ|gói#Làm trong bao lâu=phút|giờ|buổi|ngày;Làm ở đâu=tại nhà|tận nhà|tại shop|online|tại tiệm;Gồm những gì=gồm|bao gồm#Chốt giờ và địa chỉ, nhắc khách trước hai tiếng.#Huỷ sát giờ thì tính sao phải nói trước.
Đồ cũ, sưu tầm|cu|đã dùng|secondhand|2hand|cổ|phiên bản|like new#Còn mới mấy phần=%|mới|trầy|xước;Lỗi đang có=lỗi|trầy|xước|không lỗi;Nguồn gốc=mua|chính hãng|năm|đời#Chụp mọi vết trầy trước khi gửi.#Cho khách xem kỹ lúc nhận, nói trước có nhận lại không.`
const DS={};for(const d of BANG.split('\n')){const[a,ghi,goi,doi]=d.split('#'),[ten,quy,...dau]=a.split('|');DS[ten]={ten,quy:quy==='so_'?'giao':quy,dau:dau.join('|'),ghi:ghi.split(';').map(x=>{const i=x.indexOf('=');return[x.slice(0,i),x.slice(i+1)]}),goi,doi}}
const gon=s=>String(s??'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim(),
 /* đơn vị đứng sau số (500ml), chữ thường thì phải đứng riêng */
 tu=r=>new RegExp(`(?<![\\p{L}])(?:${r})(?![\\p{L}])`,'iu'),RE=new Map,co=(r,s)=>{if(!RE.has(r))RE.set(r,tu(r));return RE.get(r).test(s)},dem=(r,s)=>new Set((s.match(new RegExp(`(?<![\\p{L}])(?:${r})(?![\\p{L}])`,'giu'))||[])).size
/* ---------- câu phải hỏi khách, tuỳ món ---------- đã có câu trả lời trong lời khách thì thôi */
const HOI=[['ốp lưng|ốp điện thoại|bao da điện thoại|dán màn hình|miếng dán','Bạn dùng máy gì, đời nào?','iphone|samsung|oppo|xiaomi|redmi|vivo|realme|galaxy|\\d+ ?(pro|plus|promax)'],
['cáp sạc|dây sạc|củ sạc|cục sạc|đầu sạc','Máy bạn cắm cổng nào, Type-C hay Lightning?','type|lightning|iphone|samsung|android'],
['laptop|máy tính xách tay|macbook|máy tính bàn','Bạn dùng để học, làm văn phòng hay chơi game, dựng hình?','học|văn phòng|game|đồ hoạ|đồ họa|dựng|code|lập trình'],
['điện thoại|smartphone|iphone|máy tính bảng','Bạn cần nhất là pin lâu, chụp ảnh hay chơi game?','pin|chụp|ảnh|game|học|người già|bố|mẹ'],
['tủ lạnh|nồi cơm điện|nồi chiên không dầu|máy giặt|nồi','Nhà bạn mấy người dùng?','\\d+ ?người|một mình|gia đình'],
['máy lạnh|điều hoà|điều hòa|máy lọc không khí|quạt trần','Phòng bạn khoảng bao nhiêu mét vuông?','\\d+ ?(m2|m²|mét)'],
['giường|sofa|tủ|kệ|bàn|thảm|rèm|nệm|đệm','Chỗ bạn định đặt rộng khoảng bao nhiêu?','\\d+ ?(m|cm|mét)(?![\\p{L}])'],
['lốp xe|vỏ xe|nhớt|dầu nhớt|má phanh|bố thắng|bugi|phụ tùng|gương xe|ắc quy|bình ắc quy|camera hành trình|thảm ô tô','Bạn chạy xe gì, đời nào?','honda|yamaha|wave|vision|sh|air blade|exciter|vinfast|toyota|mazda|kia|hyundai|đời|20\\d\\d'],
['mũ bảo hiểm|nón bảo hiểm|nhẫn','Bạn đo giúp mình cỡ bao nhiêu?','\\d+ ?(cm|mm)|size|ni'],
['kem dưỡng|kem dưỡng da|kem chống nắng|kem nền|sữa rửa mặt|toner|nước hoa hồng|serum|tẩy trang|mặt nạ|phấn trang điểm|phấn phủ','Da bạn khô, dầu hay nhạy cảm?','(da )?(khô|dầu|nhờn|nhạy cảm|mụn|hỗn hợp|thường)'],
['dầu gội|dầu xả|thuốc nhuộm tóc','Tóc bạn khô, dầu hay đã nhuộm?','khô|dầu|nhuộm|uốn|gàu|rụng'],
['nước hoa','Bạn thích mùi tươi mát, hoa ngọt hay gỗ ấm?','mát|hoa|ngọt|gỗ|ấm|nhẹ|trái cây'],
['son|son môi','Bạn thích màu cam, đỏ, hồng hay nâu?','cam|đỏ|hồng|nâu|đất'],
['sữa bột|tã|bỉm|đồ chơi|xe đồ chơi|búp bê|đồ chơi xếp hình|áo bé|xe đẩy em bé|ghế ăn dặm|bình sữa','Bé được mấy tuổi, hay mấy tháng rồi?','\\d+ ?(tuổi|tháng|kg)|sơ sinh'],
['thức ăn cho thú cưng|hạt cho chó|hạt cho mèo|dây dắt chó|chuồng chó|áo cho chó','Bé nhà bạn là chó hay mèo, nặng khoảng mấy ký?','\\d+ ?(kg|ký|kí)'],
['hoa tươi|bó hoa|lẵng hoa|hoa khai trương','Bạn tặng dịp gì, cần giao mấy giờ?','sinh nhật|cưới|khai trương|viếng|kỷ niệm|tốt nghiệp|\\d+ ?(giờ|h)'],
['chậu cây|cây cảnh|sen đá|cây ăn trái','Chỗ đặt cây có nắng không, hay trong phòng?','nắng|trong phòng|trong nhà|ban công|văn phòng|râm'],
['bánh kem|bánh sinh nhật','Bánh cho mấy người ăn, ghi chữ gì, cần lúc nào?','\\d+ ?người'],
['hải sản|thịt|lẩu|set nướng|trái cây|hoa quả','Bạn mua cho mấy người ăn?','\\d+ ?(người|kg|ký)'],
['vợt cầu lông|vợt tennis|vợt pickleball|đàn guitar|đàn ukulele|đàn piano|máy ảnh|tạ tay','Bạn mới tập hay đã chơi lâu rồi?','mới|lâu|chuyên|tập'],
['máy khoan|máy cắt|máy mài|máy hàn','Bạn khoan, cắt trên gỗ, tường hay sắt?','gỗ|tường|bê tông|sắt|kính'],
['sơn|gạch ốp|giấy dán tường','Bạn làm khoảng bao nhiêu mét vuông?','\\d+ ?(m2|m²|mét)'],
['hạt giống|phân bón','Bạn trồng cây gì, trong chậu hay ngoài vườn?','rau|hoa|cây|chậu|vườn|lúa'],
['áo đồng phục|in áo|in ấn|danh thiếp|tem nhãn|hộp giấy|túi giấy|tờ rơi','Bạn cần bao nhiêu cái, đã có hình in chưa?','\\d+ ?(cái|áo|tờ|hộp|bộ)'],
['quà khắc tên|cốc in hình|đồ handmade|thiệp','Bạn muốn khắc hay in chữ gì, cần ngày nào?','khắc|ngày|chữ'],
['tour|khách sạn|homestay|vé máy bay|vé xe','Bạn đi ngày nào, mấy người?','\\d+ ?người|ngày'],
['dọn nhà|sửa máy lạnh|sửa điện nước|cắt tóc|làm móng|chụp ảnh cưới|trang điểm cô dâu|gia sư','Bạn cần làm ngày nào, ở khu vực nào?','ngày|mai|thứ|quận|huyện|phường'],
['khoá học|khóa học|phần mềm|tài khoản|ebook','Bạn dùng trên điện thoại hay máy tính?','điện thoại|máy tính|windows|mac|ipad']].map(([m,c,d])=>({m,c,d}))
/* ---------- luật: cam là không bày, giay là phải có giấy tờ. Chỉ xét món đứng đầu tên, "gạt tàn", "hộp đựng" không tính ---------- */
const LUAT=[['cam','thuốc lá điện tử|vape|pod hút|tinh dầu vape|thuốc lá nung nóng|máy hút thuốc lá điện tử|shisha|bóng cười|khí cười','Thuốc lá điện tử, thuốc lá nung nóng và bóng cười đang bị cấm mua bán.'],
['cam','thuốc lá|xì gà','Chốt không cho bán thuốc lá qua mạng.'],
['cam','súng(?! (bắn nước|nước|đồ chơi|bắn keo|keo|bắn bong bóng|phun sơn|bắn ghim|massage|siết|nerf|bắn đinh))|đạn(?! đồ chơi)|dùi cui|roi điện|bình xịt hơi cay|dao găm|kiếm nhật|mã tấu|còng số 8','Vũ khí và công cụ hỗ trợ không được bán tự do.'],
['cam','pháo(?! (giấy|kim tuyến|hoa giấy|điện|đồ chơi|sinh nhật))|thuốc pháo|thuốc nổ','Pháo nổ bị cấm. Pháo hoa chỉ nơi được phép mới bán.'],
['cam','ngà voi|sừng tê giác|vảy tê tê|mật gấu|cao hổ|nanh hổ|da hổ|rùa biển|đồi mồi|thú rừng|thịt rừng|thịt chó sói|khỉ con|cú mèo','Động vật hoang dã và đồ làm từ chúng bị cấm buôn bán.'],
['cam','ma tuý|ma túy|cần sa|thuốc lắc|nấm thần|tem giấy lsd|thuốc mê|thuốc kích dục','Chất cấm, không được bán.'],
['cam','bằng đại học giả|bằng giả|giấy tờ giả|làm bằng|tiền giả|con dấu giả|cccd giả','Giấy tờ giả, tiền giả là phạm pháp.'],
['cam','sim kích hoạt sẵn|sim rác|tài khoản ngân hàng|cho thuê tài khoản ngân hàng|data khách hàng|danh sách số điện thoại','Mua bán tài khoản ngân hàng, sim kích hoạt sẵn, dữ liệu cá nhân là vi phạm.'],
['cam','camera giấu kín|camera nguỵ trang|camera ngụy trang|bút quay lén|máy nghe lén|thiết bị định vị lén','Thiết bị quay lén, nghe lén không được bán tự do.'],
['cam','thuốc kháng sinh|kháng sinh|thuốc kê đơn|amoxicillin|thuốc ngủ|thuốc phá thai','Thuốc kê đơn không bán online được, trừ trường hợp đặc biệt luật cho phép.'],
['giay','rượu|rượu vang|vang đỏ|whisky|vodka|soju|bia|bia thủ công','Bán rượu bia qua mạng phải hỏi tuổi, không bán cho người dưới 18. Rượu từ 5,5 độ cần đủ điều kiện kinh doanh.'],
['giay','thuốc(?! (nhuộm|lào|trừ|diệt|tẩy|lá|bảo vệ))|siro ho|thuốc giảm đau|thuốc cảm|paracetamol','Chỉ cơ sở được phép kinh doanh dược mới bán thuốc, và online thì chỉ thuốc không kê đơn.'],
['giay','thực phẩm chức năng|viên uống|vitamin|collagen|thực phẩm bảo vệ sức khoẻ|trà giảm cân|thuốc giảm cân|viên giảm cân','Phải có bản công bố sản phẩm. Không được viết là chữa bệnh.'],
['giay','máy đo huyết áp|máy đo đường huyết|máy trợ thính|máy xông|kim tiêm|que thử|ống nghe|nhiệt kế|kính áp tròng','Thiết bị y tế cần giấy tờ lưu hành, tuỳ loại.'],
['giay','sữa bột|sữa công thức','Sữa cho bé dưới 24 tháng không được quảng cáo. Kiểm hạn dùng và nguồn nhập.'],
['giay','thuốc trừ sâu|thuốc diệt cỏ|thuốc bảo vệ thực vật|thuốc diệt chuột|phân bón','Cần đủ điều kiện buôn bán, và phải để xa đồ ăn.'],
['giay','bình gas|gas mini|cồn|axit|hoá chất|hóa chất','Hàng dễ cháy hoặc độc, nhiều bên giao hàng không nhận.'],
['giay','vàng miếng|vàng trang sức|vàng 24k|vàng 9999|kim cương','Bán vàng cần đủ điều kiện riêng. Vàng trang sức phải ghi đúng tuổi và khối lượng.'],
['giay','mũ bảo hiểm|nón bảo hiểm|đồ chơi','Cần có dấu hợp quy CR trên sản phẩm.'],
['giay','chó con|mèo con|cún con|chó cảnh|mèo cảnh|chim cảnh','Cần giấy tiêm phòng. Nhiều bên giao hàng không chở vật sống.'],
['giay','kem trộn|mỹ phẩm tự làm|son handmade|kem body tự làm','Mỹ phẩm tự làm vẫn phải có phiếu công bố mới được bán.']]
const GIA_=/(?<!\p{L})(super fake|superfake|fake|rep ?1 ?[:\-]? ?1|replica|hàng nhái|hàng giả|hàng like auth)(?!\p{L})/iu,CHUA=/(?<!\p{L})(chữa (khỏi|hết|dứt|bệnh|ung thư)|trị dứt|đặc trị|khỏi hẳn|trắng sau \d+ (ngày|đêm)|giảm \d+ ?kg)(?!\p{L})/iu
const DEM=/^(?:(?:cái|chiếc|hộp|gói|chai|lọ|bộ|set|combo|túi|thùng|cây|tuýp|lốc|viên|hàng|bán|\d+) )+/
function luat(h){const t=gon(h.ten).replace(/[^\p{L}\d ]/gu,' ').replace(/\s+/g,' ').trim(),t2=t.replace(DEM,''),het=gon([h.ten,h.mo,...h.tt||[]].join('. '))
 if(GIA_.test(het)&&!/không (bán|phải)[^.]{0,20}(fake|nhái|giả)/.test(het))return{muc:'cam',t:'Hàng nhái nhãn hiệu không được bán.'}
 const do_=/^(hộp|túi|bao|kệ|giá|ly|cốc|gạt|dụng cụ|phụ kiện|bật|đồ khui|mô hình|tranh|áo|sách|mặt nạ|bao da)(?!\p{L})/u.test(t)&&!/^(hộp|túi|bao|ly|cốc) (thuốc|rượu|bia|pháo)/.test(t)
 if(!do_)for(const[muc,r,n]of LUAT){const re=`^(?:${r})(?!\\p{L})`;if(!RE.has(re))RE.set(re,new RegExp(re,'iu'));if(RE.get(re).test(t2)||RE.get(re).test(t))return{muc,t:n}}
 if(CHUA.test(het)&&!/không (phải|thay)/.test(het))return{muc:'giay',t:'Lời tả đang hứa chữa bệnh hoặc hứa kết quả. Nên bỏ câu đó.'};return null}
/* ---------- phân tích: gom nhiều dấu hiệu rồi mới kết luận, kèm lý do và khả năng thứ hai ---------- */
const CHOAI=[[/(?:cho|của) (?:bé |các )?(?:chó|mèo|cún|boss|thú cưng|hamster|chim|cá cảnh)(?!\p{L})/u,'Thú cưng','ghi là cho thú cưng'],[/(?<!\p{L})(?:cũ|đã dùng|đã qua sử dụng|2hand|second ?hand|like new|99%)(?!\p{L})/u,'Đồ cũ, sưu tầm','ghi là hàng đã dùng'],[/(?<!\p{L})(?:khắc tên|in hình theo|in theo yêu cầu|đặt làm|theo yêu cầu)(?!\p{L})/u,'Quà tặng, đặt làm','ghi là làm theo yêu cầu'],[/(?:cho|lắp) (?:xe|ô tô|xe máy|xe hơi)(?!\p{L}| đẩy| đồ)|(?<!\p{L})(?:ô tô|xe máy)$/u,'Đồ xe','ghi là dùng cho xe'],[/cho (?:bé|em bé|trẻ|trẻ em|trẻ sơ sinh)(?!\p{L})(?! (?:chó|mèo))/u,'Đồ mẹ bé','ghi là cho bé']]
/* dòng không hợp với món thì không đòi ghi */
const BOT=[[/^(?!.*(nồi|chảo|bát|tô|đĩa|hộp|khay|ấm|xoong|cốc|ly)(?!\p{L}))/u,/bếp từ/],[/rượu|bia|vang|soju/u,/^(Nóng|Ngọt|Có sữa)/],[/bông tai|vòng|dây chuyền/u,/^Kích cỡ/]]
const DOI={'Trẻ em':'Đồ mẹ bé','Sách':'Sách, văn phòng','Khác':''},dung=n=>DS[n]?n:DS[DOI[n]]?DOI[n]:''
function xet(h,shop=[]){const L=window.LOGIC,ten=gon(h.ten),than=gon([h.mo,...h.tt||[]].join('. ')),d={},vi={},cong=(n,k,l)=>{if(!DS[n])return;d[n]=(d[n]||0)+k;if(l&&!(vi[n]??=[]).includes(l))vi[n].push(l)}
 const a=L.tim(h.ten);if(a){const n=dung(a.nganh);cong(n,a.i<3?5:3,`tên có "${a.ten}"`)}
 for(const g of(h.goi||[]).slice(0,4)){const b=L.tim(g);if(b)cong(dung(b.nganh),1.2,`khách hay gọi là ${g}`)}
 for(const[r,n,l]of CHOAI)if(r.test(ten))cong(n,n==='Thú cưng'?6:n==='Đồ cũ, sưu tầm'?1.5:n==='Đồ mẹ bé'&&a&&/Đồ chơi/.test(a.nganh)?0:a&&n!=='Đồ mẹ bé'?2.5:4,l)
 for(const n of Object.keys(DS)){const k=dem(DS[n].dau,ten+'. '+than);if(k)cong(n,Math.min(2.4,k*.8),k>1?'lời tả có chữ hay gặp ở ngành này':'')}
 const kh=dung(h.loai)||dung(L.tim(h.loai||'')?.nganh);if(kh)cong(kh,1.8,`shop đang xếp ở "${h.loai}"`)
 /* hàng xóm: món lạ trên kệ chuyên một ngành thì nghiêng nhẹ về ngành đó */
 if(!a&&shop.length>2){const o={};for(const x of shop)if(x!==h&&x.id!==h.id){const n=L.cua(x);if(n)o[dung(n.nganh)]=(o[dung(n.nganh)]||0)+1}const[n,k]=Object.entries(o).sort((p,q)=>q[1]-p[1])[0]||[];if(k>shop.length*.5)cong(n,.9,`shop chủ yếu bán ${n.toLowerCase()}`)}
 const x=Object.entries(d).filter(([n])=>n).sort((p,q)=>q[1]-p[1]),e=x.slice(0,5).map(([,v])=>Math.exp(v*.75)),T=e.reduce((p,q)=>p+q,0)+Math.exp(1),chac=x.length?e[0]/T:0,n=x[0]?.[0]||'',N=DS[n],chu=ten+'. '+than+(h.size?.length?'. size '+h.size.join(' '):'')+(h.pl?'. '+h.pl.ds.map(p=>p.ten).join(' '):'')
 return{nganh:n,loai:a?.ten||'',chac:Math.round(chac*100)/100,ro:chac>=.6,hai:x[1]&&chac<.6?x[1][0]:'',vi:vi[n]?.filter(Boolean).slice(0,3)||[],quy:N?.quy||'giao',thieu:N?N.ghi.filter(([t,r])=>!BOT.some(([m,b])=>b.test(t)&&m.test(ten))&&!co(r,chu.replace(/(\d)(?=\p{L})/gu,'$1 '))).map(([t])=>t):[],goi:N?.goi||'',doi:N?.doi||'',hoi:cauHoi(h)?.c||'',luat:luat(h)}}
const nhoX=new Map,nhanh=h=>{const k=[h.id,h.ten,h.mo,h.loai,h.size?.length].join('|');if(!nhoX.has(k)){if(nhoX.size>3000)nhoX.clear();nhoX.set(k,xet(h))}return nhoX.get(k)}
/* câu cần hỏi cho món này, lấy theo loại hàng nhận ra trong tên */
function cauHoi(h){const t=gon(h.ten);let a=null;for(const x of HOI){const m=t.match(new RegExp(`(?<!\\p{L})(?:${x.m})(?!\\p{L})`,'iu'));if(m&&(!a||m.index<a.i))a={...x,i:m.index}}return a&&a.i<4?a:null}
/* khách đã nói rồi hoặc shop đã ghi rõ thì không hỏi nữa */
const hoiKhach=(h,cau)=>{const x=cauHoi(h);return x&&!co(x.d,gon(cau))?x.c:''}
const cacNganh=hang=>{const o={};for(const h of hang){const n=nhanh(h).nganh;if(n)o[n]=(o[n]||0)+1}return Object.entries(o).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
/* phần kiến thức đưa cho AI, chỉ các ngành shop đang bán */
function choAI(hang,cau=''){const l=cacNganh(hang).slice(0,4),q=[...new Set(hang.map(h=>cauHoi(h)?.c).filter(Boolean))].slice(0,5);return l.length?`Kiến thức nghề:\n${l.map(n=>`${n}: khi bán phải rõ ${DS[n].ghi.map(x=>x[0].toLowerCase()).join(', ')}. Đổi trả thường gặp: ${DS[n].doi}`).join('\n')}${q.length?`\nCâu nên hỏi khi khách chưa nói: ${q.join(' ')}`:''}\nKiến thức nghề chỉ để biết cần hỏi gì, không phải thông tin của món hay chính sách của shop.`:''}
/* khách gọi thẳng tên ngành: đồ chơi, mỹ phẩm, phụ kiện */
const NOI=[['đồ chơi','Đồ chơi'],['mỹ phẩm|đồ trang điểm|đồ dưỡng da','Mỹ phẩm'],['phụ kiện','Phụ kiện'],['trang sức|nữ trang','Trang sức'],['đồ uống|thức uống|nước uống','Đồ uống'],['đồ ăn|món ăn|đồ ăn vặt','Đồ ăn'],['đồ bếp|đồ nhà bếp|dụng cụ bếp','Đồ bếp'],['đồ điện tử','Điện tử'],['đồ (?:cho )?thú cưng','Thú cưng'],['cây cảnh|cây xanh','Cây hoa'],['giày dép','Giày dép'],['văn phòng phẩm','Sách, văn phòng'],['đồ thể thao|đồ tập','Thể thao'],['đồ thờ|đồ cúng','Đồ thờ, đồ lễ']]
const nganhNoi=(cau,hang)=>{const s=gon(cau);for(const[r,n]of NOI)if(co(r,s)&&!/phối|phòng|bộ đồ/.test(s)){const l=hang.filter(h=>nhanh(h).nganh===n);if(l.length)return{ten:n,ds:l}}return null}
/* món đang nằm sai gian: gian hiện tại là một ngành thật, khác hẳn ngành phân tích ra, và đủ chắc */
const GAN={'Trẻ em':['Đồ mẹ bé','Đồ chơi','Quần áo','Giày dép'],'Đồ nhà':['Đồ bếp','Đồ điện nhà','Cây hoa'],'Phụ kiện':['Trang sức','Giày dép'],'Quần áo':['Đồ mẹ bé','Giày dép']}
const lech=(h,x=nhanh(h))=>x.nganh&&x.chac>=.6&&h.loai!==x.nganh&&!(GAN[h.loai]||[]).includes(x.nganh)?x.nganh:''
window.NGHE={nganhNoi,lech,DS,xet,nhanh,luat,hoiKhach,cacNganh,choAI,TEN:Object.keys(DS)}

/* ================= SUY: nghĩ trước khi trả lời. Đọc điều khách không muốn, mức tiền thấp nhất, so sánh, tính tiền ================= */
const tien=n=>n.toLocaleString('vi-VN')+'đ',BO=new Set('gì biết được nào lắm đâu sao cần quan vấn đề đắt mắc rẻ có ai thấy hiểu kịp nhiều quá muốn mua đồ món cái hàng shop giao tiền vừa hợp ổn đẹp nữa thêm còn bao'.split(' '))
const KHONG=/(?<!\p{L})(không phải|dị ứng|kiêng|(?:không|ko|đừng|hông) (?:ăn|uống) được|(?:không|ko|đừng|hông|trừ|tránh)(?: (?:có|lấy|thích|ăn|uống|dùng|bỏ|chọn|mặc|đưa))?(?: (?:màu|loại|vị|mùi))?)(?: với)? ([\p{L}][\p{L} ]{1,24}?)(?=\s*(?:[,.?!;]|$| và | nhưng | mà | thì | nhé| nha| ạ| đâu| nữa| hả| à| không| chưa| shop| tìm| mua| dưới | trên | tầm | khoảng | có | cho ))/giu
const HAI=/^(?:không|ko|đừng|hông)$/iu
function doc(cau){const s=String(cau).normalize('NFC'),tranh=[];let sach=s;for(const m of s.matchAll(KHONG)){const dau=gon(m[1]),v=gon(m[2]).replace(/^(?:màu|loại|vị|mùi|đồ) /,''),w=v.split(' ');if(!v||BO.has(w[0])||BO.has(v)||w.length>4)continue;/* "không" đứng trơ dễ là câu hỏi, chỉ nhận khi có động từ hoặc là màu */if(HAI.test(dau)&&!/^(đen|trắng|đỏ|xanh|vàng|hồng|nâu|xám|tím|cam|caffeine|cồn)(?!\p{L})/u.test(v)||/^(?:không|ko|hông) có/.test(dau)&&/(hả|à|sao|vậy|\?)[ .!?]*(shop|bạn|em|ạ)?[ .!?]*$/u.test(gon(s)))continue;tranh.push({t:v,nang:/dị ứng|kiêng|được/.test(dau)?1:0,g:m[0]});sach=sach.replace(m[0],' ')}
 const g=gon(s).match(/(?:trên|từ|ít nhất|tối thiểu|hơn) (\d+(?:[.,]\d+)?) ?(k|nghìn|ngàn|tr|triệu)?(?= ?(?:đến|tới|-|trở|,|$| |đ))/u),dv=g&&(g[2]||gon(s).slice(g.index).match(/\d ?(k|nghìn|ngàn|tr|triệu)/)?.[1]),tu_=g&&dv?Math.round(+g[1].replace(',','.')*(/tr/.test(dv)?1e6:1e3)):0
 if(tu_>=1000)sach=sach.replace(/(trên|từ|ít nhất|tối thiểu|hơn) \d+(?:[.,]\d+)? ?(k|nghìn|ngàn|tr|triệu)?/iu,' ').replace(/ (đến|tới|-) ?(?=\d)/u,' dưới ');
 return{tranh,tu:tu_>=1000?tu_:0,cau:sach.replace(/\s+/g,' ').replace(/^[ ,.]+|[ ,]+$/g,'').trim()}}
const chuMon=h=>gon([h.ten,h.mo,...h.tt||[],...h.goi||[]].join('. '))
/* món thường có chất khách tránh dù lời tả không nói ra */
const HAY=[[/^sữa|lactose/u,'latte|cappuccino|mocha|bạc xỉu|trà sữa|cacao|sô cô la|socola|chocolate|phô mai|cheese|bơ lạt|bánh kem|sữa chua|yaourt|kem tươi|whey|bánh flan|pudding'],[/hải sản|đồ biển/u,'tôm|cua|ghẹ|mực|cá|nghêu|sò|ốc|hàu|mắm|sushi'],[/đậu phộng|lạc|^hạt/u,'đậu phộng|bơ đậu phộng|satay|hạt dinh dưỡng|granola|hạnh nhân|óc chó|hạt điều|kẹo lạc|gỏi cuốn'],[/gluten|bột mì|lúa mì/u,'bánh mì|bánh ngọt|mì|bánh quy|bánh kem|pizza|bột mì|nui'],[/trứng/u,'trứng|bánh flan|bánh kem|mayonnaise|bánh bông lan|bánh quy'],[/cồn|rượu/u,'rượu|bia|vang|soju|cocktail|nước hoa'],[/caffeine|cafein|cà phê/u,'cà phê|latte|cappuccino|espresso|trà|matcha|nước tăng lực|cacao'],[/^bò|^thịt/u,'bò|phở|bún bò|steak']]
/* món có dính điều khách tránh không. "không đường" trong lời tả thì không tính là có */
function dinh(h,t){const s=chuMon(h),r=new RegExp(`(?<!\\p{L})${t.replace(/[^\p{L} ]/gu,'')}(?!\\p{L})`,'giu');for(const m of s.matchAll(r))if(!/(không|ko|chưa|ít)( (có|chứa|thêm|dùng|cay))?( \p{L}+,?)? $/u.test(s.slice(Math.max(0,m.index-16),m.index)))return true;return false}
/* shop ghi thẳng là không có chất đó */
const dinh0=(h,t)=>new RegExp(`không (có|chứa|dùng)? ?${t.replace(/[^\p{L} ]/gu,'')}`,'iu').test(chuMon(h))
/* lọc kệ theo điều khách tránh, trả lại bước đã nghĩ để khách thấy */
function loc(shop,x){if(!x.tranh.length&&!x.tu)return{shop,nghi:[],nhac:''};const nghi=[],cu=shop.hang.length;let hang=shop.hang;for(const t of x.tranh){const q=t.nang&&HAY.find(k=>k[0].test(t.t))?.[1];hang=hang.filter(h=>!dinh(h,t.t)&&!(q&&co(q,chuMon(h))&&!dinh0(h,t.t)));nghi.push(`Tránh ${t.t}`)}if(x.tu){hang=hang.filter(h=>h.gia>=x.tu);nghi.push(`Từ ${tien(x.tu)} trở lên`)}if(cu>hang.length)nghi.push(`Bỏ ra ${cu-hang.length} món không hợp`);return{shop:{...shop,hang},nghi,nang:x.tranh.filter(t=>t.nang).map(t=>t.t)}}
/* so hai món, xếp rẻ nhất, tính tiền mấy cái. Không phải kiểu câu này thì trả null */
function tinh(shop,cau,da=[],truoc=''){const s=gon(cau),N=window.NAO,con=h=>shop.ton?.[h.id]!==0,mon=da.map(i=>shop.hang.find(h=>h.id===i)).filter(Boolean)
 const so_=/so sánh|khác (gì|nhau)|(?:cái|món|loại|mẫu|con|chiếc) nào (?:tốt|hợp|đáng|nên|bền|ổn|ngon|đẹp)|nên (?:lấy|mua|chọn) (?:cái|món|loại|mẫu) nào/.test(s)||/(?<!\p{L})(hay|hoặc)(?!\p{L}).*(tốt|hợp|đáng|nên|bền|ổn|ngon)|(?:nên|tốt|hợp)[^?]* hay /u.test(s)
 if(so_){const c=[],thieu=[];for(const k of s.replace(/so sánh|giúp mình|cho mình|nên (lấy|mua|chọn)|khác (gì|nhau).*$|(cái|món|loại|mẫu) nào.*$|(?<!\p{L})thì(?!\p{L}).*$/gu,' ').split(/(?<!\p{L})(?:hay là|hay|và|với|hoặc)(?!\p{L})|,/u)){if(k.trim().length<2)continue;const t=window.LOGIC.tim(k),cu=t&&shop.hang.filter(h=>window.LOGIC.hop(h,t)),h=N.monNoiToi(shop,k)||cu?.[0];if(t&&!cu.length){thieu.push(t.ten);continue}if(h&&!c.includes(h))c.push(h)}if(thieu.length&&c.length)return{t:`Shop chưa có ${thieu.join(', ')} nên mình chưa so được. Shop có ${c[0].ten}, ${tien(c[0].gia)}. ${c[0].mo||''}`.trim(),mon:[c[0].id],khong:thieu[0],chac:1,nghi:['Tìm đủ món để so']};const l=c.length>1?c:mon.length>1?mon:[];if(l.length>1)return soSanh(shop,l.slice(0,3),cau+' '+truoc)}
 /* có nên mua không: nói cái hợp, cái shop chưa ghi, không khen suông */
 if(/có nên (mua|lấy)|(có )?đáng (mua|tiền)|cần (lưu ý|để ý|biết) gì|nên hỏi gì|có tốt không|ổn không/.test(s)&&!/ hay /.test(s)){const h=N.monNoiToi(shop,cau)||mon.length===1&&mon[0];if(h){const x=window.NGHE.xet(h,shop.hang),hop=(h.mo||'').split(/(?<=[.!?])\s+/).find(y=>/hợp|dành|dễ|cho/i.test(y))||(h.mo||'').split(/(?<=[.!?])\s+/)[0]||'',l=x.thieu.slice(0,3).map(t=>t.toLowerCase());return{t:`${h.ten} ${tien(h.gia)}. ${hop} ${l.length?`Shop chưa ghi ${l.join(', ')}, bạn nên hỏi trước khi lấy.`:'Shop đã ghi đủ những điều người mua hay hỏi.'}${x.hoi?` ${x.hoi}`:''}`.replace(/ +/g,' '),mon:[h.id],chac:1,goi:[...(l.length?['Hỏi shop điều chưa rõ']:[]),'Lấy món này','Món khác'],nghi:['Đọc lời tả của shop','Soát điều còn thiếu']}}}
 const nhat=s.match(/(rẻ|mềm|đắt|mắc|cao tiền|giá thấp|giá cao) (?:tiền )?nhất/u);if(nhat&&!/phí|ship/.test(s)){const re=/rẻ|thấp|mềm/.test(nhat[1]),l=window.LOGIC.tim(s),k=(l?shop.hang.filter(h=>window.LOGIC.hop(h,l)):/(trong|mấy|số) .*(này|đó)|^(cái|món) nào/.test(s)&&mon.length>1?mon:shop.hang).filter(h=>con(h)&&h.gia>0).sort((a,b)=>re?a.gia-b.gia:b.gia-a.gia);if(k.length)return{t:`${re?'Rẻ':'Cao tiền'} nhất${l?` trong ${l.ten}`:''} là ${k[0].ten}, ${tien(k[0].gia)}.${k[1]?` Kế đó là ${k[1].ten}, ${tien(k[1].gia)}.`:''}`,mon:k.slice(0,3).map(h=>h.id),chac:1,nghi:[`Xếp giá ${k.length} món`]}}
 const mua=s.match(/(\d+(?:[.,]\d+)?) ?(k|nghìn|ngàn|tr|triệu) (?:thì )?(?:mua|lấy) (?:được )?mấy/u);if(mua){const lo_=window.LOGIC.tim(s),h=N.monNoiToi(shop,cau)||lo_&&shop.hang.filter(h=>window.LOGIC.hop(h,lo_)).sort((a,b)=>a.gia-b.gia)[0]||mon.length===1&&mon[0],t=Math.round(+mua[1].replace(',','.')*(/tr/.test(mua[2])?1e6:1e3));if(h&&h.gia>0){let n=Math.floor(t/h.gia);while(n&&n*h.gia+(n*h.gia<shop.mien?shop.phi||0:0)>t)n--;return{t:n?`${tien(t)} mua được ${n} ${h.ten}, hết ${tien(n*h.gia+(n*h.gia<shop.mien?shop.phi||0:0))}${n*h.gia<shop.mien&&shop.phi?' đã gồm phí giao':', miễn phí giao'}.`:`${tien(t)} chưa đủ một ${h.ten}, món này ${tien(h.gia)}${h.gia<shop.mien&&shop.phi?`, thêm phí giao ${tien(shop.phi)}`:''}.`,mon:[h.id],chac:1,nghi:['Tính cả phí giao']}}}
 const sl=s.match(/(?<![\p{L}\d.,])(\d{1,3}) (?:cái|chiếc|ly|hộp|gói|chai|bộ|đôi|cây|cuốn|kg|ký|phần)?/u);if(sl&&/(bao nhiêu|nhiêu|hết mấy|tổng)/.test(s)&&!/\d ?(k|tuổi|cm|m|tr)(?!\p{L})/u.test(s)){const h=N.monNoiToi(shop,cau),n=+sl[1];if(h&&n>1&&h.gia>0&&!gon(h.ten).includes(sl[1])){const t=n*h.gia,p=t<shop.mien?shop.phi||0:0,c=shop.ton?.[h.id];return{t:`${n} ${h.ten} là ${tien(t)}${p?`, thêm phí giao ${tien(p)}, hết ${tien(t+p)}`:', miễn phí giao'}.${c>0&&c<n?` Shop chỉ còn ${c}.`:''}`,mon:[h.id],chac:1,nghi:[`Tính ${n} nhân ${tien(h.gia)}`]}}}
 return null}
function soSanh(shop,l,can){const a=[...l].sort((x,y)=>x.gia-y.gia),re=a[0],dac=a.at(-1),rieng=h=>(h.tt||[]).filter(t=>!l.some(k=>k!==h&&(k.tt||[]).includes(t))).slice(0,2),ten=new Set(l.flatMap(h=>gon(h.ten).split(' ')))
 /* khách cần gì: chấm từng món theo câu khách, bỏ chữ trong tên món */
 const c=gon(can).split(/[^\p{L}\d]+/u).filter(w=>!ten.has(w)).join(' '),D=new Map(window.NAO.tim({...shop,hang:l},c).map(r=>[r.h,r.d])),x=[...l].sort((p,q)=>(D.get(q)||0)-(D.get(p)||0)),hon=(D.get(x[0])||0)-(D.get(x[1])||0)>.25?x[0]:null,cau=h=>(h.mo||'').split(/(?<=[.!?])\s+/).find(y=>/hợp|dành|dễ|cho/i.test(y))||(h.mo||'').split(/(?<=[.!?])\s+/)[0]||''
 return{t:`${l.map(h=>`${h.ten} ${tien(h.gia)}${rieng(h).length?`: ${rieng(h).map(t=>t[0].toLowerCase()+t.slice(1)).join(', ')}`:''}`).join('. ')}. ${hon?`Với điều bạn cần thì ${hon.ten} hợp hơn. ${cau(hon)}`:dac.gia>re.gia?`Hai món chênh ${tien(dac.gia-re.gia)}. Muốn tiết kiệm thì lấy ${re.ten}. Bạn dùng vào việc gì để mình chọn kỹ hơn?`:'Giá bằng nhau. Bạn dùng vào việc gì để mình chọn giúp?'}`.replace('Hai món',l.length>2?'Rẻ nhất và cao nhất':'Hai món').trim(),mon:hon?[hon.id,...l.filter(h=>h!==hon).map(h=>h.id)]:l.map(h=>h.id),hoiLai:hon?0:1,chac:hon?1:0,nghi:[`So ${l.length} món`,hon?'Đối chiếu điều bạn cần':'So giá và thông số']}}
window.SUY={doc,loc,tinh,dinh}}
