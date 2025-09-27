const WebSocket = require('ws')
const http = require('http')

// Create HTTP server
const server = http.createServer()

// Create WebSocket server
const wss = new WebSocket.Server({
  server,
  path: '/live-translation',
})

// Store connected clients
const clients = new Map()
let clientIdCounter = 0

// Mock translation data
const mockTranslations = {
  'zh-CN': '中文翻译',
  es: 'Traducción al español',
  fr: 'Traduction en français',
  de: 'Deutsche Übersetzung',
  ja: '日本語翻訳',
  ko: '한국어 번역',
}

// Mock original texts for testing
const mockOriginalTexts = [
  'Hello, welcome to the live translation session!',
  'This is a test message for live translation.',
  'The weather is beautiful today.',
  'How are you feeling today?',
  'Thank you for joining our session.',
  'Please raise your hand if you have any questions.',
  "Let's start with the first topic.",
  'This technology is amazing!',
  'I hope everyone is having a good time.',
  'See you in the next session!',
]

console.log('🚀 Live Translation WebSocket Server Starting...')

wss.on('connection', (ws, req) => {
  const clientId = ++clientIdCounter
  const clientInfo = {
    id: clientId,
    ws,
    type: 'unknown',
    connectedAt: new Date(),
    lastActivity: new Date(),
  }

  clients.set(clientId, clientInfo)

  console.log(`📱 Client ${clientId} connected. Total clients: ${clients.size}`)

  // Send welcome message
  ws.send(
    JSON.stringify({
      type: 'server_welcome',
      message: 'Connected to Live Translation Server',
      clientId,
      timestamp: new Date().toISOString(),
    }),
  )

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data)
      clientInfo.lastActivity = new Date()

      console.log(`📨 Received from client ${clientId}:`, message.type)

      // Handle different message types
      switch (message.type) {
        case 'host_connected':
          clientInfo.type = 'host'
          console.log(`👨‍🏫 Host connected (Client ${clientId})`)
          broadcastToOthers(clientId, {
            type: 'host_status',
            message: 'Host has joined the session',
            timestamp: new Date().toISOString(),
          })
          break

        case 'attendant_connected':
          clientInfo.type = 'attendant'
          console.log(`👥 Attendant connected (Client ${clientId})`)
          // Notify host about new attendant
          const host = Array.from(clients.values()).find(
            (c) => c.type === 'host',
          )
          if (host) {
            host.ws.send(
              JSON.stringify({
                type: 'attendant_joined',
                message: 'New attendant joined the session',
                timestamp: new Date().toISOString(),
              }),
            )
          }
          break

        // case 'request_translation':
        case 'Chat':
          // Handle translation requests
          handleTranslationRequest(clientId, message)
          break

        default:
          console.log(`❓ Unknown message type: ${message.type}`)
      }
    } catch (error) {
      console.error(`❌ Error parsing message from client ${clientId}:`, error)
    }
  })

  ws.on('close', () => {
    console.log(
      `👋 Client ${clientId} disconnected. Total clients: ${clients.size - 1}`,
    )
    clients.delete(clientId)
  })

  ws.on('error', (error) => {
    console.error(`❌ WebSocket error for client ${clientId}:`, error)
  })
})

// Handle translation requests
function handleTranslationRequest(clientId, message) {
  const client = clients.get(clientId)
  if (!client) return

  // // Generate mock translation
  // const originalText = message.originalText || getRandomMockText()
  // const translations = generateMockTranslations(originalText)

  // const translationMessage = {
  //   type: 'translation',
  //   originalText,
  //   translations,
  //   timestamp: new Date().toISOString(),
  //   fromClient: clientId,
  // }

  // // Send to all connected clients
  // broadcastToAll(translationMessage)

  // console.log(`🌐 Translation sent: "${originalText}"`)

  broadcastToAll(message)
  console.log(`🌐 Translation sent: "${JSON.stringify(message)}"`)
}

// Generate mock translations
function generateMockTranslations(originalText) {
  const translations = {}

  // Add some randomness to make it more realistic
  Object.keys(mockTranslations).forEach((lang) => {
    if (Math.random() > 0.3) {
      // 70% chance to include each language
      translations[lang] = `${mockTranslations[lang]}: ${originalText}`
    }
  })

  return translations
}

// Get random mock text
function getRandomMockText() {
  return mockOriginalTexts[Math.floor(Math.random() * mockOriginalTexts.length)]
}

// Broadcast message to all clients except sender
function broadcastToOthers(senderId, message) {
  clients.forEach((client, clientId) => {
    if (clientId !== senderId && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(message))
    }
  })
}

// Broadcast message to all clients
function broadcastToAll(message) {
  clients.forEach((client) => {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(message))
    }
  })
}

// Simulate periodic translations (for testing)
function startMockTranslationSimulation() {
  setInterval(() => {
    if (clients.size > 0) {
      const randomText = getRandomMockText()
      const translations = generateMockTranslations(randomText)

      const message = {
        type: 'translation',
        originalText: randomText,
        translations,
        timestamp: new Date().toISOString(),
        simulated: true,
      }

      broadcastToAll(message)
      console.log(`🤖 Simulated translation: "${randomText}"`)
    }
  }, 15000) // Send mock translation every 15 seconds
}

// Start the server
const PORT = process.env.PORT || 8080
server.listen(PORT, () => {
  console.log(
    `🎯 Live Translation WebSocket Server running on ws://localhost:${PORT}/live-translation`,
  )
  console.log(`📊 Server ready for connections...`)

  // Start mock translation simulation
  // startMockTranslationSimulation()
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down Live Translation Server...')

  // Close all client connections
  clients.forEach((client) => {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.close()
    }
  })

  server.close(() => {
    console.log('✅ Server shut down gracefully')
    process.exit(0)
  })
})

// Export for testing
module.exports = { server, wss, clients }
