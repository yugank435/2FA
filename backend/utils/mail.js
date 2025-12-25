const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendOtpMail = async (email, otp) => {

  try{
  await transporter.sendMail({
    to: email,
    subject: "OTP Code",
    text: `Your one-time verification code is ${otp}. This code will expire in 5 minutes.`

  });}catch(e){
    console.log("Mail send error : ",e);
  }
};

module.exports = {sendOtpMail}
