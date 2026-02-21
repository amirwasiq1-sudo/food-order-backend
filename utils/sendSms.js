import axios from "axios";

export const sendOtpSms = async (phone, otp) => {
  try {
    const message = `Your order OTP is ${otp}`;

    await axios.get(process.env.SMS_API_URL, {
      params: {
        username: process.env.SMS_USERNAME,
        password: process.env.SMS_PASSWORD,
        to: phone.replace(/^0/, "92"), // 03xx → 92xxx
        message,
        sender: process.env.SMS_SENDER,
      },
    });

    console.log("OTP sent to:", phone);
  } catch (error) {
    console.error("SMS error:", error.message);
    throw new Error("Failed to send OTP");
  }
};
