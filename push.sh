#!/bin/bash

# Script để push code lên GitHub
echo "🚀 Đang push code lên GitHub..."

# Kiểm tra xem đã có remote chưa
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "❌ Chưa có remote origin. Đang thêm..."
    git remote add origin https://github.com/thaops/be-call-demo.git
fi

# Push code
git push -u origin main

if [ $? -eq 0 ]; then
    echo "✅ Push thành công!"
else
    echo "❌ Push thất bại. Vui lòng kiểm tra:"
    echo "   1. Đã đăng nhập GitHub chưa?"
    echo "   2. Có quyền truy cập repository không?"
    echo ""
    echo "💡 Nếu cần, tạo Personal Access Token tại:"
    echo "   https://github.com/settings/tokens"
fi

