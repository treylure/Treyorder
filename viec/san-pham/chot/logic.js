/* Agent logic: biết loại hàng, soát giỏ, soát shop. Chỉ dùng luật, không cần AI, máy chủ dùng chung.
   Mỗi dòng: ngành | tên chung và tên khác | loại nhỏ và tên khác; loại nhỏ... Khách hỏi loại nhỏ thì chỉ món đúng loại nhỏ đó mới được đưa ra. */
{const BANG=`Phụ kiện|nón,mũ|nón lưỡi trai,mũ lưỡi trai,nón kết,mũ kết,nón phớt;nón bảo hiểm,mũ bảo hiểm,nón fullface,mũ fullface;nón len,mũ len;nón rộng vành,mũ rộng vành,nón cói,mũ cói,nón vành,mũ vành;nón lá;nón bơi,mũ bơi
Quần áo|áo|áo thun,áo phông;áo sơ mi,sơ mi;áo polo;áo khoác,áo gió,áo jacket,áo bomber,khoác bomber;áo hoodie,hoodie,áo nỉ;áo len;áo dài;áo ngực,áo lót,áo con;áo mưa;áo bé,áo em bé,áo cho bé,áo trẻ em;áo bơi;áo giữ nhiệt;áo chống nắng;áo ba lỗ,áo hai dây;áo bóng đá,áo đấu;áo phao,áo cứu sinh;áo vest
Quần áo|quần,quần dài|quần jean,quần bò;quần short,quần đùi,quần cộc;quần legging,legging;quần lót,đồ lót;quần bơi;quần tây,quần âu;quần kaki;quần jogger;quần yếm
Quần áo|váy,đầm|chân váy;váy cưới,đầm cưới;váy ngủ,đầm ngủ
Quần áo|đồ ngủ,đồ bộ,pijama|
Quần áo|đồ bơi,bikini|
Quần áo|vest,bộ vest,com lê|
Quần áo|tất,vớ|
Giày dép|giày|giày thể thao,giày sneaker,sneaker,giày chạy bộ;giày da,giày tây;giày cao gót,cao gót,guốc;giày búp bê;giày đá bóng,giày đá banh;giày leo núi;giày bảo hộ;giày bé,giày trẻ em
Giày dép|bốt,ủng|
Giày dép|dép,dép lê,dép tổ ong|sandal,dép quai hậu
Phụ kiện|kính,kiếng|kính mát,kính râm;kính gọng,kính cận,gọng kính;kính lúp;kính hiển vi;kính thiên văn;kính thực tế ảo,kính vr;kính cường lực
Phụ kiện|đồng hồ,đồng hồ đeo tay|đồng hồ thông minh,smartwatch
Phụ kiện|thắt lưng,dây nịt|
Phụ kiện|ví,bóp|
Phụ kiện|túi,túi xách,giỏ xách|túi ngủ;túi trống,túi du lịch;túi giữ nhiệt;túi rác;túi chống sốc
Phụ kiện|ba lô,balo,cặp sách,cặp|
Phụ kiện|vali|
Phụ kiện|khăn choàng,khăn quàng|
Đồ nhà|khăn tắm,khăn mặt|
Phụ kiện|cà vạt|
Phụ kiện|găng tay,bao tay|
Trang sức|dây chuyền,vòng cổ|vòng cổ thú cưng,vòng cổ chó,vòng cổ mèo
Trang sức|nhẫn|
Trang sức|bông tai,khuyên tai,hoa tai|
Trang sức|vòng tay,lắc tay|
Phụ kiện|ô dù,ô gấp,ô che,cây dù,dù che|
Điện tử|điện thoại,smartphone,iphone,điện thoại di động|ốp lưng điện thoại,ốp lưng,ốp điện thoại,bao da điện thoại;giá đỡ điện thoại;miếng dán màn hình,dán màn hình
Điện tử|máy tính bảng,ipad,tablet|
Điện tử|laptop,máy tính xách tay,macbook|
Điện tử|máy tính,máy tính bàn|máy tính cầm tay,máy tính casio
Điện tử|màn hình,màn hình máy tính|
Điện tử|bàn phím|
Điện tử|chuột máy tính,chuột không dây,chuột gaming|
Điện tử|tai nghe|tai nghe chụp tai;tai nghe nhét tai,tai nghe không dây,airpods
Điện tử|loa,loa bluetooth|
Điện tử|máy ảnh,camera|
Điện tử|sạc dự phòng,pin dự phòng|
Điện tử|cáp sạc,dây sạc|
Điện tử|củ sạc,cục sạc,đầu sạc|
Điện tử|tivi,ti vi|
Điện tử|tay cầm chơi game|
Điện tử|máy chơi game|
Đồ điện nhà|quạt,quạt máy|
Đồ điện nhà|nồi cơm điện|
Đồ điện nhà|nồi chiên không dầu,nồi chiên|
Đồ điện nhà|ấm siêu tốc,ấm đun|
Đồ điện nhà|máy xay|
Đồ điện nhà|máy pha cà phê|
Đồ điện nhà|lò vi sóng|
Đồ điện nhà|tủ lạnh|
Đồ điện nhà|máy giặt|
Đồ điện nhà|máy lạnh,điều hoà,điều hòa|
Đồ điện nhà|máy lọc nước|
Đồ điện nhà|bàn ủi,bàn là|
Đồ điện nhà|máy hút bụi|
Đồ điện nhà|máy sấy tóc|
Đồ điện nhà|máy massage|
Đồ nhà|đèn|đèn bàn;đèn đứng,đèn cây,đèn đọc sách;đèn trần,đèn chùm;đèn pin;đèn ngủ;đèn led;đèn xe,đèn pha
Đồ nhà|ghế|ghế bành;ghế massage;ghế gaming;ghế văn phòng,ghế xoay;ghế đẩu;ghế ăn dặm;ghế ô tô cho bé
Đồ nhà|sofa,ghế sofa|giường sofa,sofa giường
Đồ nhà|bàn làm việc,bàn học,bàn ăn,bàn trà|bàn chải đánh răng,bàn chải;bàn cờ
Đồ nhà|giường|
Đồ nhà|tủ,tủ quần áo,tủ gỗ|
Đồ nhà|kệ,kệ sách,giá sách|
Đồ nhà|gương|
Đồ nhà|thảm|thảm tập yoga,thảm yoga
Đồ nhà|gối|gối ôm;gối cổ
Đồ nhà|chăn,mền|
Đồ nhà|rèm,rèm cửa|
Đồ nhà|nến,nến thơm,đèn cầy|
Đồ nhà|bình hoa,lọ hoa|
Đồ nhà|tranh treo tường|
Cây hoa|chậu cây,cây cảnh,sen đá,cây kiểng,cây để bàn,cây trong nhà|xương rồng
Cây hoa|hoa tươi,bó hoa|
Đồ bếp|cốc,cốc sứ,ly sứ|
Đồ bếp|ly thuỷ tinh,ly thủy tinh|
Đồ bếp|bình nước,bình giữ nhiệt|bình sữa;bình gas;bình xịt
Đồ bếp|tô,bát,chén,tô bát|
Đồ bếp|đĩa|
Đồ bếp|nồi|
Đồ bếp|chảo|
Đồ bếp|dao|
Đồ bếp|thớt|
Đồ bếp|hộp đựng,hộp cơm|
Đồ uống|cà phê,cafe,cà phê sữa đá|latte,cà phê latte;bạc xỉu;cappuccino,capuchino;americano;espresso
Đồ uống|trà|trà sữa;trà chanh,trà đen chanh;trà đào;trà vải;trà gừng;trà ô long
Đồ uống|matcha|
Đồ uống|cacao,ca cao,sôcôla nóng|
Đồ uống|sinh tố|
Đồ uống|nước ép,nước cam|nước ép táo;nước ép dứa,nước ép thơm;nước ép cà rốt;nước ép dưa hấu
Đồ uống|nước ngọt|coca;pepsi
Đồ uống|nước suối,nước lọc|
Đồ uống|nước dừa|
Đồ uống|nước mía|
Đồ uống|bia|
Đồ uống|rượu,rượu vang|
Đồ ăn|bánh mì|
Đồ ăn|phở|
Đồ ăn|*bún,mì
Đồ ăn|cơm|
Đồ ăn|gỏi cuốn|
Đồ ăn|pizza|
Đồ ăn|burger,hamburger|
Đồ ăn|gà rán|
Đồ ăn|khoai tây chiên|
Đồ ăn|sushi|
Đồ ăn|lẩu|
Đồ ăn|salad|
Đồ ăn|trứng|
Đồ ăn|bánh kem,bánh sinh nhật|
Đồ ăn|bánh ngọt|
Đồ ăn|bánh quy|
Đồ ăn|kem ly,cây kem,kem|kem dưỡng da,kem dưỡng;kem chống nắng;kem đánh răng;kem nền
Đồ ăn|sôcôla,socola|
Đồ ăn|kẹo|
Đồ ăn|trái cây,hoa quả|
Đồ ăn|rau củ|
Đồ ăn|thịt|
Đồ ăn|cá hải sản,hải sản|
Đồ ăn|gạo|
Đồ ăn|mật ong|
Đồ ăn|hạt khô,hạt điều|
Mỹ phẩm|son môi,son|son dưỡng
Mỹ phẩm|nước hoa|
Mỹ phẩm|sơn móng tay|
Mỹ phẩm|phấn trang điểm,phấn má|
Mỹ phẩm|dầu gội|
Mỹ phẩm|sữa rửa mặt|
Mỹ phẩm|xà phòng,xà bông|
Đồ chơi|gấu bông,thú bông|
Đồ chơi|búp bê|
Đồ chơi|xe đồ chơi,xe mô hình,ô tô đồ chơi|
Đồ chơi|tàu đồ chơi,tàu hoả gỗ,tàu hỏa gỗ|
Đồ chơi|đồ chơi xếp hình,lego,xếp hình|
Đồ mẹ bé|xe đẩy em bé,xe đẩy|
Đồ mẹ bé|tã,bỉm,quần tã,tã quần,tã dán|
Đồ mẹ bé|sữa bột|
Sách, văn phòng|sách|sách nói
Sách, văn phòng|vở sổ tay,sổ tay,vở|
Sách, văn phòng|bút|bút bi;bút chì
Đồ xe|xe đạp|
Đồ xe|xe máy|
Đồ xe|ô tô|
Đồ xe|lốp xe,vỏ xe|
Thể thao|bóng đá,quả bóng|
Thể thao|vợt cầu lông|
Thể thao|tạ tay|
Thể thao|lều,lều trại|
Nhạc cụ|đàn guitar,guitar|
Nhạc cụ|đàn piano,piano|
Thú cưng|thức ăn cho thú cưng|thức ăn cho mèo,hạt cho mèo;thức ăn cho chó,hạt cho chó
Dụng cụ|đồ nghề|búa,búa đồ nghề;tua vít,tuốc nơ vít,tô vít;cờ lê,mỏ lết;kìm,kềm
Dụng cụ|máy khoan,bán khoan,mua khoan,cái khoan,cây khoan,tìm khoan|
Điện tử|máy in|
Điện tử|mực in|
Điện tử|bộ phát wifi,router|
Điện tử|*ổ cứng=ssd,usb,thẻ nhớ|
Điện tử|camera an ninh,camera wifi|
Điện tử|micro thu âm|
Điện tử|máy chiếu|
Đồ điện nhà|máy lọc không khí|
Đồ điện nhà|bếp từ,bếp điện,bếp hồng ngoại|
Đồ điện nhà|máy rửa chén,máy rửa bát|
Đồ điện nhà|máy ép trái cây,máy ép chậm|
Đồ điện nhà|máy nước nóng,bình nóng lạnh|
Đồ nhà|nệm,đệm|
Đồ nhà|ga giường,ga trải giường,drap|
Đồ nhà|giấy dán tường|
Đồ nhà|móc quần áo,móc treo đồ|
Đồ nhà|*nước giặt=bột giặt,nước rửa chén,nước lau sàn|
Đồ nhà|khăn giấy,giấy vệ sinh|
Đồ nhà|tinh dầu,máy khuếch tán|
Mỹ phẩm|serum,tinh chất dưỡng|
Mỹ phẩm|toner,nước hoa hồng|
Mỹ phẩm|nước tẩy trang,tẩy trang|
Mỹ phẩm|mặt nạ,mặt nạ giấy|
Mỹ phẩm|dầu xả,dầu dưỡng tóc|
Mỹ phẩm|sữa tắm|
Mỹ phẩm|kem trộn|
Mỹ phẩm|lăn khử mùi|
Mỹ phẩm|*mascara,kẻ mắt,chì kẻ mày|
Mỹ phẩm|*phấn phủ,phấn nước=cushion|
Mỹ phẩm|dao cạo râu,máy cạo râu|
Sức khoẻ|khẩu trang|
Sức khoẻ|nước rửa tay|
Sức khoẻ|vitamin,viên uống,thực phẩm chức năng|
Sức khoẻ|máy đo huyết áp|
Sức khoẻ|nhiệt kế|
Sức khoẻ|băng cá nhân,bông băng|
Sức khoẻ|đai lưng,nẹp cổ tay|
Sức khoẻ|băng vệ sinh|
Sức khoẻ|bao cao su|
Sức khoẻ|thuốc giảm đau,thuốc cảm|
Đồ mẹ bé|khăn ướt,khăn sữa|
Đồ mẹ bé|máy hút sữa|
Đồ mẹ bé|địu em bé|
Đồ mẹ bé|*cháo ăn dặm,bột ăn dặm,bánh ăn dặm|
Đồ mẹ bé|nôi em bé,cũi em bé|
Đồ chơi|*diều,con quay,yoyo|
Đồ chơi|đất nặn,slime|
Đồ chơi|board game|cờ vua;cờ tỷ phú
Đồ chơi|thẻ bài,thẻ bài pokemon|
Đồ ăn|nước mắm|
Đồ ăn|*khô bò=bò khô,khô gà,khô mực=mực khô,cá khô|
Đồ ăn|*chả lụa=giò lụa,nem chua,chả giò|
Đồ ăn|mắm|mắm tôm;mắm ruốc
Đồ ăn|bánh tráng,bánh tráng trộn|
Đồ ăn|bánh chưng,bánh tét|
Đồ ăn|bánh trung thu|
Đồ ăn|xôi|
Đồ ăn|chè|
Đồ ăn|sữa chua,yaourt|
Đồ ăn|bơ đậu phộng,mứt|
Đồ ăn|gia vị|muối ớt;tiêu;sa tế
Đồ ăn|nấm|
Đồ ăn|*hạt dinh dưỡng,granola,ngũ cốc|
Đồ ăn|yến sào,tổ yến|
Đồ ăn|*tôm,mực tươi,cua,ghẹ|
Đồ ăn|trà lá,trà khô|
Nguyên liệu pha chế|trân châu|
Nguyên liệu pha chế|siro,syrup|
Nguyên liệu pha chế|bột sữa,bột béo|
Nguyên liệu pha chế|*cà phê hạt=hạt cà phê=cà phê rang xay,cà phê bột|
Nguyên liệu pha chế|bột làm bánh,bột mì|
Cây hoa|lẵng hoa,hoa khai trương,kệ hoa|
Cây hoa|hoa khô,hoa giả,hoa lụa|
Cây hoa|cây ăn trái|
Cây hoa|hoa lan,lan hồ điệp|
Cây hoa|bonsai|
Nông nghiệp|hạt giống|
Nông nghiệp|phân bón,phân trùn quế|
Nông nghiệp|đất trồng,đất sạch|
Nông nghiệp|thuốc trừ sâu,thuốc bảo vệ thực vật|
Nông nghiệp|dụng cụ làm vườn,kéo tỉa cành|
Nông nghiệp|vòi tưới,hệ thống tưới|
Thể thao|dây nhảy,dây kháng lực|
Thể thao|*vợt tennis,vợt pickleball,vợt bóng bàn|
Thể thao|máy chạy bộ,xe đạp tập|
Thể thao|đồ câu cá|cần câu;mồi câu
Thể thao|ván trượt,giày patin|
Thể thao|găng tay boxing,bao cát|
Thể thao|cầu lông,ống cầu lông|
Đồ xe|nhớt,dầu nhớt|
Đồ xe|phụ tùng|má phanh,bố thắng;bugi
Đồ xe|ắc quy,bình ắc quy|
Đồ xe|camera hành trình|
Đồ xe|thảm ô tô,bọc ghế ô tô|
Đồ xe|xe điện|xe máy điện;xe đạp điện
Nhạc cụ|đàn ukulele,ukulele|
Nhạc cụ|sáo trúc,kèn harmonica|
Nhạc cụ|trống|
Nhạc cụ|*đàn tranh,đàn bầu,đàn violin|
Thú cưng|cát vệ sinh,cát mèo|
Thú cưng|*chuồng chó,chuồng mèo,lồng chim|
Thú cưng|dây dắt chó,rọ mõm|
Thú cưng|*pate mèo,pate chó,bánh thưởng cho chó|
Thú cưng|bể cá,hồ cá|
Dụng cụ|*máy cắt,máy mài,máy hàn|
Dụng cụ|thang nhôm|
Dụng cụ|áo phản quang,kính bảo hộ|
Dụng cụ|thước dây,thước kéo|
Vật liệu, điện nước|*sơn tường=sơn nước,sơn chống thấm|
Vật liệu, điện nước|gạch ốp,gạch lát|
Vật liệu, điện nước|xi măng|
Vật liệu, điện nước|*ổ cắm điện=ổ cắm,công tắc điện|
Vật liệu, điện nước|dây điện|
Vật liệu, điện nước|*ống nước,vòi nước,vòi sen|
Vật liệu, điện nước|khoá cửa,khóa cửa|khoá vân tay,khóa vân tay
Vật liệu, điện nước|tấm pin mặt trời,đèn năng lượng mặt trời|
Vật liệu, điện nước|*keo dán,keo silicon,băng keo|
Quà tặng, đặt làm|*quà khắc tên,cốc in hình,móc khoá=móc khóa|
Quà tặng, đặt làm|hộp quà,giỏ quà,set quà|
Quà tặng, đặt làm|thiệp,thiệp cưới|
Quà tặng, đặt làm|len móc,thú len,đồ len móc|
Quà tặng, đặt làm|tranh thêu,tranh đính đá|
In ấn, bao bì|danh thiếp,card visit|
In ấn, bao bì|tem nhãn,decal|
In ấn, bao bì|*hộp giấy,hộp carton=thùng carton|
In ấn, bao bì|túi giấy,túi zip|
In ấn, bao bì|*tờ rơi,poster,standee,bảng hiệu|
In ấn, bao bì|áo đồng phục|
In ấn, bao bì|ly nhựa,ly giấy|
Đồ thờ, đồ lễ|bàn thờ|
Đồ thờ, đồ lễ|*nhang,trầm hương=nhang trầm|
Đồ thờ, đồ lễ|*lư hương=bát hương,đỉnh đồng|
Đồ thờ, đồ lễ|tượng phật|
Đồ thờ, đồ lễ|*vòng phong thuỷ=vòng phong thủy,tượng phong thuỷ|
Đồ thờ, đồ lễ|mâm cúng,mâm ngũ quả|
Hàng số|khoá học,khóa học,khoá học online,khóa học online|
Hàng số|phần mềm,key bản quyền|
Hàng số|ebook,sách điện tử|
Hàng số|*mẫu thiết kế=template,preset|
Hàng số|thẻ game,thẻ nạp,thẻ cào|
Hàng số|tên miền,hosting|
Vé, du lịch|tour,tour du lịch|
Vé, du lịch|*khách sạn,homestay,villa|
Vé, du lịch|*vé máy bay,vé xe,vé tàu|
Vé, du lịch|*vé xem phim,vé ca nhạc,vé sự kiện|
Vé, du lịch|voucher buffet,voucher spa|
Dịch vụ|dọn nhà,giúp việc theo giờ|
Dịch vụ|sửa máy lạnh,vệ sinh máy lạnh|
Dịch vụ|sửa điện nước,sửa ống nước|
Dịch vụ|*cắt tóc,uốn tóc,nhuộm tóc|
Dịch vụ|làm móng,làm nail|
Dịch vụ|massage,gội đầu dưỡng sinh|
Dịch vụ|chụp ảnh cưới,chụp ảnh|
Dịch vụ|trang điểm cô dâu|
Dịch vụ|gia sư|
Dịch vụ|thuê đồ|thuê áo dài;thuê váy cưới
Dịch vụ|chuyển nhà|
Đồ cũ, sưu tầm|tiền xưa,tem sưu tầm|
Đồ cũ, sưu tầm|đĩa than,băng cassette|
Đồ cũ, sưu tầm|mô hình figure,figure,gundam|
Nhà đất|nhà đất,bất động sản,nhà bán,bán nhà,nhà phố,nhà cấp 4|
Nhà đất|đất nền,lô đất,đất thổ cư,đất vườn,bán đất|
Nhà đất|căn hộ,chung cư,căn hộ chung cư,nhà ở xã hội|
Nhà đất|phòng trọ,nhà trọ,nhà thuê,cho thuê nhà,cho thuê phòng|
Nhà đất|mặt bằng,cho thuê mặt bằng,kho xưởng,văn phòng cho thuê|
Sức khoẻ|kính áp tròng,lens mắt,áp tròng|
Sức khoẻ|*xe lăn,gậy chống=nạng|
Sức khoẻ|*băng gạc=gạc y tế,nước muối sinh lý,cồn y tế|
Sức khoẻ|*máy xông mũi,máy trợ thính,máy đo đường huyết|
Sức khoẻ|*dầu gió,cao dán=miếng dán giảm đau|
Sức khoẻ|cân sức khoẻ,cân sức khỏe|
Sức khoẻ|*đông trùng hạ thảo,nhân sâm=hồng sâm|
Sức khoẻ|tã người lớn,bỉm người lớn|
Thú cưng|cá cảnh|cá koi;cá betta;cá vàng;cá rồng;cá la hán
Thú cưng|*máy lọc hồ cá=máy lọc nước hồ cá,máy sủi oxy,thức ăn cho cá|
Thú cưng|*chó con=chó cảnh,mèo con=mèo cảnh,chim cảnh,hamster|
Thú cưng|*đồ chơi cho mèo,đồ chơi cho chó,trụ cào móng,nhà cho mèo,nhà cho chó|
Hàng số|*mã nguồn=source code=mã nguồn web,plugin,theme web|
Hàng số|giao diện web,giao diện website,mẫu web|
Hàng số|*key windows=windows bản quyền,office bản quyền|
Hàng số|*tài khoản netflix,tài khoản canva,tài khoản spotify,tài khoản premium|
Hàng số|*nhạc nền,font chữ,ảnh stock,video stock|
Hàng số|thẻ quà tặng,gift card|
Hàng số|*vật phẩm game,nick game=acc game|
Dịch vụ|*thiết kế logo,thiết kế web=làm website,thiết kế đồ hoạ=thiết kế đồ họa,viết app|
Dịch vụ|*dịch thuật=phiên dịch,công chứng|
Dịch vụ|*nối mi,phun xăm,chăm sóc da,triệt lông|
Dịch vụ|xông hơi|
Dịch vụ|dịch vụ spa|
Dịch vụ|*viết bài=viết content,chạy quảng cáo,quay phim=dựng video|
Dịch vụ|*sửa xe,rửa xe,cứu hộ xe|
Dịch vụ|*sửa điện thoại,sửa laptop,sửa máy tính,sửa tivi|
Dịch vụ|*giặt ủi,giặt sofa,giặt thảm|
Dịch vụ|*nấu tiệc tại nhà,đặt tiệc cưới,trang trí tiệc=trang trí sinh nhật,mc đám cưới|
Dịch vụ|*thuê xe,thuê xe máy,thuê ô tô,xe ôm,taxi|
Dịch vụ|*thuê máy ảnh,thuê âm thanh,thuê bàn ghế|
Dịch vụ|*kế toán thuế,thành lập công ty,tư vấn luật|
Dịch vụ|*tắm cho chó,cắt lông chó,cắt lông mèo,khách sạn thú cưng|
Dịch vụ|xem bói,xem tử vi|
Vé, du lịch|combo du lịch,du lịch trọn gói|combo phú quốc;combo đà lạt
Vé, du lịch|*vé công viên=vé khu vui chơi,vé tham quan,vé cáp treo|
Vé, du lịch|*vé bóng đá,vé hoà nhạc=vé hòa nhạc,vé kịch|
Vé, du lịch|*phiếu ăn uống=voucher ăn uống,voucher khách sạn|
Vé, du lịch|vé số|
Vé, du lịch|sim du lịch,esim|
Nông nghiệp|bình tưới,bình tưới cây|
Nông nghiệp|cây giống,giống cây,cây con giống|giống sầu riêng;giống mít;giống bưởi
Nông nghiệp|con giống|gà giống;vịt giống;heo giống;cá giống
Nông nghiệp|*máy phun thuốc=bình phun thuốc,máy cắt cỏ,máy cày,máy xới|
Nông nghiệp|thức ăn chăn nuôi|cám heo;cám gà
Nông nghiệp|*giá thể,xơ dừa,viên đất nung,chậu nhựa trồng cây|
Nông nghiệp|*lưới che nắng,màng phủ,nhà kính,thuỷ canh=thủy canh|
Nông nghiệp|chế phẩm sinh học,thuốc kích rễ|
Dụng cụ|*kim chỉ=kim khâu,chỉ may,máy may=máy khâu|
Dụng cụ|*vải may,vải thun,vải lụa,vải cotton,vải kate,vải voan|
Dụng cụ|*len đan=len sợi=cuộn len,kim móc|
Dụng cụ|*ốc vít=đinh vít,bu lông=bulong=bu loong=ốc inox=ốc lục giác,đai ốc=ê cu=con tán=tán ốc,long đền=vòng đệm=lông đền|
Dụng cụ|*cưa,máy cưa,máy chà nhám,súng bắn keo|
Dụng cụ|*máy nén khí,máy bơm nước,máy phát điện|
Dụng cụ|*xe rùa,xe kéo hàng,pallet|
Dụng cụ|cân điện tử,cân tiểu ly|
Vật liệu, điện nước|*bóng đèn=bóng đèn led,đèn tuýp,đèn âm trần|
Vật liệu, điện nước|*bồn cầu,lavabo=bồn rửa=chậu rửa,bồn tắm|
Vật liệu, điện nước|*tôn lợp,sắt hộp,thép,inox tấm|
Vật liệu, điện nước|*cửa nhôm,cửa kính,cửa cuốn,cửa gỗ|
Vật liệu, điện nước|*sàn gỗ,sàn nhựa,tấm ốp,trần thạch cao|
Vật liệu, điện nước|*cát xây dựng,đá xây dựng,gạch xây|
Vật liệu, điện nước|*aptomat=cầu dao,cầu chì,bảng điện|
Điện tử|drone,flycam,drone mini|
Điện tử|sim điện thoại,sim số,sim 4g,sim 5g|
Điện tử|*gậy chụp ảnh=gậy selfie,đèn livestream,tripod=chân máy ảnh|
Điện tử|đồng hồ trẻ em gps,định vị gps|
Điện tử|*máy tính tiền,máy quét mã vạch,máy in hoá đơn=máy in hóa đơn|
Điện tử|máy đọc sách,kindle|
Điện tử|*card màn hình,cpu,mainboard,ram máy tính,tản nhiệt|
Điện tử|*amply,dàn karaoke,micro karaoke|
Điện tử|đầu thu,android box,tivi box|
Điện tử|*pin tiểu=pin aa,pin cúc áo|
Đồ điện nhà|robot hút bụi,robot lau nhà|
Đồ điện nhà|*nồi áp suất điện,nồi lẩu điện,bếp nướng điện|
Đồ điện nhà|*lò nướng,máy làm bánh mì,máy nướng bánh mì|
Đồ điện nhà|máy làm sữa hạt,máy đánh trứng|
Đồ điện nhà|*máy sưởi=đèn sưởi,máy hút ẩm,máy phun sương|
Đồ điện nhà|máy sấy quần áo,tủ sấy quần áo|
Đồ điện nhà|*máy hút mùi,quạt trần,quạt hút|
Đồ điện nhà|đèn bắt muỗi,vợt muỗi|
Đồ nhà|*tranh canvas,tranh sơn dầu,tranh phong cảnh,tranh dán tường|
Đồ nhà|*móc treo quần áo,giàn phơi,dây phơi|
Đồ nhà|*cây lau nhà=chổi lau nhà,chổi,đồ hốt rác|
Đồ nhà|thùng rác|
Đồ nhà|*túi hút chân không,hộp đựng đồ=thùng đựng đồ=giỏ đựng đồ|
Đồ nhà|két sắt|
Đồ nhà|bật lửa,hộp quẹt|
Đồ nhà|đồ gốm,gốm bát tràng,bình gốm|
Đồ nhà|*màn chống muỗi=mùng ngủ,nhang muỗi,thuốc xịt muỗi|
Đồ nhà|võng,xích đu|
Đồ nhà|bàn ghế gỗ,bộ bàn ghế|
Đồ nhà|khăn trải bàn,lót ly|
Đồ nhà|đồng hồ treo tường,đồng hồ báo thức|
Đồ nhà|*cây thông noel,đồ trang trí noel,đồ trang trí tết|
Đồ bếp|nồi áp suất|
Đồ bếp|*đũa,muỗng=thìa,nĩa|
Đồ bếp|khay|
Đồ bếp|mâm|
Đồ bếp|rổ rá,rổ,rá|
Đồ bếp|ấm trà,bộ ấm trà,bộ ấm chén|
Đồ bếp|*bếp gas=bếp ga,bếp nướng=bếp than|
Đồ bếp|*khuôn bánh,cân nhà bếp,cây lăn bột|
Đồ bếp|*màng bọc thực phẩm,giấy bạc,giấy nến|
Đồ bếp|phin cà phê,bình lắc|
Đồ bếp|*kéo bếp,nạo rau củ=dụng cụ bào|
Đồ ăn|*mì gói=mỳ gói=mì tôm=mì ăn liền,phở gói,bún khô,miến|
Đồ ăn|*nước tương,dầu ăn,đường cát,muối,hạt nêm,tương ớt|
Đồ ăn|*snack=bim bim,rong biển|
Đồ ăn|*cá hồi,cá thu,cá basa,bạch tuộc,hàu|
Đồ ăn|*thịt bò,thịt heo,thịt gà,xúc xích,lạp xưởng,giò chả|
Đồ ăn|*sầu riêng,xoài,cam sành,bưởi,dưa hấu,nho mỹ,táo mỹ,vải thiều,nhãn lồng|
Đồ ăn|*rau sạch=rau hữu cơ,cà rốt,khoai lang|
Đồ ăn|*đậu phộng,hạt hướng dương,hạt dưa,hạnh nhân,óc chó|
Đồ ăn|*bánh pía,bánh đậu xanh,bánh bông lan,bánh su kem,bánh mì que,bánh bao|
Đồ ăn|*bánh xèo,bánh cuốn,bánh canh,hủ tiếu,bò kho,cháo|
Đồ ăn|*dưa muối,kim chi,cà pháo,măng khô,nấm hương|
Đồ ăn|trái cây sấy|mít sấy;chuối sấy;ô mai
Đồ ăn|*chè dưỡng nhan,tàu hũ,rau câu=thạch|
Đồ uống|sữa tươi|
Đồ uống|sữa hạt,sữa đậu nành|
Đồ uống|*nước tăng lực,nước khoáng,nước yến|
Đồ uống|trà thảo mộc|trà hoa cúc;trà atiso;trà túi lọc
Đồ uống|*cà phê hoà tan=cà phê hòa tan,cà phê phin giấy|
Đồ uống|*cocktail,soda,mojito|
Nguyên liệu pha chế|*bột matcha,bột cacao,bột trà sữa,bột kem|
Nguyên liệu pha chế|*sữa đặc,kem béo,whipping cream,topping|
Nguyên liệu pha chế|*men nở,phẩm màu,vani,bơ lạt,phô mai|
Mỹ phẩm|*móng giả,mi giả,keo dán mi|
Mỹ phẩm|*tinh dầu bưởi,thuốc nhuộm tóc,keo vuốt tóc=sáp vuốt tóc,keo xịt tóc|
Mỹ phẩm|*cọ trang điểm,bông tẩy trang,mút trang điểm,gương trang điểm|
Mỹ phẩm|*tẩy tế bào chết,kem tẩy lông,kem trị mụn|
Mỹ phẩm|*nước súc miệng,bàn chải điện,chỉ nha khoa|
Mỹ phẩm|*máy uốn tóc,máy duỗi tóc,lược,tông đơ|
Mỹ phẩm|máy rửa mặt,máy triệt lông|
Mỹ phẩm|*phấn mắt,kem lót,che khuyết điểm,tóc giả|
Đồ mẹ bé|*bình sữa cho bé,núm ti,ty giả,máy tiệt trùng bình sữa|
Đồ mẹ bé|*đồ sơ sinh=bộ sơ sinh,yếm ăn|
Đồ mẹ bé|*đầm bầu,áo bầu,gối bầu,đai bụng bầu|
Đồ mẹ bé|xe tập đi|
Đồ mẹ bé|*cặp học sinh tiểu học,bô cho bé,chậu tắm bé|
Đồ chơi|tranh tô màu,tranh tô màu theo số,tranh số hoá,tranh số hóa|
Đồ chơi|*rubik,xe điều khiển,máy bay điều khiển,robot đồ chơi|
Đồ chơi|*mô hình gundam,mô hình lắp ráp,mô hình xe|
Đồ chơi|*xe chòi chân,cầu trượt cho bé,nhà banh,bể bơi phao|
Đồ chơi|*súng bắn nước,bong bóng xà phòng,bóng bay|
Đồ chơi|blind box,hộp mù|
Sách, văn phòng|*truyện tranh=truyện=manga,tiểu thuyết,sách giáo khoa|
Sách, văn phòng|*giấy a4=giấy in,bìa hồ sơ,kẹp giấy,ghim bấm|
Sách, văn phòng|*bảng trắng,thước kẻ,cục tẩy,hộp bút|
Sách, văn phòng|*màu vẽ=màu nước,cọ vẽ,giấy vẽ,sáp màu|
Sách, văn phòng|lịch để bàn,lịch treo tường|
Thể thao|*kính bơi,phao bơi,chân vịt bơi|
Thể thao|*con lăn tập bụng,xà đơn,ghế tập tạ|
Thể thao|*bóng rổ,bóng chuyền,bóng bàn,bóng tennis|
Thể thao|*bàn ghế cắm trại,bếp cắm trại,đèn cắm trại|
Thể thao|*gậy golf,bi a=cơ bi a|
Thể thao|*ống đồng,găng tay gym,đai lưng tập gym|
Thể thao|*sup chèo,thuyền kayak,ván lướt sóng|
Đồ xe|*xe cân bằng=xe điện cân bằng,xe scooter|
Đồ xe|*nước rửa xe=dung dịch rửa xe,bơm xe=bơm lốp|
Đồ xe|*khoá xe=khóa xe,baga,giá đỡ điện thoại xe máy,gương chiếu hậu|
Đồ xe|*nước hoa ô tô,màn hình ô tô,cảm biến lùi|
Đồ xe|*đèn trợ sáng,pô xe,tem xe,yên xe|
Nhạc cụ|*trống cajon=cajon,trống jazz,đàn organ=keyboard đàn|
Nhạc cụ|*dây đàn,capo,phím gảy,bao đàn|
Nhạc cụ|*kalimba,đàn nguyệt,đàn nhị,saxophone,kèn|
Trang sức|*lắc chân,mặt dây chuyền,trâm cài,kẹp tóc,băng đô=cài tóc|
Trang sức|*đá quý,ngọc trai,kim cương,vàng miếng|
Phụ kiện|*dây đồng hồ,túi đeo chéo,túi tote,túi đựng laptop|
Quà tặng, đặt làm|*giấy gói quà,ruy băng=nơ gói quà|
Quà tặng, đặt làm|*album ảnh,khung ảnh,in ảnh,sổ lưu bút|
Quà tặng, đặt làm|*cúp kỷ niệm=kỷ niệm chương,huy chương|
Quà tặng, đặt làm|*nến handmade,đồ handmade,đồ da handmade|
In ấn, bao bì|*xốp nổ=xốp hơi,túi gói hàng=túi bóng|
In ấn, bao bì|*hộp nhựa,hộp xốp,bao bì|
In ấn, bao bì|*phong bì,bao lì xì,con dấu|
Đồ thờ, đồ lễ|vàng mã,giấy tiền vàng mã,tiền vàng mã|
Đồ thờ, đồ lễ|mâm quả cưới,tráp cưới,tráp ăn hỏi,đồ cưới hỏi|
Đồ thờ, đồ lễ|đèn thờ,đèn bàn thờ,nến cúng|
Đồ thờ, đồ lễ|xôi chè cúng,heo quay cúng,hoa cúng|
Đồ thờ, đồ lễ|tượng chúa,tràng hạt,chuỗi hạt|
Đồ thờ, đồ lễ|di ảnh,khung thờ|
Cây hoa|tiểu cảnh|
Cây hoa|hoa hồng,hoa cúc,hoa ly,hoa tulip,hoa hướng dương,cành đào,cây mai|
Đồ cũ, sưu tầm|tiền cổ,đồng xu cổ,đồ cổ,tem cũ|
Đồ cũ, sưu tầm|đồng hồ cổ,máy ảnh film,máy nghe nhạc cổ|
Quần áo|đồ thể thao,bộ thể thao,đồ tập gym|
Quần áo|đồng phục học sinh,áo blouse,đồ bảo hộ|
Quần áo|áo mưa bộ,bộ áo mưa|
Quần áo|đồ đôi|
Đồ ăn|hành phi,tỏi phi|
Đồ ăn|cá lóc,cá đồng,cá diêu hồng,cá tươi|
Đồ uống|sữa chua uống|
Đồ uống|nước sâm,trà bí đao,nước mát|
Nguyên liệu pha chế|ống hút giấy,ống hút tre,ống hút nhựa|
Phụ kiện|khăn bandana,khăn lụa|
Đồ bếp|lọ gia vị,hũ thuỷ tinh,hũ thủy tinh|
Mỹ phẩm|nước cân bằng,phấn nền|
Sức khoẻ|sắt cho bà bầu,canxi cho bà bầu|
Sức khoẻ|gối massage,ghế bập bênh trị liệu|
Đồ chơi|thú nhún|
Sách, văn phòng|từ điển|
Thú cưng|khay vệ sinh mèo,nhà vệ sinh mèo|
Dụng cụ|thang rút,thang gấp|
Vật liệu, điện nước|bồn nước,bể phốt,máy bơm tăng áp|
In ấn, bao bì|túi niêm phong|
Dịch vụ|trang điểm dự tiệc,trang điểm tại nhà|
Đồ xe|nhông sên dĩa,nhông sên đĩa,nhông sên|
Vật tư công nghiệp|*vòng bi=bạc đạn=ổ lăn=ổ bi=ổ đỡ trục,gối đỡ=gối đỡ vòng bi=gối đỡ bạc đạn,khớp nối trục=khớp nối mềm=khớp nối,hộp giảm tốc=hộp số giảm tốc=hộp số công nghiệp,động cơ điện=mô tơ=motor=động cơ 3 pha=động cơ=mô tơ điện,dây curoa=dây cu roa=dây đai răng=dây đai thang=dây đai=curoa,pu ly=puly=buly=bu ly,bánh răng=nhông răng,thanh răng,trục vít me=vít me,ray trượt công nghiệp=ray trượt vuông=thanh trượt tròn=con trượt,xích công nghiệp=sên công nghiệp=xích tải=xích con lăn=sên tải,nhông xích=nhông công nghiệp=đĩa xích=nhông,lò xo công nghiệp=lò xo nén=lò xo kéo=lò xo,băng tải=băng chuyền=dây băng tải=băng tải con lăn,con lăn băng tải=con lăn inox=rulo=ru lô|
Vật tư công nghiệp|*van bi=van bi inox=van tay gạt=van khoá nước=van nước inox,van cổng=van cửa,van cầu hơi=van yên ngựa,van bướm,van một chiều=van 1 chiều=van chống chảy ngược,van an toàn=van xả áp,van điện từ=solenoid=van solenoid=van đảo chiều=van khí nén,van giảm áp=van điều áp,van tiết lưu=van chỉnh tốc,van điều khiển=van điều khiển điện=van điều khiển khí nén,khoá khí=khóa khí=van khoá hơi=van khoá khí,y lọc=lọc y,mặt bích=bích thép,co hàn=cút hàn=tê hàn,kép ren=măng sông=rắc co,ống thép=ống thép đúc=ống kẽm,ống inox=ống inox công nghiệp,ống mềm công nghiệp=ống bù giãn nở=khớp nối cao su,đồng hồ lưu lượng=lưu lượng kế|
Vật tư công nghiệp|*xi lanh khí nén=xi lanh=xy lanh=xylanh=ben hơi=ben khí=ty hơi,ống hơi=dây hơi=ống khí nén=ống pu=dây khí nén,đầu nối nhanh=cút nối hơi=cút nối nhanh=đầu nối khí=đầu nối hơi=cút nối khí=khớp nối nhanh,bộ lọc khí nén=bộ lọc khí=lọc khí nén=bộ lọc hơi=lọc tách nước=bộ lọc đôi,bình chứa khí nén=bình tích áp khí=bình hơi,máy sấy khí=máy sấy khí nén,súng xịt khí=súng xì khô=súng xịt hơi,giác hút chân không=núm hút chân không=giác hút,bơm chân không=máy bơm chân không,giảm thanh khí nén=giảm âm khí nén|
Vật tư công nghiệp|*xi lanh thuỷ lực=ben thuỷ lực=xy lanh thuỷ lực,bơm thuỷ lực=bơm nhông thuỷ lực,bộ nguồn thuỷ lực=trạm nguồn thuỷ lực,ống thuỷ lực=ống tuy ô=tuy ô thuỷ lực=ống tuyo,lọc dầu thuỷ lực=lọc thuỷ lực,dầu thuỷ lực=nhớt thuỷ lực=nhớt 10=dầu thủy lực=nhớt thủy lực,bơm công nghiệp=bơm ly tâm=bơm trục đứng,bơm chìm=bơm chìm nước thải=bơm hố móng,bơm định lượng=bơm hoá chất=bơm màng,quạt công nghiệp=quạt hút công nghiệp=quạt thông gió công nghiệp=quạt ly tâm|
Vật tư công nghiệp|*biến tần=inverter=inverter công nghiệp=bộ biến tần,contactor=khởi động từ=công tắc tơ=contactơ,rơ le nhiệt=relay nhiệt=rờ le nhiệt,rơ le trung gian=relay trung gian=rờ le trung gian=rơ le kiếng=relay kiếng,rơ le thời gian=timer=relay thời gian=bộ định thời,nút nhấn=nút ấn=nút dừng khẩn cấp=nút nhấn khẩn cấp,công tắc hành trình=công tắc giới hạn,công tắc xoay=công tắc chuyển mạch,đèn báo=đèn báo pha=đèn báo tủ điện=đèn tháp,tủ điện=tủ điện công nghiệp=vỏ tủ điện,aptomat 3 pha=mccb=cầu dao tự động 3 pha=aptomat khối,máng cáp=thang cáp=máng điện,cáp điện công nghiệp=cáp động lực=cáp điều khiển=cáp tín hiệu,đầu cos=đầu cốt=cos đồng=đầu cosse,cầu đấu=cầu đấu điện=domino=terminal,tụ bù=tụ bù công suất,biến dòng=biến dòng đo lường=ct dòng,bộ nguồn tổ ong=nguồn tổ ong=bộ nguồn 24v=nguồn xung,phích cắm công nghiệp=ổ cắm công nghiệp,ống ruột gà lõi thép=ống luồn dây lõi thép,chống sét lan truyền|
Vật tư công nghiệp|*plc=bộ lập trình plc=bộ điều khiển plc=bộ lập trình,màn hình hmi=hmi=màn hình cảm ứng công nghiệp,servo=động cơ servo=motor servo=ac servo,động cơ bước=step motor=mô tơ bước,cảm biến tiệm cận=sensor tiệm cận=cảm biến từ,cảm biến quang=sensor quang=mắt thần=cảm biến sợi quang,cảm biến nhiệt độ=can nhiệt=đầu dò nhiệt=pt100=cặp nhiệt điện,cảm biến áp suất=sensor áp suất,cảm biến mức=phao báo mức=cảm biến siêu âm,bộ mã hoá vòng quay=encoder,bộ điều khiển nhiệt độ=đồng hồ nhiệt độ=đồng hồ nhiệt,loadcell=cảm biến lực=cảm biến trọng lượng,bộ đếm=bộ đếm sản phẩm=counter,đồng hồ đo áp suất=đồng hồ áp suất=đồng hồ hơi=đồng hồ áp=áp kế,máy hiện sóng=oscilloscope,camera nhiệt=súng đo nhiệt độ|
Vật tư công nghiệp|*phốt=phớt=phớt dầu=phốt dầu=phốt chắn dầu=phớt chặn dầu=seal dầu,phốt bơm=phớt máy bơm=phốt cơ khí,gioăng=ron cao su=gioăng cao su=oring=o ring=ron=zoăng=đệm cao su,tấm gioăng=tấm amiang=tấm teflon=tấm cao su,tết chèn=dây tết chèn=amiang chèn,keo khoá ren=keo loctite=keo khoá ốc,keo tản nhiệt=keo giải nhiệt,mỡ bò=mỡ bôi trơn=mỡ chịu nhiệt=mỡ công nghiệp,dầu bôi trơn công nghiệp=dầu bánh răng=dầu hộp số công nghiệp=dầu máy nén khí,bơm mỡ=súng bơm mỡ,chai xịt chống rỉ=rp7=dầu chống rỉ=wd40=xịt chống gỉ,dung môi công nghiệp=xylene=toluen=aceton,hoá chất công nghiệp=xút vảy=axit công nghiệp=hoá chất xử lý nước|
Vật tư công nghiệp|*que hàn=que hàn điện,dây hàn=dây hàn mig=cuộn dây hàn,mỏ cắt gas=mỏ hàn gió đá=đèn khò,máy cắt plasma=máy cắt cnc plasma,bình khí công nghiệp=bình oxy công nghiệp=bình argon=khí argon,đá cắt=đá cắt sắt=đá cắt inox,đá mài=đá mài sắt,nhám xếp=đá nhám xếp=nhám cuộn=bánh nhám,mũi khoan=mũi khoan sắt=mũi khoan hss=mũi khoan bê tông,mũi taro=taro ren=mũi tarô=bàn ren,dao phay=dao phay ngón=dao phay hợp kim=mũi phay,dao tiện=cán dao tiện=mảnh dao tiện=chip tiện,lưỡi cưa=lưỡi cưa sắt=lưỡi cưa vòng=lưỡi cưa hợp kim,mâm cặp=mâm cặp máy tiện,ê tô=êtô=ê tô bàn khoan,máy tiện=máy tiện cnc,máy phay=máy phay cnc,máy khoan bàn=máy khoan từ,máy dập=máy đột dập=máy chấn tôn,thước cặp=thước kẹp=thước kẹp điện tử,panme=thước panme,đồng hồ so=đồng hồ so cơ khí|
Vật tư công nghiệp|*pa lăng=pa lăng xích=pa lăng điện=ba lăng=palang=tời xích điện,tời điện=tời kéo=máy tời,cáp thép=dây cáp thép=dây cáp lụa,cáp vải cẩu hàng=dây cẩu hàng=dây cáp vải=dây chằng hàng,ma ní=maní=móc cẩu=khoá cáp,tăng đơ=tăng đưa,con đội thuỷ lực=kích thuỷ lực=đội thuỷ lực,xe nâng tay=xe nâng pallet=xe nâng điện,bánh xe đẩy=bánh xe công nghiệp=bánh xe pu,bàn nâng=bàn nâng thuỷ lực|
Vật tư công nghiệp|*thép tấm=sắt tấm=tôn tấm,thép hình=thép v=thép i=thép u=thép h=sắt v,thép tròn=láp tròn=thép láp=sắt tròn đặc,nhôm tấm=nhôm định hình=thanh nhôm định hình,đồng tấm=đồng thanh cái=thanh cái đồng,nhựa kỹ thuật=nhựa pom=nhựa teflon=nhựa pa=nhựa mc=cây nhựa pom,tấm mica công nghiệp=tấm phíp=phíp cách điện,lưới inox=lưới thép hàn công nghiệp=lưới lọc inox,bông thuỷ tinh cách nhiệt=bông gốm=vải chống cháy,túi lọc bụi=vải lọc=lõi lọc công nghiệp=lõi lọc nước công nghiệp|
Vật tư công nghiệp|*găng tay chống cắt=găng tay cơ khí=găng tay cách điện=găng tay phủ pu=găng tay hàn,mặt nạ phòng độc=mặt nạ lọc độc=phin lọc độc,dây an toàn=dây đai an toàn=dây cứu sinh công trình,nút tai chống ồn=chụp tai chống ồn=bịt tai chống ồn,quần áo bảo hộ=đồ bảo hộ lao động=áo bảo hộ,nón bảo hộ=mũ bảo hộ=mũ bảo hộ lao động=nón công trình|`
const bo=s=>String(s).normalize('NFC').split('').map(c=>c.normalize('NFD')[0].toLowerCase().replace('đ','d')).join(''),sach=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
const LOAI={},TEN=[]
/* dòng có dấu *: mỗi món là một loại riêng, dấu = là tên khác của cùng món. Gộp kìm với tua vít thì khách hỏi kìm lại ra tua vít */
for(const d of BANG.split('\n').flatMap(d=>{const[n,c]=d.split('|');return c[0]==='*'?c.slice(1).split(',').map(t=>`${n}|${t.replace(/=/g,',')}|`):[d]})){const[nganh,cha,con]=d.split('|'),c=cha.split(','),k=c[0];LOAI[k]={ten:k,nganh,cha:''};for(const t of c)TEN.push({t,k});for(const z of con?con.split(';'):[]){const q=z.split(',');LOAI[q[0]]={ten:q[0],nganh:/thú cưng|chó|mèo/.test(q[0])?'Thú cưng':q[0]==='đồng hồ thông minh'?'Điện tử':q[0]==='đồng hồ treo tường'?'Đồ nhà':/^(ghế ăn dặm|ghế ô tô cho bé)$/.test(q[0])?'Đồ mẹ bé':/^(kính (lúp|hiển vi)|đèn pin)$/.test(q[0])?'Dụng cụ':/^(túi ngủ|nón bơi)$/.test(q[0])?'Thể thao':q[0]==='túi rác'?'Đồ nhà':/^kính (thiên văn|thực tế ảo|cường lực)$/.test(q[0])?'Điện tử':q[0]==='bình sữa'?'Đồ mẹ bé':/yoga/.test(q[0])?'Thể thao':/^kem (dưỡng|chống|đánh|nền)|^bàn chải/.test(q[0])?'Mỹ phẩm':/bảo hiểm|đèn xe/.test(q[0])?'Đồ xe':nganh,cha:/^(bàn chải|bàn cờ|kem|bình (sữa|tưới|gas|xịt)|ốp|giá đỡ|sim|miếng|vòng cổ thú|thảm tập|túi (rác|ngủ|giữ|chống))/.test(q[0])?'':k};for(const t of q)TEN.push({t,k:q[0]})}}
for(const x of TEN){x.b=bo(x.t);x.n=x.t.length}TEN.sort((a,b)=>b.n-a.n)
/* loại hàng đầu tiên nhắc tới trong câu. Câu gõ có dấu thì phải trùng dấu, câu không dấu thì chỉ nhận tên dài. */
function tim(cau){const s=' '+sach(cau)+' ',dau=/[^\x00-\x7f]/.test(s);let a=null;for(const x of TEN){const q=dau?x.t:x.b;if(!dau&&!x.t.includes(' ')&&x.t!==x.b)continue;const i=s.indexOf(' '+q+' ');if(i>=0&&!(x.t==='tất'&&s.startsWith(' tất cả',i))&&(!a||i<a.i||i===a.i&&x.n>a.n))a={i,n:q.length,k:x.k}}return a&&{...LOAI[a.k],i:a.i,chu:s.slice(a.i+1,a.i+1+a.n),sau:s.slice(a.i+a.n+1).trim(),truoc:s.slice(0,a.i).trim()}}
const nho=new Map;function cua(h){const k=h.id+'|'+h.ten+'|'+(h.goi||[]);if(!nho.has(k)){let r=tim(h.ten);if(h.loai==='Trẻ em'&&r?.ten==='áo thun')r=LOAI['áo bé'];r??=(h.goi||[]).map(tim).find(Boolean)??null;nho.set(k,r)}return nho.get(k)}
/* món h có đúng loại khách hỏi không. Món không rõ loại thì tìm tên loại trong mô tả của món. */
const TENCUA=k=>TEN.filter(x=>x.k===k).map(x=>x.t)
function hop(h,l){const c=cua(h);if(c&&(c.ten===l.ten||c.cha===l.ten))return true;const s=' '+sach([h.ten,...h.goi||[],...c?[]:[h.mo,h.loai,...h.tt||[]]].join(' '))+' ';return TENCUA(l.ten).some(t=>s.includes(' '+t+' '))}
/* khách đang hỏi mua đúng một loại hàng, không phải kể chuyện có nhắc tới món đó */
const DAU=/^(?:(?:mình|tôi|tui|em|anh|chị|cho|bán|có|cần|muốn|mua|tìm|kiếm|lấy|đặt|gọi|thêm|xem|hỏi|shop|ơi|ở đây|ạ|ad|bạn|với|một|hai|ba|vài|mấy|\d+|cái|chiếc|đôi|bộ|cây|ly|cốc|chai|con|quyển|cuốn|món|loại|mẫu|còn|không|toi|minh|can|muon|tim|lay|co|ban|cai|chiec|doi|mot|dat|goi|them)\s*)*$/u,CHUYEN=/^(của (mình|tôi|em|con)|bị|đang|hay|hết|hư|hỏng|vỡ|rớt|cũ|mình|này|đó|ở nhà|nhà|bạc màu)(?!\p{L})/u
function hoi(cau){if(String(cau).length>110)return null;const l=tim(cau);return l&&DAU.test(l.truoc)&&!CHUYEN.test(l.sau)?l:null}
/* shop không bán loại khách hỏi: nói thẳng là chưa có, kèm món cùng họ nếu có, để khách tự quyết */
function thieu(hang,cau){const l=typeof cau==='string'?hoi(cau):cau;if(!l||hang.some(h=>hop(h,l)))return null;const ho=l.cha||l.ten,gan=l.cha?hang.filter(h=>{const c=cua(h);return c&&(c.ten===ho||c.cha===ho)}).slice(0,3):[]
 return{loai:l,gan,t:`Shop chưa có ${l.ten}.${gan.length?` Chỉ có ${ho} khác loại: ${gan.slice(0,2).map(h=>h.ten).join(', ')}.`:''} Mình đã ghi lại cho chủ shop.`}}
/* tên món trùng trong câu có thật là món đó không: "nón bảo hiểm" không phải "nón lưỡi trai" */
function dung(h,cau,i){const s=sach(cau),dau=/[^\x00-\x7f]/.test(s),doan=bo(String(cau)).slice(i),x=TEN.find(x=>x.b.includes(' ')&&(doan===x.b||doan.startsWith(x.b)&&!/[a-z0-9]/.test(doan[x.b.length]))&&(!dau||String(cau).normalize('NFC').toLowerCase().slice(i).startsWith(x.t)));return!x||hop(h,LOAI[x.k])}
/* gộp món trùng: cùng món, cùng phân loại, size và ghi chú thì cộng số lượng */
const gop=ds=>{const m=new Map;for(const x of ds){const k=[x.id,x.pl||'',x.size||'',x.ghi||''].join('~'),c=m.get(k);c?c.sl+=x.sl:m.set(k,{...x})}return[...m.values()]}
/* soát giỏ trước khi đặt. Trả về câu cần khách biết, rỗng là ổn */
function soatGio(ds,ton={}){const o=[],n={};for(const m of ds)n[m.id]=(n[m.id]||0)+m.sl;for(const m of ds.filter((x,i)=>ds.findIndex(y=>y.id===x.id)===i)){const c=ton[m.id];if(c===0)o.push(`${m.h.ten} vừa hết hàng, bạn bỏ ra giúp mình.`);else if(c>0&&n[m.id]>c)o.push(`${m.h.ten} chỉ còn ${c}, giỏ đang có ${n[m.id]}.`)}for(const m of ds)if(!(m.gia>0))o.push(`${m.h.ten} chưa có giá, shop cần xem lại.`);return o}
/* ngành shop khai so với hàng đang bày */
/* tên ngành chủ shop hay ghi */
const GOI=[['noi that',['Đồ nhà']],['gom|gia dung|trang tri nha|do gia dung',['Đồ nhà','Đồ bếp','Đồ điện nhà']],['thoi trang|quan ao',['Quần áo','Phụ kiện','Giày dép','Trang sức']],['dien may|cong nghe|phu kien dien thoai|dien tu',['Điện tử','Đồ điện nhà']],['quan nuoc|cafe|coffee',['Đồ uống']],['me va be|me be',['Trẻ em','Đồ mẹ bé','Đồ chơi']],['my pham|lam dep|skincare|spa',['Mỹ phẩm']],['nha thuoc|y te|suc khoe',['Sức khoẻ']],['tap hoa|sieu thi mini|bach hoa',['Đồ ăn','Đồ uống','Đồ nhà','Mỹ phẩm','Đồ mẹ bé','Sức khoẻ']],['dac san|do kho|thuc pham|do an|an vat|quan an',['Đồ ăn','Đồ uống']],['hai san|trai cay|rau sach',['Đồ ăn']],['pha che',['Nguyên liệu pha chế']],['nha dat|bat dong san|phong tro',['Nhà đất']],['tiem banh',['Đồ ăn']],['tiem hoa|shop hoa|cay canh|hoa tuoi',['Cây hoa']],['nong san|vat tu nong nghiep|lam vuon',['Nông nghiệp','Cây hoa','Đồ ăn']],['phu tung|do choi xe|xe may|o to',['Đồ xe']],['the thao|gym|cau ca|da ngoai',['Thể thao','Quần áo','Giày dép']],['nha sach|van phong pham',['Sách, văn phòng']],['thu cung|pet',['Thú cưng']],['cong nghiep|co khi|nha may|khi nen|thuy luc|tu dong hoa|bao ho lao dong',['Vật tư công nghiệp','Dụng cụ','Vật liệu, điện nước','Đồ xe']],['vat lieu xay dung|dien nuoc',['Vật liệu, điện nước','Dụng cụ']],['qua tang|handmade|thu cong',['Quà tặng, đặt làm','Trang sức','Đồ nhà']],['in an|bao bi',['In ấn, bao bì']],['do tho|phong thuy',['Đồ thờ, đồ lễ']],['khoa hoc|phan mem',['Hàng số']],['du lich|homestay',['Vé, du lịch']],['dich vu|lam toc|tiem toc|nail',['Dịch vụ']],['do cu|si da|suu tam',['Đồ cũ, sưu tầm','Quần áo','Giày dép','Phụ kiện','Điện tử','Đồ nhà']]].map(([r,n])=>[RegExp(`(^| )(${r})( |$)`),n])
const nganhCua=t=>{const o=new Set,s=String(t||'').split(/,| và |;|\/|\.|&/);const kd=String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ');for(const[r,n]of GOI)if(r.test(kd))n.forEach(x=>o.add(x));for(const x of s){const l=tim(x);if(l)o.add(l.nganh);for(const n of new Set(Object.values(LOAI).map(l=>l.nganh)))if((' '+sach(x)+' ').includes(' '+sach(n)+' '))o.add(n)}return[...o]}
const dungNganh=(h,ng)=>{const c=cua(h);return!c||ng.includes(c.nganh)||ng.includes(h.loai)}
function soatShop(s){const o=[],ng=nganhCua((s.cau||'')+', '+(s.ten||'')),lac=ng.length?s.hang.filter(h=>!dungNganh(h,ng)):[]
 if(lac.length)o.push({k:'nganh',ids:lac.map(h=>h.id),t:`Shop ghi là bán ${ng.join(', ').toLowerCase()} nhưng kệ có ${lac.length} món ngành khác, như ${lac.slice(0,3).map(h=>h.ten).join(', ')}`})
 if(window.NGHE)for(const h of s.hang){const l=window.NGHE.nhanh(h).luat;if(l)o.push({k:l.muc==='cam'?'cam':'giay',ids:[h.id],t:`${h.ten}: ${l.t}`})}
 for(const h of s.hang){if(h.giacu&&h.giacu<=h.gia)o.push({k:'giacu',ids:[h.id],t:`${h.ten}: giá gạch ngang phải cao hơn giá bán`});const c=cua(h),an=c&&['Đồ uống','Đồ ăn'].includes(c.nganh);if(h.gia>0&&(h.gia<1000||h.gia>5e8||an&&h.gia>3e6))o.push({k:'gia',ids:[h.id],t:`${h.ten}: giá ${h.gia.toLocaleString('vi-VN')}đ có vẻ sai`})}return o}
const GIU=new Set(['admin','www','api','app','mail','shop','chot','cdn','static','login','root','test','support','help','thong-tin','duyet','tu'])
/* tên món không phải tên: câu hướng dẫn, chữ giữ chỗ. Lấy loại món đọc được trong mô tả */
/* câu tả ảnh không phải tên món: "Ảnh thấy rõ bộ gồm áo, quần short; có chữ w" */
const CAUTA=/^(trong )?(ảnh|hình)( này)?( chỉ| cho| đang| có thể)*( nhìn)? (thấy|chụp|có|là|cho)(?!\p{L})|(?<!\p{L})(thấy rõ|có chữ|không đọc|nhìn thấy|trong ảnh|đứng cạnh|người mẫu)(?!\p{L})/iu,laTen=t=>{t=String(t||'').trim();return!!t&&!CAUTA.test(t)&&!/[;:]/.test(t)&&t.split(/\s+/).length<=12}
const tenDung=(t,mo='')=>{t=String(t||'').normalize('NFC').trim();if(CAUTA.test(t)){const s=t.replace(/^(trong )?(ảnh|hình)( này)?( chỉ| cho| đang| có thể)*( nhìn)? (thấy|chụp|có|là|cho)( rõ)?( là| một)?\s*/iu,'').split(/[;.]/)[0].trim().slice(0,60);if(s&&laTen(s))return{ten:s[0].toUpperCase()+s.slice(1)}}if(!/^(tên(?!\p{L})|(thương|nhãn) hiệu|không (rõ|thấy)|chưa (rõ|có tên)|(ảnh|món|sản phẩm|mặt hàng)( số)?( ?\d*)$)/iu.test(t))return null;const l=tim(String(mo));if(!l)return null;const s=String(mo).toLowerCase(),g=/(?<!\p{L})nữ(?!\p{L})/u.test(s)?' nữ':/(?<!\p{L})nam(?!\p{L})/u.test(s)?' nam':'',k=l.ten.split(', ')[0];return{ten:k[0].toUpperCase()+k.slice(1)+(['Quần áo','Giày dép'].includes(l.nganh)?g:''),loai:l.nganh}}
/* đồ mặc dành cho nam hay nữ. Xem tên trước, tên không ghi thì xem mô tả. Ghi cả hai hoặc không ghi thì ai mặc cũng được */
const CH=(a)=>RegExp(`(?<!\\p{L})(?:${a})(?!\\p{L})`,'iu'),RNAM=CH('nam|đàn ông|con trai|quý ông|boxer'),RNU=CH('nữ|phụ nữ|con gái|váy|đầm|yếm|croptop|hai dây|áo ngực|bikini|bầu|ren'),BOTEN=/(?<!\p{L})(việt|quảng|miền|phía|hướng|đông|tây|hà|vịnh) nam(?!\p{L})|(?<!\p{L})nam châm(?!\p{L})|(?<!\p{L})nữ trang(?!\p{L})/giu
const doMac=h=>['Quần áo','Giày dép'].includes(cua(h)?.nganh)||h.loai==='Quần áo'||/^(bộ (đồ|quần|áo|gồm|vest)|áo|quần|váy|đầm|giày|dép|đồ (bơi|ngủ|lót))(?!\p{L})/iu.test(h.ten)
const mot=t=>{t=String(t||'').normalize('NFC').replace(BOTEN,' ');const a=RNAM.test(t),b=RNU.test(t);return a===b?a?'Cả hai':'':a?'Nam':'Nữ'}
function phai(h){if(!h||h.loai==='Trẻ em'||!doMac(h))return'';const k=mot(h.ten)||mot(h.mo);return k==='Cả hai'?'':k}
/* khách đang mua cho nam hay nữ. "không lấy đồ nam" là cần đồ nữ; "mình nữ, mua cho chồng" là mua cho nam */
const KNAM=CH('nam|con trai|bạn trai|chồng|bố|ông xã|đàn ông|anh trai'),KNU=CH('nữ|con gái|bạn gái|vợ|mẹ|bà xã|phụ nữ|chị gái|em gái|váy|đầm')
function phaiCau(t){t=String(t||'').normalize('NFC').toLowerCase().replace(BOTEN,' ');let am='';const s=t.replace(/(?<!\p{L})(không|đừng|chứ|sao|khỏi|toàn)(?: (?:phải|lấy|mua|thích|cần|mặc|lại|ra|đưa|là|toàn|có|cho|đồ|bộ|áo|quần|của|xem|mấy|cái)){0,5} (nam|nữ)(?!\p{L})/gu,(_,a,k)=>{am=k==='nam'?'Nữ':'Nam';return' '}),d=x=>{const a=KNAM.test(x),b=KNU.test(x);return a===b?'':a?'Nam':'Nữ'};return d(s)||d(s.split(/(?<!\p{L})(?:cho|tặng)(?!\p{L})/u).slice(1).pop()||'')||(KNAM.test(s)&&KNU.test(s)?'':am)}
/* câu cuối của khách muốn gì: xem món khác, hỏi, hay bảo mua */
function yCau(t){const s=' '+sach(t)+' ',co=r=>RegExp(`(?<!\\p{L})(?:${r})(?!\\p{L})`,'u').test(s),khac=co('(?:bộ|món|mẫu|cái|đồ|áo|quần|váy|đầm|loại|kiểu|chiếc|đôi|con|set) (?:nào )?khác|(?<!(?:màu|size|cỡ|ảnh|hình|mẫu (?:nam|nữ)) )khác (?:đi|nhé|nha|không|ko|xem)')||/^ (còn |có )?khác (?!nhau)/.test(s)||co('không (?:thích|ưng|đẹp|hợp)|chưa ưng|đổi (?:bộ|mẫu|món|cái)(?! này)')
 return{khac,doi:khac&&co('đổi|thay'),xem:co('xem|tìm|kiếm|gợi ý|tư vấn|so sánh|hỏi|phối'),hoi:/\?/.test(String(t))||co('bao nhiêu|mấy tiền|giá sao|có (?:\\p{L}+ ){1,6}(?:không|ko|hông|chưa)|thế nào|là gì|sao')||/ \p{L}+ (không|ko|hông|hả|nhỉ|khong)( vậy| ạ| shop| bạn| em)* $/u.test(s),mua:co('lấy|mua|chốt|đặt|thêm|order|gọi|bỏ vào|cho vào|bỏ giỏ|vào giỏ|cho (?:mình|tui|tôi|em|anh|chị)|thanh toán')||/ \d+ (ly|cái|chiếc|đôi|bộ|phần|cốc|chai|hộp|con|quyển|cuốn|kg)/.test(s),dong:/^ (ok|oke|okay|ừ|uh|um|vâng|dạ|đúng|được|đồng ý|có|phải)( rồi| vậy| đi| nhé| nha| em| luôn| đó| ạ| shop| bạn)* $/.test(s),chi:co('này|đó|kia|ấy|trên|đầu|thứ|cuối|vừa rồi|nữa|luôn'),tat:co('hết|cả|nguyên|trọn|tất cả|toàn bộ|hai|ba|mấy')||co('(?:bộ|set) (?:này|đó)'),tiep:s.trim().split(' ').length<=5}}
const CHUNG=new Set('mua lấy chốt đặt thêm gọi order cho mình tui tôi em anh chị bạn shop với và có không khác này đó kia nữa đi nhé nha ạ ơi đồ món cái con chiếc bộ set loại mẫu kiểu size màu đổi thay xem tìm cần muốn nam nữ gồm của một hai ba bốn áo quần váy đầm giày dép túi đẹp cỡ vào giỏ luôn hết cả tay cổ người hàng m l s xl'.split(' '))
/* món được gọi đúng tên trong câu: trùng nhiều chữ riêng nhất. Trả về mọi món ngang điểm */
function goiTen(hang,cau){const w=new Set(sach(cau).split(' ').filter(x=>x&&!CHUNG.has(x))),be=/(?<!\p{L})(bé|con|cháu|trẻ em|nhóc)(?!\p{L})/u.test(sach(cau));let d=0,r=[];if(w.size)for(const h of hang){if(!be&&h.loai==='Trẻ em'&&doMac(h))continue;const n=sach([h.ten,...h.goi||[]].join(' ')).split(' ').filter((x,i,a)=>w.has(x)&&a.indexOf(x)===i).length;if(n>d){d=n;r=[h]}else if(n&&n===d)r.push(h)}return r}
/* "mua đồ nữ", "xem quần áo nam": chỉ nói đồ mặc cho ai, chưa nói loại nào */
function doPhai(t){const k=phaiCau(t);if(!k)return'';const s=sach(t).replace(/(?<!\p{L})(không|đừng|chứ|sao|phải|mình|tui|tôi|em|anh|chị|shop|ơi|muốn|cần|cho|mua|tìm|xem|kiếm|lấy|kêu|có|bán|ở đây|nào|gì|đi|nhé|nha|ạ|với|mấy|vài|một|những|các|hàng|mẫu|loại|món|đẹp|mới|quần áo|áo quần|đồ|bộ|set|thời trang|trang phục|nam|nữ|con gái|con trai|phụ nữ|đàn ông|vợ|chồng|mẹ|bố|bạn gái|bạn trai|không|khác|mặc|để|của|đổi|sang|thay|này|đó|toàn|ra|lại|mà|là)(?!\p{L})/gu,' ').trim();return!s&&/(?<!\p{L})(đồ|bộ|set|quần áo|áo quần|thời trang|trang phục|mẫu|hàng|nam|nữ)(?!\p{L})/u.test(sach(t))?k:''}
/* đồ cho nam hoặc nữ trên kệ: đúng phái trước, khách nói bộ thì bộ trước, món ai mặc cũng được xếp sau cùng */
function keoPhai(hang,k,{bo=false,tranh=new Set}={}){const l=hang.filter(h=>doMac(h)&&h.loai!=='Trẻ em'&&!tranh.has(h.id)),x=h=>/^(bộ|set|váy|đầm)/i.test(h.ten)?0:1,dung=l.filter(h=>phai(h)===k);if(bo)dung.sort((a,b)=>x(a)-x(b));return{dung,chung:l.filter(h=>!phai(h)&&!/^(giày|dép)/i.test(h.ten))}}
window.LOGIC={doMac,phai,phaiCau,yCau,goiTen,doPhai,keoPhai,tenDung,laTen,TENHANG:TEN.map(x=>[x.t,LOAI[x.k].nganh]),LOAI,tim,cua,hop,hoi,thieu,dung,gop,soatGio,soatShop,nganhCua,dungNganh,GIU}}
