const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom logging middleware cho tất cả API routes
app.use((req, res, next) => {
  const startTime = Date.now();
  const originalJson = res.json;
  const originalSend = res.send;
  const originalStatus = res.status;
  let statusCode = 200;
  let responseBody = null;

  // Override res.status để capture status code
  res.status = function(code) {
    statusCode = code;
    return originalStatus.apply(this, arguments);
  };

  // Helper function để log request và response
  const logRequestResponse = (body) => {
    const duration = Date.now() - startTime;
    
    // Log request
    console.log('\n📥 API REQUEST');
    console.log('───────────────────────────────────────────────');
    console.log(`⏰ ${new Date().toISOString()}`);
    console.log(`🔹 Method: ${req.method}`);
    console.log(`🔹 Path: ${req.path}`);
    console.log(`🔹 IP: ${req.ip || req.connection.remoteAddress || 'unknown'}`);
    
    if (req.body && Object.keys(req.body).length > 0) {
      console.log(`🔹 Body:`, JSON.stringify(req.body, null, 2));
    }
    
    if (req.query && Object.keys(req.query).length > 0) {
      console.log(`🔹 Query:`, JSON.stringify(req.query, null, 2));
    }
    
    // Log response
    console.log('───────────────────────────────────────────────');
    console.log('📤 API RESPONSE');
    console.log('───────────────────────────────────────────────');
    const statusIcon = statusCode >= 400 ? '❌' : statusCode >= 300 ? '⚠️' : '✅';
    console.log(`🔹 Status: ${statusCode} ${statusIcon}`);
    console.log(`🔹 Duration: ${duration}ms`);
    
    if (body) {
      try {
        const bodyStr = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
        console.log(`🔹 Response:`, bodyStr);
      } catch (e) {
        console.log(`🔹 Response: [Unable to stringify]`);
      }
    }
    console.log('───────────────────────────────────────────────\n');
  };

  // Override res.json để log response
  res.json = function(body) {
    responseBody = body;
    logRequestResponse(body);
    return originalJson.call(this, body);
  };

  // Override res.send để log response (cho các trường hợp không dùng json)
  res.send = function(body) {
    if (!responseBody) {
      responseBody = body;
      logRequestResponse(body);
    }
    return originalSend.call(this, body);
  };

  next();
});

app.use(morgan('dev'));

// Routes
app.get('/', (req, res) => {
  console.log('\n🏠 ROOT API - Health check');
  res.json({
    message: 'Backend Call Demo API',
    version: '1.0.0',
    status: 'running'
  });
});

app.get('/health', (req, res) => {
  console.log('\n💚 HEALTH CHECK API');
  const healthData = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  };
  console.log(`   Status: ${healthData.status}`);
  console.log(`   Uptime: ${Math.floor(healthData.uptime)}s`);
  res.json(healthData);
});

// API Routes
app.use('/', require('./routes'));

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found'
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 SERVER STARTED');
  console.log('='.repeat(60));
  console.log(`📍 Port: ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📍 Time: ${new Date().toISOString()}`);
  
  // Log APNs configuration status
  console.log('\n📱 APNs Configuration:');
  const apnsConfig = {
    keyPath: process.env.APNS_KEY_PATH || 'Not set',
    keyId: process.env.APNS_KEY_ID || 'Not set',
    teamId: process.env.APNS_TEAM_ID || 'Not set',
    bundleId: process.env.APNS_BUNDLE_ID || process.env.BUNDLE_ID || 'Not set',
    production: process.env.APNS_PRODUCTION === 'true' || process.env.NODE_ENV === 'production'
  };
  
  const hasAllConfig = apnsConfig.keyPath !== 'Not set' && 
                       apnsConfig.keyId !== 'Not set' && 
                       apnsConfig.teamId !== 'Not set' && 
                       apnsConfig.bundleId !== 'Not set';
  
  console.log(`   Key Path: ${apnsConfig.keyPath}`);
  console.log(`   Key ID: ${apnsConfig.keyId}`);
  console.log(`   Team ID: ${apnsConfig.teamId}`);
  console.log(`   Bundle ID: ${apnsConfig.bundleId}`);
  console.log(`   Production: ${apnsConfig.production ? 'Yes' : 'No (Sandbox)'}`);
  console.log(`   Status: ${hasAllConfig ? '✅ Configured' : '⚠️ Not configured (will use mock mode)'}`);
  
  console.log('\n📋 Available Endpoints:');
  console.log('   GET  /              - API info');
  console.log('   GET  /health        - Health check');
  console.log('   POST /register      - Register VoIP token');
  console.log('   POST /call          - Send VoIP push');
  console.log('   GET  /debug/tokens  - Debug: View all tokens');
  console.log('='.repeat(60) + '\n');
});

