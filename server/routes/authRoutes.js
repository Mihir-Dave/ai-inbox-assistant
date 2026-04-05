const express = require('express')
const router = express.Router();
const authController = require('../controllers/authController')

//Register a new user
router.post('/register', authController.registerUser);

//login a user
router.post('/login', authController.login);

//verify OTP
router.post('/verify-otp', authController.verifyOTP);

module.exports = router;