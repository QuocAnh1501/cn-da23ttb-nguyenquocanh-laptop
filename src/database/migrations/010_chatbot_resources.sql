
-- Lưu danh sách laptop được AI giới thiệu
-- cùng với từng tin nhắn trong lịch sử chatbot.

ALTER TABLE chat_messages
ADD COLUMN IF NOT EXISTS resources_json JSON NULL;
