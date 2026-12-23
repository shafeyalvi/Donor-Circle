const crypto = require('crypto');
const mailer = require('nodemailer').createTransport({
  service: 'gmail',
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
});
const hash = c => crypto.createHmac('sha256', process.env.OTP_SECRET).update(c).digest('hex');

async function sendOtp(user) {
  if (user.otpSentAt && Date.now() - user.otpSentAt < 60000) return;
  const code = String(crypto.randomInt(100000, 1000000));
  Object.assign(user, { otpHash: hash(code), otpExpires: Date.now() + 600000,
    otpSentAt: Date.now(), otpTries: 0 });
  await user.save();
  await mailer.sendMail({ from: `DonorCircle <${process.env.MAIL_USER}>`,
    to: user.email, subject: 'Your verification code',
    text: `Your code is ${code}. It expires in 10 minutes.` });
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
