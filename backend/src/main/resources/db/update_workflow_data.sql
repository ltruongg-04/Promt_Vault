SET NAMES utf8mb4;

UPDATE products SET
  workflow_steps = '["Chuẩn bị ảnh sản phẩm và ảnh người mẫu (1024x1024 trở lên)","Import file workflow .json vào ComfyUI","Kết nối ảnh vào các node Input Image","Nhấn Queue Prompt để chạy workflow","Chờ 3-5 phút cho AI xử lý","Nhận 6 video highlight hoàn chỉnh ở thư mục output"]',
  input_requirements = '["1 ảnh người mẫu chất lượng cao (chân dung hoặc toàn thân)","1 ảnh sản phẩm thời trang (nền trắng hoặc trong suốt)","1 ảnh background tùy chọn (luxury, studio, outdoor)","ComfyUI đã cài đặt trên máy","GPU tối thiểu 8GB VRAM (RTX 3060 trở lên)"]',
  output_formats = '["6 video MP4 highlight thời trang (1080x1920 dọc)","Thời lượng mỗi video: 3-5 giây","Chất lượng 4K render","Có nhạc nền sẵn (tùy chọn)","Phù hợp đăng TikTok, Reels, Shopee Video"]',
  ai_tools_used = '["ComfyUI","Stable Diffusion XL","ControlNet","IP-Adapter","AnimateDiff"]'
WHERE id = 7;

UPDATE products SET
  workflow_steps = '["Nhập thông tin sản phẩm/dịch vụ cần quảng cáo","Chọn kênh mạng xã hội (Facebook, TikTok, Instagram...)","Chọn tone giọng và phong cách content","Chatbot tự động tạo content phù hợp","Review, chỉnh sửa và publish"]',
  input_requirements = '["Thông tin sản phẩm/dịch vụ","Đối tượng khách hàng mục tiêu","Tone giọng mong muốn (chuyên nghiệp, vui vẻ, sang trọng...)","Tài khoản ChatGPT (Free hoặc Plus)"]',
  output_formats = '["Bài viết Facebook với hook hấp dẫn","Caption Instagram tối ưu hashtag","Script video TikTok theo trend","Email marketing sequence","SEO blog post chuẩn Google"]',
  ai_tools_used = '["ChatGPT (GPT-4o)","Custom Prompt Engineering"]'
WHERE id = 6;

UPDATE products SET
  workflow_steps = '["Mở file Google Sheets chứa prompt","Chọn danh mục phù hợp (Product, Portrait, Logo...)","Copy prompt template","Thay thế [chủ đề] bằng nội dung của bạn","Paste vào Midjourney và chạy"]',
  input_requirements = '["Tài khoản Midjourney (Basic trở lên)","Ý tưởng về chủ đề muốn tạo ảnh","Discord đã cài đặt"]',
  output_formats = '["Ảnh AI chất lượng cao 1024x1024 trở lên","Nhiều phong cách: realistic, anime, product...","4 ảnh mỗi lần chạy prompt"]',
  ai_tools_used = '["Midjourney v6.1"]'
WHERE id = 8;

UPDATE products SET
  workflow_steps = '["Truy cập website công cụ","Upload ảnh cần xóa phông","Chờ 2-3 giây AI xử lý","Tải file PNG nền trong suốt","Tùy chọn: thay background mới"]',
  input_requirements = '["Ảnh JPG/PNG bất kỳ","Trình duyệt web (Chrome, Firefox, Safari)","Không cần đăng ký tài khoản"]',
  output_formats = '["Ảnh PNG nền trong suốt","Độ phân giải giữ nguyên gốc","Hỗ trợ batch processing"]',
  ai_tools_used = '["SAM 2 (Meta AI)","Custom Pipeline"]'
WHERE id = 9;

UPDATE products SET
  workflow_steps = '["Đăng ký và truy cập khóa học","Học theo thứ tự Module 1 đến 6","Làm bài tập thực hành sau mỗi module","Tham gia nhóm cộng đồng hỏi đáp","Hoàn thành project cuối khóa","Nhận certificate"]',
  input_requirements = '["Laptop/PC có kết nối internet","Không cần kiến thức AI trước đó","Thời gian học: 2-4 tuần (30 phút/ngày)"]',
  output_formats = '["Certificate hoàn thành khóa học","Portfolio 5+ project thực tế","Kiến thức sử dụng 10+ công cụ AI"]',
  ai_tools_used = '["ChatGPT","Claude","Gemini","Midjourney","DALL-E","Stable Diffusion","Runway","Sora","Pika","n8n","Make.com"]'
WHERE id = 10;
