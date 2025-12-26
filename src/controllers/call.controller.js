// Controller xử lý khi user bấm nút gọi
const pushService = require('../services/pushService');

const callController = {
  // POST /call
  // Gửi VoIP push cho người nhận
  call: async (req, res) => {
    try {
      const { fromUserId, toUserId, callUUID } = req.body;

      // Validation đơn giản
      if (!fromUserId || !toUserId || !callUUID) {
        return res.status(400).json({
          ok: false,
          error: 'fromUserId, toUserId, and callUUID are required'
        });
      }

      // Gửi VoIP push cho người nhận
      const pushResult = await pushService.sendVoipPush(toUserId, fromUserId, callUUID);

      if (!pushResult.success) {
        return res.status(404).json({
          ok: false,
          error: pushResult.error
        });
      }

      // Response thành công
      res.json({
        ok: true
      });
    } catch (error) {
      console.error('❌ Call error:', error);
      res.status(500).json({
        ok: false,
        error: error.message
      });
    }
  }
};

module.exports = callController;

