const nextTranslate = require('next-translate');

module.exports = {
  images: {
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    domains: ['localhost', 'theravado.com', 'images.theravado.com', 'res.cloudinary.com', 'images.unsplash.com', 'i.imgur.com', 'upload.wikimedia.org'],
  },
  env: {
    SENDGRID_API_KEY: process.env.SENDGRID_API_KEY,
    RECAPTCHA_SECRET_KEY: process.env.RECAPTCHA_SECRET_KEY,
    SENDGRID_MAIL_RECEIVER: process.env.SENDGRID_MAIL_RECEIVER,
    SENDGRID_MAIL_SENDER: process.env.SENDGRID_MAIL_SENDER,

    JWT_SECRET: process.env.JWT_SECRET,
    API_BASE_URL: process.env.API_BASE_URL,

    NEXT_PUBLIC_R2_PUBLIC_URL: process.env.R2_PUBLIC_URL,

    DATABASE_URL: process.env.DATABASE_URL,
    DATABASE_HOST: process.env.DATABASE_HOST,
    DATABASE_PORT: process.env.DATABASE_PORT,
    DATABASE_USER: process.env.DATABASE_USER,
    DATABASE_PASSWORD: process.env.DATABASE_PASSWORD,
    DATABASE_NAME: process.env.DATABASE_NAME,
  },
  ...nextTranslate(),
};
