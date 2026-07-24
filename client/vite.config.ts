import { defineConfig } from "vitest/config";

export default defineConfig({
  // 相对路径，方便把 dist 打包发给朋友用本地静态服务器打开
  base: "./",
  server: {
    port: 5173,
    open: false,
  },
  test: {
    environment: "node",
  },
});
