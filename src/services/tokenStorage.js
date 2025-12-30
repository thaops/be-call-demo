// Lưu trữ userId -> voipToken trong RAM (Map)
// Không dùng DB, chỉ lưu trong memory

const tokenMap = new Map();

const tokenStorage = {
  // Lưu token cho userId
  saveToken(userId, voipToken) {
    if (!userId || !voipToken) {
      console.error('❌ Cannot save token: userId or voipToken is missing');
      return false;
    }
    tokenMap.set(userId, voipToken);
    console.log(`✅ Token saved for userId: ${userId}`);
    console.log(`   Total registered users: ${tokenMap.size}`);
    return true;
  },

  // Lấy token của userId
  getToken(userId) {
    return tokenMap.get(userId);
  },

  // Xóa token của userId
  removeToken(userId) {
    return tokenMap.delete(userId);
  },

  // Kiểm tra userId có token không
  hasToken(userId) {
    return tokenMap.has(userId);
  },

  // Lấy tất cả tokens (để debug)
  getAllTokens() {
    return Object.fromEntries(tokenMap);
  }
};

module.exports = tokenStorage;

