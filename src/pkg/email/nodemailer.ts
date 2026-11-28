import { createTransport, type Transporter } from "nodemailer";

export interface INodemailerConfig {
  host?: string;
  port?: number;
  secure?: boolean;
  user: string;
  pass: string;
  fromEmail: string;
}

export class NodemailerProvider {
  private readonly client: Transporter;
  private readonly fromEmail: string;

  constructor(config: INodemailerConfig) {
    const port = config.port ?? 587;

    this.client = createTransport({
      host: config.host ?? "smtp.gmail.com",
      port,
      secure: config.secure ?? port === 465,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });

    this.fromEmail = config.fromEmail;
  }

  async sendEmail(email: string, subject: string, html: string): Promise<void> {
    await this.client.sendMail({
      from: this.fromEmail,
      to: email,
      subject,
      html,
    });
  }
}