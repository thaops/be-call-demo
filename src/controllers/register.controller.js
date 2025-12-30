// Controller xử lý đăng ký thiết bị
const tokenStorage = require('../services/tokenStorage');

const registerController = {
  // POST /register
  // Đăng ký userId với voipToken
  register: (req, res) => {
    try {
      console.log('\n📝 REGISTER API - Processing registration request');
      const { userId, voipToken } = req.body;

      // Validation chi tiết
      if (!userId) {
        console.log('❌ Validation failed: userId is missing');
        return res.status(400).json({
          ok: false,
          error: 'User ID not found',
          message: 'userId is required in request body'
        });
      }

      if (typeof userId !== 'string' || userId.trim() === '') {
        console.log('❌ Validation failed: userId is invalid');
        return res.status(400).json({
          ok: false,
          error: 'User ID not found',
          message: 'userId must be a non-empty string'
        });
      }

      if (!voipToken) {
        console.log('❌ Validation failed: voipToken is missing');
        return res.status(400).json({
          ok: false,
          error: 'voipToken is required',
          message: 'voipToken is required in request body'
        });
      }

      if (typeof voipToken !== 'string' || voipToken.trim() === '') {
        console.log('❌ Validation failed: voipToken is invalid');
        return res.status(400).json({
          ok: false,
          error: 'voipToken is invalid',
          message: 'voipToken must be a non-empty string'
        });
      }

      // Trim whitespace
      const trimmedUserId = userId.trim();
      const trimmedVoipToken = voipToken.trim();

      console.log(`📝 Registration details:`);
      console.log(`   UserId: ${trimmedUserId}`);
      console.log(`   VoipToken: ${trimmedVoipToken.substring(0, 20)}...`);

      // Lưu vào RAM (Map)
      const saveResult = tokenStorage.saveToken(trimmedUserId, trimmedVoipToken);

      if (!saveResult) {
        console.log(`❌ Failed to save token`);
        return res.status(500).json({
          ok: false,
          error: 'Failed to save token'
        });
      }

      console.log(`✅ Successfully registered VoIP token for userId: ${trimmedUserId}`);

      // Response
      res.json({
        ok: true,
        message: 'VoIP token registered successfully',
        userId: trimmedUserId
      });
    } catch (error) {
      console.error('❌ Register error:', error);
      console.error('   Stack:', error.stack);
      res.status(500).json({
        ok: false,
        error: 'Internal server error',
        message: error.message
      });
    }
  }
};

module.exports = registerController;

