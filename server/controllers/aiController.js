const axios = require('axios');

exports.generateEmail = async (req, res) => {
    try {
        // user gives us from the frontend form
        const { recipientName, recipientRole, companyName, purpose, senderName } = req.body;

        if (!recipientName || !companyName || !purpose) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Building the prompt 
        const prompt = `Write a professional cold email with the following details:
- Recipient Name: ${recipientName}
- Recipient Role: ${recipientRole}
- Company: ${companyName}
- Purpose: ${purpose}
- Sender Name: ${senderName}

The email should be concise, professional, and have a clear call to action.
Return only the email content, no extra explanation.`;

        // Call Groq API 
        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: 'llama-3.1-8b-instant', // model 
                messages: [
                    { role: 'user', content: prompt }
                ],
                max_tokens: 500
            },
            {
                headers: {
                    'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Extract the generated email from response
        const generatedEmail = response.data.choices[0].message.content;

        res.status(200).json({ email: generatedEmail });

    } catch (error) {
        console.error('Groq API error:', error.response?.data || error.message);
        res.status(500).json({ message: 'Failed to generate email', error: error.message });
    }
};