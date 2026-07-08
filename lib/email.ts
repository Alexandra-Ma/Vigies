import nodemailer from 'nodemailer'

const port = Number(process.env.SMTP_PORT ?? 587)

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port,
  secure: port === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

export async function sendInvitationEmail(
  to: string,
  prenom: string,
  inviteUrl: string,
  kind: 'INVITE' | 'PASSWORD_RESET',
) {
  const subject = kind === 'INVITE'
    ? 'Activez votre compte Vigies'
    : 'Réinitialisez votre mot de passe Vigies'

  const intro = kind === 'INVITE'
    ? 'Un compte Vigies vient d\'être créé pour vous.'
    : 'Une réinitialisation de votre mot de passe Vigies a été demandée.'

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? 'vigies@noreply.fr',
    to,
    subject,
    html: `
      <p>Bonjour ${prenom},</p>
      <p>${intro}</p>
      <p><a href="${inviteUrl}">${subject}</a></p>
      <p>Ce lien expire dans 24h. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.</p>
    `,
  })
}
