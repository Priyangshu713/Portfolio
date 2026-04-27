import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Read credentials from Env Vars
    const user = process.env.VITE_EMAIL_USER || process.env.EMAIL_USER;
    const pass = process.env.VITE_EMAIL_PASS || process.env.EMAIL_PASS;

    if (!user || !pass) {
      console.error('Email credentials missing from environment variables');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    // Create the transporter using your Gmail account
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
    });

    // Setup the email data
    const mailOptions = {
      from: `"${name} (Portfolio)" <${user}>`,
      to: user, // Send to yourself
      replyTo: email, // If you hit "Reply", it replies to the client
      subject: `New Message from ${name} on your Portfolio!`,
      html: `
        <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); border: 1px solid #f0f0f0;">
          <div style="background-color: #4f46e5; padding: 30px 20px; text-align: center;">
            <h2 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px;">New Portfolio Inquiry</h2>
          </div>
          <div style="padding: 40px 30px;">
            <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Sender Details</p>
            <p style="margin: 0 0 25px 0; color: #111827; font-size: 18px; font-weight: 500;">
              ${name} <br>
              <a href="mailto:${email}" style="color: #4f46e5; text-decoration: none; font-size: 15px; font-weight: 400;">${email}</a>
            </p>

            <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Subject</p>
            <p style="margin: 0 0 30px 0; color: #111827; font-size: 16px;">${subject || 'No Subject given'}</p>

            <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Message</p>
            <div style="background-color: #f9fafb; border-left: 4px solid #4f46e5; padding: 20px; border-radius: 0 8px 8px 0; margin-bottom: 40px;">
              <p style="margin: 0; color: #374151; font-size: 16px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
            </div>

            <div style="text-align: center;">
              <a href="https://priyangshudutta.qzz.io/admin/messages" style="display: inline-block; background-color: #111827; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">Access Dashboard</a>
            </div>
          </div>
          <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #f0f0f0;">
            <p style="margin: 0; color: #9ca3af; font-size: 13px;">Securely delivered via your Portfolio Serverless API.</p>
          </div>
        </div>
      `,
    };

    // Send the email
    await transporter.sendMail(mailOptions);

    return res.status(200).json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('Error sending email via nodemailer:', error);
    return res.status(500).json({ error: 'Failed to send email' });
  }
}
