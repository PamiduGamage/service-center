import nodemailer from 'nodemailer';

const mailHost = process.env.EMAIL_HOST;
const mailPort = Number(process.env.EMAIL_PORT) || 587;
const mailUser = process.env.EMAIL_USER;
const mailPass = process.env.EMAIL_PASSWORD;
const mailSecure = process.env.EMAIL_SECURE === 'true';
const defaultFrom = process.env.EMAIL_FROM || `no-reply@${process.env.EMAIL_HOST || 'vehicleservice.app'}`;

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!mailHost || !mailUser || !mailPass) return null;

  transporter = nodemailer.createTransport({
    host: mailHost,
    port: mailPort,
    secure: mailSecure,
    auth: {
      user: mailUser,
      pass: mailPass,
    },
  });

  return transporter;
};

export const sendEmail = async ({ to, subject, text, html }) => {
  const mailer = getTransporter();
  if (!mailer) {
    console.warn('Email configuration missing; skipping sendEmail.');
    return;
  }

  await mailer.sendMail({
    from: defaultFrom,
    to,
    subject,
    text,
    html,
  });
};
