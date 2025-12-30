// Controller xử lý khi user bấm nút gọi
const pushService = require('../services/pushService');

const callController = {
  // POST /call
  // Gửi VoIP push cho người nhận
  call: async (req, res) => {
    try {
      console.log('\n📞 CALL API - Processing call request');
      const { fromUserId, toUserId, callUUID } = req.body;

      // Validation đơn giản
      if (!fromUserId || !toUserId || !callUUID) {
        console.log('❌ Validation failed: Missing required fields');
        console.log(`   fromUserId: ${fromUserId ? '✓' : '✗'}`);
        console.log(`   toUserId: ${toUserId ? '✓' : '✗'}`);
        console.log(`   callUUID: ${callUUID ? '✓' : '✗'}`);
        return res.status(400).json({
          ok: false,
          error: 'fromUserId, toUserId, and callUUID are required'
        });
      }

      console.log(`📞 Call details:`);
      console.log(`   From: ${fromUserId}`);
      console.log(`   To: ${toUserId}`);
      console.log(`   CallUUID: ${callUUID}`);

      // Gửi VoIP push cho người nhận
      console.log(`📤 Sending VoIP push to ${toUserId}...`);
      const pushResult = await pushService.sendVoipPush(toUserId, fromUserId, callUUID);

      if (!pushResult.success) {
        console.log(`❌ Failed to send VoIP push: ${pushResult.error}`);
        return res.status(404).json({
          ok: false,
          error: pushResult.error
        });
      }

      console.log(`✅ Call request processed successfully`);
      // Response thành công
      res.json({
        ok: true,
        message: `VoIP push sent to ${toUserId}`
      });
    } catch (error) {
      console.error('❌ Call API error:', error);
      console.error('   Stack:', error.stack);
      res.status(500).json({
        ok: false,
        error: error.message
      });
    }
  }
};

module.exports = callController;

