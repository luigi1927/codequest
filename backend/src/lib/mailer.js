import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 587),
  secure: String(process.env.SMTP_SECURE ?? 'false') === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendRecoveryEmail(email, code) {
  const from = process.env.SMTP_FROM ?? 'CodeQuest <no-reply@codequest.local>';

  await transporter.sendMail({
    from,
    to: email,
    subject: 'Recuperación de contraseña · CodeQuest',
    html: `
      <div style="font-family: Arial, sans-serif; background:#0b1022; padding:24px; color:#e2e8f0;">
        <div style="max-width:560px; margin:0 auto; background:#121a2d; border:1px solid #312e81; border-radius:18px; padding:28px;">
          <h2 style="margin:0 0 12px; color:#8b5cf6;">CodeQuest</h2>
          <p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#dfe7ff;">
            Has solicitado recuperar tu contraseña.
          </p>
          <div style="background:#1f2937; border-radius:12px; padding:18px; text-align:center; margin:20px 0; border:1px solid #374151;">
            <p style="margin:0 0 8px; color:#cbd5e1; font-size:12px; letter-spacing:1px; text-transform:uppercase;">Código de verificación</p>
            <strong style="font-size:32px; letter-spacing:4px; color:#f8fafc;">${code}</strong>
          </div>
          <p style="margin:0; font-size:14px; color:#cbd5e1; line-height:1.6;">
            Introduce este código en la pantalla de recuperación para restablecer tu contraseña. Este código expira en 15 minutos.
          </p>
        </div>
      </div>
    `,
    text: `CodeQuest - Recuperación de contraseña\n\nTu código es: ${code}\n\nIntroduce este código en la pantalla de recuperación. Expira en 15 minutos.`,
  });
}
