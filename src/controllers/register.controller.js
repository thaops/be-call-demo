// Controller xử lý đăng ký thiết bị
const tokenStorage = require('../services/tokenStorage');

const registerController = {
  // POST /register
  // Đăng ký userId với voipToken
  register: (req, res) => {
    try {
      const { userId, voipToken } = req.body;

      // Validation đơn giản
      if (!userId || !voipToken) {
        return res.status(400).json({
          ok: false,
          error: 'userId and voipToken are required'
        });
      }

      // Lưu vào RAM (Map)
      tokenStorage.saveToken(userId, voipToken);

      // Response
      res.json({
        ok: true
      });
    } catch (error) {
      console.error('❌ Register error:', error);
      res.status(500).json({
        ok: false,
        error: error.message
      });
    }
  }
};

module.exports = registerController;

