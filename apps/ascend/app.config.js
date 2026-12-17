// Only the embedded demo is served under /app. Normal Expo runs use app.json unchanged.
module.exports = ({ config }) =>
  process.env.EMBEDDED_DEMO === '1'
    ? { ...config, experiments: { ...config.experiments, baseUrl: '/app' } }
    : config
