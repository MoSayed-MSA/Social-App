import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    auth: {
        user: env.nodemailer.user,
        pass: env.nodemailer.pass
    }
});

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
    await transporter.sendMail({
        from: `"Verify your email" <${env.nodemailer.user}>`,
        to,
        subject,
        html
    });
}
