const axios = require("axios");

async function makeCall() {

  try {
    const response = await axios.post(
      "https://api.bolna.ai/call",
      {
        agent_id: process.env.AGENT_ID,
        recipient_phone_number: process.env.RECIPIENT_PHONE_NUMBER,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.AUTH_SECRET}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(response.data);
  } catch (error) {
    console.error(error.response?.data || error.message);
  }
}

makeCall();
