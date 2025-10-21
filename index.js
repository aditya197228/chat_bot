const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors()); // This allows any website to call your new API

// These are your secrets, which you will set in Render's "Environment Variables"
const BOTPRESS_API_KEY = process.env.BOTPRESS_API_KEY;
const BOTPRESS_BOT_ID = process.env.BOTPRESS_BOT_ID;

// === THIS IS THE CORRECTED LINE ===
// It now builds the correct URL using your Bot ID
const BOTPRESS_API_URL = `https://api.botpress.cloud/v1/bots/${BOTPRESS_BOT_ID}/messages`;

// This is your new public API endpoint (e.g., https://your-name.onrender.com/ask)
app.post('/ask', async (req, res) => {
  try {
    const userMessage = req.body.message;
    
    // Use a unique ID for the user, e.g., from their session or a random string
    const userId = req.body.userId || 'public-user-123'; 

    if (!userMessage) {
      return res.status(400).json({ error: '"message" is required' });
    }

    // Call the REAL Botpress API from your server, using your SECRET keys
    const botpressResponse = await axios.post(
      BOTPRESS_API_URL, // This is now the correct URL
      {
        "channel": "web",
        "type": "text",
        "payload": { "text": userMessage },
        "userId": userId
      },
      {
        headers: {
          'Authorization': `Bearer ${BOTPRESS_API_KEY}`,
          // The 'x-bot-id' header is not needed for this endpoint
          'Content-Type': 'application/json'
        }
      }
    );

    // Send the Botpress response back to your public user
    res.json(botpressResponse.data);

  } catch (error) {
    console.error("Error calling Botpress:", error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Failed to talk to the bot' });
  }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Bot proxy server running on port ${PORT}`);
});
