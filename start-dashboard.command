#!/bin/zsh
# Double-click để khởi động Dashboard
cd "$(dirname "$0")" || exit 1
source ~/.zshrc >/dev/null 2>&1   # nạp nvm/node
npm run dashboard:start
echo; echo "Nhấn phím bất kỳ để đóng..."; read -k 1
