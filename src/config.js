export default {
  signalR: {
    hubUrl: 'http://localhost:57381/signalr',
    hubName: 'rfidHub'
  },
  api: {
    statsUrl: 'http://localhost:57381/api/rfid/stats',
    pollIntervalSeconds: 10
  },
  ui: {
    alertCountdownSeconds: 5
  },
  tts: {
    enabled: true,
    lang: 'zh-CN',
    rate: 1,
    pitch: 1
  }
}
