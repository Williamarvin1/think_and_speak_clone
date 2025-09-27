const WebSocket = require('ws')

// Test client for live translation WebSocket server
class LiveTranslationTestClient {
  constructor() {
    this.ws = null
    this.connected = false
    this.messageCount = 0
  }

  connect() {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket('ws://localhost:8080/live-translation')

        this.ws.on('open', () => {
          console.log('✅ Test client connected to WebSocket server')
          this.connected = true
          resolve()
        })

        this.ws.on('message', (data) => {
          try {
            const message = JSON.parse(data)
            this.messageCount++
            console.log(
              `📨 Received message #${this.messageCount}:`,
              message.type,
            )

            if (message.type === 'translation') {
              console.log(`🌐 Translation: "${message.originalText}"`)
              console.log(
                `📝 Translations:`,
                Object.keys(message.translations).join(', '),
              )
            }
          } catch (error) {
            console.error('❌ Error parsing message:', error)
          }
        })

        this.ws.on('close', () => {
          console.log('👋 Test client disconnected')
          this.connected = false
        })

        this.ws.on('error', (error) => {
          console.error('❌ WebSocket error:', error)
          reject(error)
        })
      } catch (error) {
        reject(error)
      }
    })
  }

  sendHostConnection() {
    if (!this.connected) {
      console.error('❌ Not connected to WebSocket')
      return
    }

    this.ws.send(
      JSON.stringify({
        type: 'host_connected',
        timestamp: new Date().toISOString(),
      }),
    )
    console.log('👨‍🏫 Sent host connection message')
  }

  sendAttendantConnection() {
    if (!this.connected) {
      console.error('❌ Not connected to WebSocket')
      return
    }

    this.ws.send(
      JSON.stringify({
        type: 'attendant_connected',
        timestamp: new Date().toISOString(),
      }),
    )
    console.log('👥 Sent attendant connection message')
  }

  requestTranslation(originalText) {
    if (!this.connected) {
      console.error('❌ Not connected to WebSocket')
      return
    }

    this.ws.send(
      JSON.stringify({
        type: 'request_translation',
        originalText,
        timestamp: new Date().toISOString(),
      }),
    )
    console.log(`🌐 Requested translation for: "${originalText}"`)
  }

  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
      this.connected = false
      console.log('👋 Test client disconnected')
    }
  }
}

// Test scenarios
async function runTests() {
  console.log('🧪 Starting Live Translation WebSocket Tests...\n')

  // Test 1: Host connection
  console.log('📋 Test 1: Host Connection')
  const hostClient = new LiveTranslationTestClient()
  await hostClient.connect()
  hostClient.sendHostConnection()

  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Test 2: Attendant connection
  console.log('\n📋 Test 2: Attendant Connection')
  const attendantClient = new LiveTranslationTestClient()
  await attendantClient.connect()
  attendantClient.sendAttendantConnection()

  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Test 3: Translation request
  console.log('\n📋 Test 3: Translation Request')
  hostClient.requestTranslation(
    'Hello, this is a test message for live translation!',
  )

  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Test 4: Multiple translation requests
  console.log('\n📋 Test 4: Multiple Translation Requests')
  const testMessages = [
    'Welcome to our live translation session!',
    'This technology is amazing!',
    'Thank you for joining us today.',
  ]

  for (const message of testMessages) {
    hostClient.requestTranslation(message)
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  // Wait for simulated messages
  console.log('\n⏳ Waiting for simulated translations...')
  await new Promise((resolve) => setTimeout(resolve, 20000))

  // Cleanup
  console.log('\n🧹 Cleaning up...')
  hostClient.disconnect()
  attendantClient.disconnect()

  console.log('\n✅ All tests completed!')
  process.exit(0)
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch((error) => {
    console.error('❌ Test failed:', error)
    process.exit(1)
  })
}

module.exports = LiveTranslationTestClient
