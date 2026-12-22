
const express = require('express');

function startStatusServer(client) {
  const app = express();
  const PORT = process.env.PORT || 3000;

  const startedAt = Date.now();

  app.use(express.static('public'));

  // Render Health Check
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy'
    });
  });

  // Bot Status API
  app.get('/api/status', (req, res) => {
    const online = client.isReady();

    res.json({
      website: 'online',
      bot: online ? 'online' : 'offline',
      connection: online ? 'connected' : 'disconnected',
      botName: client.user?.tag || 'Connecting...',
      guilds: online ? client.guilds.cache.size : 0,
      ping: online ? client.ws.ping : null,
      uptime: Math.floor((Date.now() - startedAt) / 1000),
      lastReady: client.readyAt
        ? client.readyAt.toISOString()
        : null,
      checkedAt: new Date().toISOString()
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Status] Website running on port ${PORT}`);
  });
}

module.exports = startStatusServer;
