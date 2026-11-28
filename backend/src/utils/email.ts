import nodemailer from 'nodemailer';
import { config } from '../config';

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  private getTransporter(): nodemailer.Transporter {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.port === 465,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.password,
        },
      });
    }
    return this.transporter;
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<boolean> {
    const resetUrl = `${config.appPublicUrl}/reset-password?token=${encodeURIComponent(token)}`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Password Reset Request - Niyojan</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F9FC; color: #172B4D; margin: 0; padding: 24px; }
          .container { max-width: 560px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; padding: 32px; border: 1px solid #E2E8F0; }
          .header { text-align: center; margin-bottom: 24px; }
          .title { font-size: 22px; font-weight: 700; color: #173B70; margin-bottom: 8px; }
          .body-text { font-size: 15px; line-height: 1.6; color: #172B4D; margin-bottom: 24px; }
          .button-container { text-align: center; margin-bottom: 24px; }
          .button { display: inline-block; background-color: #2563EB; color: #FFFFFF !important; font-weight: 600; font-size: 16px; padding: 12px 28px; border-radius: 8px; text-decoration: none; }
          .warning { background-color: #FFF7E6; border-left: 4px solid #B45309; padding: 12px; border-radius: 4px; font-size: 13px; color: #B45309; margin-bottom: 24px; }
          .footer { font-size: 12px; color: #64748B; text-align: center; border-top: 1px solid #E2E8F0; padding-top: 16px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 class="title">Niyojan Workforce Management</h1>
          </div>
          <p class="body-text">Hello Administrator,</p>
          <p class="body-text">We received a request to reset your password. Click the button below to set a new password. This link will expire in <strong>15 minutes</strong>.</p>
          <div class="button-container">
            <a href="${resetUrl}" class="button" target="_blank">Reset Password</a>
          </div>
          <div class="warning">
            <strong>Security Notice:</strong> If you did not request this password reset, please ignore this email. Your password will remain unchanged.
          </div>
          <p class="body-text" style="font-size: 13px; color: #64748B;">If the button above does not work, copy and paste this link into your browser:<br/><a href="${resetUrl}" style="color: #2563EB;">${resetUrl}</a></p>
          <div class="footer">
            &copy; ${new Date().getFullYear()} Niyojan. Single-company administrator system.
          </div>
        </div>
      </body>
      </html>
    `;

    try {
      if (config.env === 'development' && (!config.smtp.user || config.smtp.host.includes('ethereal'))) {
        console.log(`[EmailService] Dev mode: Password reset link for ${email}: ${resetUrl}`);
        console.log(`[EmailService] Raw Token: ${token}`);
        return true;
      }

      const transporter = this.getTransporter();
      await transporter.sendMail({
        from: config.smtp.from,
        to: email,
        subject: 'Reset Your Administrator Password - Niyojan',
        html: htmlContent,
      });
      return true;
    } catch (error) {
      console.error('[EmailService] Failed to send password reset email:', error);
      // In dev mode, don't crash if smtp fails
      if (config.env === 'development') {
        console.log(`[EmailService Dev Fallback] Password Reset Token: ${token}`);
        return true;
      }
      return false;
    }
  }
}

export const emailService = new EmailService();
