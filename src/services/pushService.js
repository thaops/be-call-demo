// Service gửi VoIP push qua APNs
// Hiện tại chỉ mock, sau này sẽ tích hợp APNs thật

const tokenStorage = require('./tokenStorage');

const pushService = {
  // Gửi VoIP push cho người nhận
  async sendVoipPush(toUserId, fromUserId, callUUID) {
    try {
      // Lấy voipToken của người nhận
      const voipToken = tokenStorage.getToken(toUserId);

      if (!voipToken) {
        console.log(`❌ No token found for userId: ${toUserId}`);
        return {
          success: false,
          error: `User ${toUserId} not registered`
        };
      }

      // TODO: Gửi VoIP push qua APNs
      // Hiện tại chỉ log để demo
      console.log(`📱 Sending VoIP push:`);
      console.log(`   To: ${toUserId} (token: ${voipToken})`);
      console.log(`   From: ${fromUserId}`);
      console.log(`   CallUUID: ${callUUID}`);

      // Mock: Giả lập gửi push thành công
      // Trong thực tế sẽ gọi APNs API ở đây
      // await apns.send(voipToken, {
      //   aps: {
      //     'content-available': 1,
      //     'sound': 'default'
      //   },
      //   callUUID,
      //   fromUserId
      // });

      return {
        success: true,
        message: `VoIP push sent to ${toUserId}`
      };
    } catch (error) {
      console.error('❌ Error sending VoIP push:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
};

module.exports = pushService;

