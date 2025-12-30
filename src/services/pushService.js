// Service gửi VoIP push qua APNs (REAL, không mock)
const apn = require('apn');
const path = require('path');
const fs = require('fs');
const tokenStorage = require('./tokenStorage');

// Khởi tạo APNs Provider (fail-fast nếu config sai)
let apnProvider = null;

function initializeApnProvider() {
  if (apnProvider) {
    return apnProvider;
  }

  const {
    APNS_KEY_PATH,
    APNS_KEY_ID,
    APNS_TEAM_ID,
    APNS_BUNDLE_ID,
    APNS_PRODUCTION
  } = process.env;

  if (!APNS_KEY_PATH || !APNS_KEY_ID || !APNS_TEAM_ID || !APNS_BUNDLE_ID) {
    throw new Error(
      '[APNs] Missing APNs environment variables. Required: APNS_KEY_PATH, APNS_KEY_ID, APNS_TEAM_ID, APNS_BUNDLE_ID'
    );
  }

  // Kiểm tra file key tồn tại
  const fullKeyPath = path.isAbsolute(APNS_KEY_PATH)
    ? APNS_KEY_PATH
    : path.join(process.cwd(), APNS_KEY_PATH);

  if (!fs.existsSync(fullKeyPath)) {
    throw new Error(`[APNs] Key file not found: ${fullKeyPath}`);
  }

  const production =
    APNS_PRODUCTION === 'true' || process.env.NODE_ENV === 'production';

  apnProvider = new apn.Provider({
    token: {
      key: fullKeyPath,
      keyId: APNS_KEY_ID,
      teamId: APNS_TEAM_ID
    },
    production
  });

  console.log('✅ [APNs] Provider initialized (REAL)');
  console.log(`   Topic / Bundle ID: ${APNS_BUNDLE_ID}`);
  console.log(`   Environment: ${production ? 'PRODUCTION' : 'SANDBOX'}`);

  return apnProvider;
}

// Khởi tạo provider ngay khi load module để fail-fast nếu config sai
initializeApnProvider();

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

      // Tạo VoIP push notification
      const note = new apn.Notification();

      // Topic phải là <bundleId>.voip, ví dụ: com.viags.eoffice.voip
      note.topic = process.env.APNS_BUNDLE_ID;
      note.pushType = 'voip';
      note.priority = 10;
      note.expiry = Math.floor(Date.now() / 1000) + 3600; // 1 hour

      // Payload CHUẨN cho VoIP PushKit
      note.payload = {
        aps: {
          'content-available': 1
        },
        callUUID,
        fromUserId
      };

      console.log('📤 [APNs] Sending VoIP push');
      console.log(`   To user: ${toUserId}`);
      console.log(`   Token: ${voipToken.substring(0, 20)}...`);
      console.log(`   From user: ${fromUserId}`);
      console.log(`   CallUUID: ${callUUID}`);
      console.log(`   Topic: ${note.topic}`);
      console.log(`   PushType: ${note.pushType}`);

      // Gửi push
      const result = await apnProvider.send(note, voipToken);

      // Kiểm tra kết quả
      if (result.failed && result.failed.length > 0) {
        console.error('❌ [APNs] Push failed', result.failed);
        const failure = result.failed[0];
        return {
          success: false,
          error: failure.response || failure.error || 'Failed to send VoIP push',
          apnsError: failure
        };
      }

      console.log('📤 [APNs] VoIP push sent SUCCESSFULLY');
      return {
        success: true,
        message: `VoIP push sent to ${toUserId}`,
        apnsResult: result
      };
    } catch (error) {
      console.error('❌ Error sending VoIP push:', error);
      console.error('   Stack:', error.stack);
      return {
        success: false,
        error: error.message
      };
    }
  }
};

module.exports = pushService;


