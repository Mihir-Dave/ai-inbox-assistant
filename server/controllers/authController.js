const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const jwt = require("jsonwebtoken");


// REGISTER

exports.registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password)
            return res.status(400).json({ message: "All fields are required" });

        if (password.length < 6)
            return res.status(400).json({ message: 'Password must be at least 6 characters' });

        if (!/\S+@\S+\.\S+/.test(email))
            return res.status(400).json({ message: 'Invalid email format' });

        const existingUser = await User.findOne({ email });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpirey = new Date(Date.now() + 10 * 60 * 1000);

        let user;
        if (existingUser) {
            if (existingUser.isVerified) {
                return res.status(400).json({ message: 'Email already in use' });
            }
            // User exists but is not verified, update their OTP and password
            existingUser.name = username;
            existingUser.password = password;
            existingUser.otp = otp;
            existingUser.otpExpirey = otpExpirey;
            await existingUser.save();
            user = existingUser;
        } else {
            user = await User.create({ name: username, email, password, otp, otpExpirey });
        }

        // Send OTP email BEFORE responding
        // (so if email fails, we can still warn the user)
        try {
            await sendEmail({
                email: email,
                subject: 'Your OTP code for AI COLD MAIL GENERATOR',
                message: `Your OTP code is ${otp}. It is valid for 10 minutes only.`

            });
        } catch (emailError) {
            console.log('Error Sending OTP:', emailError.message);
        }

        res.status(201).json({
            message: 'User registered. Please verify your email with the OTP sent.',
            userId: user._id
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};


// VERIFY OTP

exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        // 1. Basic validation
        if (!email || !otp)
            return res.status(400).json({ message: 'Email and OTP are required' });

        // 2. Find user by email
        const user = await User.findOne({ email });
        if (!user)
            return res.status(404).json({ message: 'User not found' });

        // 3. Already verified? No need to verify again
        if (user.isVerified)
            return res.status(400).json({ message: 'User already verified' });

        // 4. Does OTP match?
        if (user.otp !== otp)
            return res.status(400).json({ message: 'Invalid OTP' });

        // 5. Is OTP expired? (otpExpirey was set to 10 mins from register time)
        if (user.otpExpirey < new Date())
            return res.status(400).json({ message: 'OTP has expired. Please register again.' });

        // 6. All checks passed — mark user as verified, clear OTP
        user.isVerified = true;
        user.otp = undefined;        // delete OTP from DB, no longer needed
        user.otpExpirey = undefined;
        await user.save();           // save() updates existing doc, create() makes new one

        res.status(200).json({ message: 'Email verified! You can now login.' });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};


// LOGIN

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user)
            return res.status(400).json({ message: "Invalid credentials" });

        // NEW CHECK — don't let unverified users login
        if (!user.isVerified)
            return res.status(400).json({ message: 'Please verify your email first' });

        const isMatch = await user.comparePassword(password);
        if (!isMatch)
            return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                email: user.email,
                name: user.name
            }
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

