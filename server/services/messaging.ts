import crypto from 'crypto';

interface WebhookData {
  platform: string;
  userId: string;
  message: string;
  senderId: string;
  senderName?: string;
}

export class MessagingService {
  private encryptionKey = process.env.ENCRYPTION_KEY || 'default-key-change-me';

  encrypt(text: string): string {
    const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  }

  decrypt(encryptedText: string): string {
    try {
      const decipher = crypto.createDecipher('aes-256-cbc', this.encryptionKey);
      let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
    } catch (error) {
      throw new Error('Failed to decrypt token');
    }
  }

  async processTelegramWebhook(data: any): Promise<WebhookData | null> {
    if (!data.message || !data.message.text) {
      return null;
    }

    return {
      platform: 'telegram',
      userId: data.message.from.id.toString(),
      message: data.message.text,
      senderId: data.message.from.id.toString(),
      senderName: `${data.message.from.first_name || ''} ${data.message.from.last_name || ''}`.trim(),
    };
  }

  async processWhatsAppWebhook(data: any): Promise<WebhookData | null> {
    if (!data.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
      return null;
    }

    const message = data.entry[0].changes[0].value.messages[0];
    const contact = data.entry[0].changes[0].value.contacts?.[0];

    return {
      platform: 'whatsapp',
      userId: message.from,
      message: message.text?.body || '',
      senderId: message.from,
      senderName: contact?.profile?.name,
    };
  }

  async processInstagramWebhook(data: any): Promise<WebhookData | null> {
    if (!data.entry?.[0]?.messaging?.[0]?.message) {
      return null;
    }

    const messaging = data.entry[0].messaging[0];
    
    return {
      platform: 'instagram',
      userId: messaging.sender.id,
      message: messaging.message.text || '',
      senderId: messaging.sender.id,
    };
  }

  async sendTelegramMessage(token: string, chatId: string, message: string): Promise<boolean> {
    try {
      const decryptedToken = this.decrypt(token);
      const response = await fetch(`https://api.telegram.org/bot${decryptedToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML',
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('Telegram send error:', error);
      return false;
    }
  }

  async sendWhatsAppMessage(token: string, to: string, message: string): Promise<boolean> {
    try {
      const decryptedToken = this.decrypt(token);
      const response = await fetch(`https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${decryptedToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to,
          type: 'text',
          text: { body: message },
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('WhatsApp send error:', error);
      return false;
    }
  }

  async sendInstagramMessage(token: string, recipientId: string, message: string): Promise<boolean> {
    try {
      const decryptedToken = this.decrypt(token);
      const response = await fetch(`https://graph.facebook.com/v18.0/me/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${decryptedToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient: { id: recipientId },
          message: { text: message },
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('Instagram send error:', error);
      return false;
    }
  }

  generateWebhookUrl(platform: string, userId: string): string {
    const baseUrl = process.env.WEBHOOK_BASE_URL || 'https://localhost:5000';
    return `${baseUrl}/api/webhooks/${platform}/${userId}`;
  }
}

export const messagingService = new MessagingService();
