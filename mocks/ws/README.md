# Live Translation WebSocket Mock Server

This directory contains a mock WebSocket server for developing and testing the live translation feature.

## 🚀 Quick Start

### Prerequisites

- Node.js 14+
- npm or yarn

### Installation

```bash
cd mocks
npm install
```

### Running the Server

```bash
# Start the server
npm start

# Start with auto-reload (development)
npm run dev
```

The server will start on `ws://localhost:8080/live-translation`

## 🧪 Testing

### Run Test Client

```bash
# Run automated tests
npm test

# Or run the test client manually
node test-client.js
```

### Manual Testing

1. Start the server: `npm start`
2. Open your React app and navigate to the live translation page
3. Toggle live translation on/off to see WebSocket connections
4. Check the server console for connection logs

## 📡 WebSocket API

### Connection

- **URL**: `ws://localhost:8080/live-translation`
- **Protocol**: JSON messages

### Message Types

#### Client → Server

```javascript
// Host connection
{
  "type": "host_connected",
  "timestamp": "2024-01-01T12:00:00.000Z"
}

// Attendant connection
{
  "type": "attendant_connected",
  "timestamp": "2024-01-01T12:00:00.000Z"
}

// Translation request
{
  "type": "request_translation",
  "originalText": "Hello world",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

#### Server → Client

```javascript
// Server welcome
{
  "type": "server_welcome",
  "message": "Connected to Live Translation Server",
  "clientId": 1,
  "timestamp": "2024-01-01T12:00:00.000Z"
}

// Translation result
{
  "type": "translation",
  "originalText": "Hello world",
  "translations": {
    "zh-CN": "中文翻译: Hello world",
    "es": "Traducción al español: Hello world",
    "fr": "Traduction en français: Hello world"
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}

// Host status update
{
  "type": "host_status",
  "message": "Host has joined the session",
  "timestamp": "2024-01-01T12:00:00.000Z"
}

// Attendant joined
{
  "type": "attendant_joined",
  "message": "New attendant joined the session",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## 🎯 Features

### Mock Server Features

- ✅ WebSocket connection handling
- ✅ Client type detection (host/attendant)
- ✅ Mock translation generation
- ✅ Automatic simulated translations (every 15 seconds)
- ✅ Client connection tracking
- ✅ Graceful shutdown handling
- ✅ Error handling and logging

### Supported Languages

- 🇨🇳 Chinese (zh-CN)
- 🇪🇸 Spanish (es)
- 🇫🇷 French (fr)
- 🇩🇪 German (de)
- 🇯🇵 Japanese (ja)
- 🇰🇷 Korean (ko)

### Mock Data

The server includes predefined mock texts and translations for realistic testing:

- 10 different sample sentences
- Multi-language translation support
- Random translation generation
- Simulated real-time updates

## 🔧 Configuration

### Environment Variables

```bash
PORT=8080  # WebSocket server port (default: 8080)
```

### Customization

Edit `live-translation-server.js` to:

- Add more mock texts in `mockOriginalTexts`
- Modify supported languages in `mockTranslations`
- Change simulation interval (default: 15 seconds)
- Add custom message handling logic

## 📊 Monitoring

The server provides detailed console logging:

- 🔌 Connection events
- 📨 Message handling
- 🌐 Translation broadcasts
- 👥 Client status updates
- ❌ Error reporting

## 🛠️ Development

### File Structure

```
mocks/
├── live-translation-server.js  # Main WebSocket server
├── test-client.js             # Test client for automation
├── package.json               # Dependencies and scripts
└── README.md                  # This file
```

### Adding Features

1. Modify `live-translation-server.js` for server-side changes
2. Update `test-client.js` for new test scenarios
3. Update this README for documentation changes

## 🚨 Troubleshooting

### Common Issues

**Connection Refused**

- Ensure the server is running: `npm start`
- Check port 8080 is available
- Verify WebSocket URL in React app

**No Messages Received**

- Check browser console for WebSocket errors
- Verify server console for connection logs
- Ensure live translation is enabled in the app

**Translation Not Working**

- Check if `isLiveTranslationOn` is true
- Verify room state is 'active'
- Check WebSocket connection status

### Debug Mode

Enable detailed logging by setting:

```javascript
// In live-translation-server.js
const DEBUG = true
```

## 📝 Notes

- The server automatically generates mock translations
- Simulated translations are sent every 15 seconds when clients are connected
- All clients receive the same translation messages
- The server tracks client types (host/attendant) for different behaviors
- Graceful shutdown is supported with SIGINT signal
