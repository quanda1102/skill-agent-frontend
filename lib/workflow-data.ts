export interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  timestamp: number;
}

export const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Chào mừng đến với AI-Native Workflow Engine! Mô tả cảnh báo bạn muốn xử lý.\n\nVí dụ:\n- **Node high memory**: \"Xử lý cảnh báo node high memory usage\"\n- **CPU load**: \"Xử lý cảnh báo node high CPU load\"\n- **BTS RSSI**: \"Giám sát BTS_042 RSSI\"\n\nSau khi workflow được tạo, gõ **confirm** để thực thi.",
  timestamp: Date.now(),
};
