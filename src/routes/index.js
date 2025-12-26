// Routes chính
const express = require('express');
const router = express.Router();
const registerController = require('../controllers/register.controller');
const callController = require('../controllers/call.controller');

// POST /register - Đăng ký thiết bị
router.post('/register', registerController.register);

// POST /call - Gửi VoIP push khi user bấm gọi
router.post('/call', callController.call);

module.exports = router;

