import nodemailer from 'nodemailer';

export class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USERNAME,
        pass: process.env.MAIL_PASSWORD,
      },
    });
  }

  async sendMarketingEmail(to: string, subject: string, htmlContent: string): Promise<boolean> {
    try {
      await this.transporter.sendMail({
        from: process.env.MAIL_USERNAME,
        to,
        subject,
        html: htmlContent,
      });
      return true;
    } catch (error) {
      console.error('Email send error:', error);
      return false;
    }
  }

  async sendTrialReminderEmail(userEmail: string, userName: string): Promise<boolean> {
    const subject = 'Sinov muddatingiz tugagan - ChatBot AI Platform';
    const htmlContent = `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #0066CC; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">🤖 ChatBot AI Platform</h1>
        </div>
        
        <div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px;">
          <h2 style="color: #333; margin-top: 0;">Salom, ${userName}!</h2>
          
          <p style="color: #666; line-height: 1.6;">
            Sizning 3 kunlik bepul sinov muddatingiz tugagan. ChatBot AI platformasining barcha imkoniyatlaridan foydalanishni davom ettirish uchun obunani faollashtiring.
          </p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #0066CC; margin-top: 0;">Nima yo'qotasiz:</h3>
            <ul style="color: #666; padding-left: 20px;">
              <li>24/7 AI yordamchi</li>
              <li>Telegram, WhatsApp, Instagram integratsiyasi</li>
              <li>Bilim bazasi boshqaruvi</li>
              <li>Real-time statistika</li>
              <li>Texnik yordam</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.WEBHOOK_BASE_URL}/pricing" 
               style="background: #0066CC; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
               10% chegirma bilan davom ettirish
            </a>
          </div>
          
          <div style="background: #FFD700; color: #333; padding: 15px; border-radius: 8px; text-align: center; margin-top: 20px;">
            <strong>Maxsus taklif:</strong> Birinchi oylik to'lov uchun 10% chegirma!
          </div>
          
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
          
          <div style="text-align: center; color: #999; font-size: 14px;">
            <p>Savollaringiz bormi? Bizga murojaat qiling:</p>
            <p>📞 +998 90 123-45-67 | 📧 info@chatbot.uz | 💬 @XabarBotUZ</p>
          </div>
        </div>
      </div>
    `;

    return this.sendMarketingEmail(userEmail, subject, htmlContent);
  }

  async sendWelcomeEmail(userEmail: string, userName: string): Promise<boolean> {
    const subject = 'Xush kelibsiz - ChatBot AI Platform';
    const htmlContent = `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #0066CC 0%, #FFD700 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">🎉 Xush kelibsiz!</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">ChatBot AI platformasiga muvaffaqiyatli ro'yxatdan o'tdingiz</p>
        </div>
        
        <div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px;">
          <h2 style="color: #333; margin-top: 0;">Salom, ${userName}!</h2>
          
          <p style="color: #666; line-height: 1.6;">
            Sizning 3 kunlik bepul sinov davringiz boshlandi. Bu vaqt ichida platformaning barcha imkoniyatlarini sinab ko'ring.
          </p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #0066CC; margin-top: 0;">Keyingi qadamlar:</h3>
            <ol style="color: #666; padding-left: 20px;">
              <li>Bilim bazasini yarating (PDF, DOCX, CSV, TXT yuklang)</li>
              <li>Telegram botingizni sozlang</li>
              <li>WhatsApp va Instagram ni ulang</li>
              <li>AI modelni tanlang (Gemini yoki OpenAI)</li>
            </ol>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.WEBHOOK_BASE_URL}/dashboard" 
               style="background: #0066CC; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
               Dashboard ga o'tish
            </a>
          </div>
          
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
          
          <div style="text-align: center; color: #999; font-size: 14px;">
            <p>Yordam kerakmi? Biz doim sizning xizmatingizdamiz:</p>
            <p>📞 +998 90 123-45-67 | 📧 info@chatbot.uz | 💬 @XabarBotUZ</p>
          </div>
        </div>
      </div>
    `;

    return this.sendMarketingEmail(userEmail, subject, htmlContent);
  }
}

export const emailService = new EmailService();
