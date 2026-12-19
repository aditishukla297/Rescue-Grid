const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');

// Serve tracker reads through the frontend origin, including behind HTTPS.
const trackerProxy = {
  '/api/device/latest': {
    target: process.env.DEVICE_API_PROXY_TARGET || 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
};

module.exports = defineConfig({
  plugins: [react()],
  server: { proxy: trackerProxy },
  preview: {
    host: '0.0.0.0',
    allowedHosts: ['rescuegrid.nirikshak.site'],
    proxy: trackerProxy,
  },
});
