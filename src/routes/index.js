// Routes chính
const express = require('express');
const router = express.Router();
const registerController = require('../controllers/register.controller');
const callController = require('../controllers/call.controller');
const tokenStorage = require('../services/tokenStorage');

// POST /register - Đăng ký thiết bị
router.post('/register', registerController.register);

// POST /call - Gửi VoIP push khi user bấm gọi
router.post('/call', callController.call);

// GET /debug/tokens - Debug: Xem tất cả tokens đã đăng ký
router.get('/debug/tokens', (req, res) => {
  console.log('\n🔍 DEBUG API - Get all registered tokens');
  const tokens = tokenStorage.getAllTokens();
  const tokenCount = Object.keys(tokens).length;
  console.log(`   Total registered users: ${tokenCount}`);
  
  res.json({
    total: tokenCount,
    tokens: tokens,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;

