// Simple proxy for development: route /api/notifications to external API
const { createProxyMiddleware } = require('http-proxy-middleware')

module.exports = function(app){
  app.use('/api/notifications', createProxyMiddleware({
    target: 'http://4.224.186.213/evaluation-service',
    changeOrigin: true,
    pathRewrite: { '^/api/notifications': '/notifications' }
  }))
  app.use('/api/logs', createProxyMiddleware({
    target: 'http://4.224.186.213/evaluation-service',
    changeOrigin: true,
    pathRewrite: { '^/api/logs': '/logs' }
  }))
}
