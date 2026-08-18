package com.promptvault.service.impl;

import com.promptvault.service.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@promptvault.com}")
    private String fromEmail;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${vnpay.frontend-return-url:http://localhost:3000}")
    private String frontendBaseUrl;

    private boolean isMailConfigured() {
        return mailUsername != null && !mailUsername.isBlank();
    }

    @Override
    @Async
    public void sendOrderConfirmation(String toEmail, String customerName,
                                       String orderCode, String productName, String totalAmount) {
        if (!isMailConfigured()) {
            log.warn("Mail not configured — skipping order confirmation email to {}", toEmail);
            return;
        }

        String subject = "✅ Đơn hàng #" + orderCode + " đã thanh toán thành công!";
        String htmlContent = """
            <div style="font-family: 'Segoe UI', Tahoma, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f23; color: #e2e8f0; border-radius: 16px; overflow: hidden;">
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #7c3aed, #a855f7); padding: 32px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">PromptVault</h1>
                    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0 0; font-size: 14px;">Thanh toán thành công!</p>
                </div>
                
                <!-- Body -->
                <div style="padding: 32px;">
                    <p style="color: #94a3b8; margin: 0 0 24px 0;">Xin chào <strong style="color: white;">%s</strong>,</p>
                    
                    <p style="color: #94a3b8; margin: 0 0 24px 0;">
                        Đơn hàng <strong style="color: #a78bfa;">#%s</strong> của bạn đã được thanh toán thành công!
                    </p>
                    
                    <!-- Order details -->
                    <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 20px; margin: 0 0 24px 0;">
                        <p style="margin: 0 0 8px 0; color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Chi tiết đơn hàng</p>
                        <p style="margin: 0 0 4px 0; color: white; font-weight: 600;">%s</p>
                        <p style="margin: 0; color: #a78bfa; font-size: 20px; font-weight: 700;">%s</p>
                    </div>
                    
                    <!-- CTA -->
                    <div style="text-align: center; margin: 32px 0;">
                        <a href="%s/account/library"
                           style="display: inline-block; background: linear-gradient(135deg, #7c3aed, #a855f7); color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 16px;">
                            📦 Xem Thư viện của tôi
                        </a>
                    </div>
                    
                    <p style="color: #64748b; font-size: 13px; margin: 24px 0 0 0;">
                        Sản phẩm đã sẵn sàng trong thư viện. Bạn có thể tải file bất cứ lúc nào.
                    </p>
                </div>
                
                <!-- Footer -->
                <div style="border-top: 1px solid rgba(255,255,255,0.06); padding: 20px 32px; text-align: center;">
                    <p style="color: #475569; font-size: 12px; margin: 0;">
                        © 2024-2026 PromptVault · Nền tảng tài nguyên AI hàng đầu Việt Nam
                    </p>
                </div>
            </div>
            """.formatted(customerName, orderCode, productName, totalAmount, frontendBaseUrl);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    @Override
    @Async
    public void sendWelcomeEmail(String toEmail, String username) {
        if (!isMailConfigured()) {
            log.warn("Mail not configured — skipping welcome email to {}", toEmail);
            return;
        }

        String subject = "🎉 Chào mừng bạn đến với PromptVault!";
        String htmlContent = """
            <div style="font-family: 'Segoe UI', Tahoma, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f23; color: #e2e8f0; border-radius: 16px; overflow: hidden;">
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #7c3aed, #a855f7); padding: 32px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">PromptVault</h1>
                    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0 0; font-size: 14px;">Chào mừng thành viên mới!</p>
                </div>
                
                <!-- Body -->
                <div style="padding: 32px;">
                    <p style="color: #94a3b8; margin: 0 0 16px 0;">
                        Xin chào <strong style="color: white;">%s</strong>! 👋
                    </p>
                    
                    <p style="color: #94a3b8; margin: 0 0 24px 0;">
                        Cảm ơn bạn đã tham gia PromptVault — nền tảng tài nguyên AI hàng đầu Việt Nam.
                    </p>
                    
                    <!-- Features -->
                    <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 20px; margin: 0 0 24px 0;">
                        <p style="margin: 0 0 12px 0; color: white; font-weight: 600;">Bạn có thể:</p>
                        <p style="margin: 0 0 8px 0; color: #94a3b8;">✅ Khám phá kho Workflow AI tự động</p>
                        <p style="margin: 0 0 8px 0; color: #94a3b8;">✅ Sử dụng Prompt miễn phí không giới hạn</p>
                        <p style="margin: 0 0 8px 0; color: #94a3b8;">✅ Mua sản phẩm AI với giá ưu đãi</p>
                        <p style="margin: 0; color: #94a3b8;">✅ Nhận hỗ trợ 1:1 khi cần</p>
                    </div>
                    
                    <div style="text-align: center; margin: 32px 0;">
                        <a href="%s/products"
                           style="display: inline-block; background: linear-gradient(135deg, #7c3aed, #a855f7); color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 16px;">
                            🚀 Khám phá ngay
                        </a>
                    </div>
                </div>
                
                <!-- Footer -->
                <div style="border-top: 1px solid rgba(255,255,255,0.06); padding: 20px 32px; text-align: center;">
                    <p style="color: #475569; font-size: 12px; margin: 0;">
                        © 2024-2026 PromptVault · Nền tảng tài nguyên AI hàng đầu Việt Nam
                    </p>
                </div>
            </div>
            """.formatted(username, frontendBaseUrl);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    private void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Email sent to {}: {}", to, subject);
        } catch (MessagingException e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
