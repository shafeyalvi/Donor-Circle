const crypto = require('crypto');
const mailer = require('nodemailer').createTransport({
  service: 'gmail',
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
});
const hash = c => crypto.createHmac('sha256', process.env.OTP_SECRET).update(c).digest('hex');
const safe = s => String(s).replace(/[&<>"]/g, '');

const template = (name, code) => `
<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #ddd;border-radius:12px;text-align:center">
  <h2 style="color:#4f8a55">Donor Circle</h2>
  <h3>Please verify your email, ${safe(name)}</h3>
  <p>Your verification code is:</p>
  <p style="font-size:32px;font-weight:bold;letter-spacing:8px">${code}</p>
  <p>This code is valid for <b>10 minutes</b>.</p>
  <p><b>Please don't share this code with anyone.</b></p>
  <p style="color:#888;font-size:12px">If you didn't register, ignore this email.</p>
  <p>Thanks,<br>The Donor Circle Team</p>
</div>`;

async function sendOtp(user) {
  if (user.otpSentAt && Date.now() - user.otpSentAt < 60000) return;
  const code = String(crypto.randomInt(100000, 1000000));
  Object.assign(user, { otpHash: hash(code), otpExpires: Date.now() + 600000,
    otpSentAt: Date.now(), otpTries: 0 });
  await user.save();
  await mailer.sendMail({
    from: `"Donor Circle" <${process.env.MAIL_USER}>`,
    to: user.email,
    subject: 'Verify your Donor Circle account',
    text: `Your code is ${code}. It expires in 10 minutes.`,
    html: template(user.name, code)
  });
}

async function verifyOtp(User, email, code) {
  const user = await User.findOneAndUpdate(
    { email: String(email), otpTries: { $lt: 5 }, otpExpires: { $gt: new Date() } },
    { $inc: { otpTries: 1 } }, { new: true });
  if (!user || user.otpHash !== hash(String(code))) return false;
  user.isVerified = true;
  user.otpHash = undefined;
  await user.save();
  return true;
}
module.exports = { sendOtp, verifyOtp };
