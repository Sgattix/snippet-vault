import { Injectable } from '@nestjs/common';import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class MailerService {
  private mailer: nodemailer.Transporter;

  constructor() {
    this.mailer = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  async sendVerificationEmail(email: string, code: string): Promise<void> {
    try {
      this.mailer.sendMail({
        to: email,
        subject: `${code} is your SnippetVault verification code`,
        html: fs
          .readFileSync(
            path.join('./mailing', 'templates', 'email-verification.html'),
            'utf-8',
          )
          .replaceAll(
            '{{verificationLink}}',
            `https://localhost:3000/auth/verify-email?email=${email}&code=${code}`,
          )
          .replaceAll('{{verificationCode}}', code)
          .replaceAll('{{date}}', new Date().toLocaleDateString()),
      });
    } catch (error) {
      console.error('Error sending verification email:', error);
    }
  }

  async sendNewDeviceLoginNotification(
    email: string,
    deviceName: string,
    ipAddress: string | undefined,
    timestamp: string,
  ): Promise<void> {
    try {
      const templatePath = path.join(
        './mailing',
        'templates',
        'new-device-login.html',
      );
      let html: string;

      // Check if template exists, otherwise use a simple fallback
      if (fs.existsSync(templatePath)) {
        html = fs.readFileSync(templatePath, 'utf-8');
      } else {
        html = this.getDefaultNewDeviceTemplate();
      }

      html = html
        .replaceAll('{{deviceName}}', deviceName)
        .replaceAll('{{ipAddress}}', ipAddress || 'Unknown')
        .replaceAll('{{timestamp}}', timestamp)
        .replaceAll(
          '{{appUrl}}',
          process.env.FRONTEND_URL || 'https://localhost:3000',
        );

      await this.mailer.sendMail({
        to: email,
        subject: `New login to your SnippetVault account - ${deviceName}`,
        html,
      });
    } catch (error) {
      console.error('Error sending new device login notification:', error);
    }
  }

  private getDefaultNewDeviceTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4f46e5; color: white; padding: 20px; border-radius: 5px; }
            .content { padding: 20px 0; }
            .footer { color: #666; font-size: 12px; padding-top: 20px; border-top: 1px solid #ddd; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Login Detected</h1>
            </div>
            <div class="content">
              <p>A new device has logged into your SnippetVault account.</p>
              <p><strong>Device:</strong> {{deviceName}}</p>
              <p><strong>IP Address:</strong> {{ipAddress}}</p>
              <p><strong>Time:</strong> {{timestamp}}</p>
              <p>If this wasn't you, you can manage your active sessions in your account settings.</p>
            </div>
            <div class="footer">
              <p>SnippetVault Security</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}
