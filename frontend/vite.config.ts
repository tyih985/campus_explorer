import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	// "" prefix: also read non-VITE_ vars such as API_PROXY_TARGET (set to http://backend:4321 by compose.yaml).
	const env = loadEnv(mode, ".", "");

	return {
		plugins: [react()],
		server: {
			host: true,
			port: 5173,
			proxy: {
				// Mirrors nginx in prod: /api/query -> <backend>/query
				"/api": {
					target: env.API_PROXY_TARGET || "http://localhost:4321",
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/api/, ""),
				},
			},
		},
	};
});
