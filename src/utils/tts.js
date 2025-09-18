let isSpeaking = false
const speechQueue = []
let voicesReady = false

// 初始化语音引擎
export async function initTTS() {
  return new Promise((resolve) => {
    // 如果已经准备好，直接返回
    if (voicesReady) return resolve(true)
    // 获取当前可用的语音列表
    const voices = window.speechSynthesis.getVoices()

    if (voices.length > 0) {
      voicesReady = true
      resolve(true)
    } else {
      // 设置语音加载回调
      window.speechSynthesis.onvoiceschanged = () => {
        voicesReady = true
        resolve(true)
      }

      // 某些浏览器需要先调用一次getVoices
      window.speechSynthesis.getVoices()

      // 设置超时，防止无限等待
      setTimeout(() => {
        if (!voicesReady) {
          console.warn('语音引擎加载超时')
          resolve(false)
        }
      }, 3000)
    }
  })
}

// 获取中文语音
function getChineseVoice() {
  const voices = window.speechSynthesis.getVoices()
  return voices.find(v =>
    v.lang.includes('zh') ||
    v.lang.includes('cmn') ||
    v.name.includes('Chinese')
  )
}

// 主语音播报函数
export function speakText(text, ttsConfig = {}) {
  // 合并配置
  const config = {
    enabled: true,
    lang: 'zh-CN',
    rate: 1,
    pitch: 1,
    volume: 1,
    ...ttsConfig
  }

  // 检查条件
  if (!config.enabled || !text || !('speechSynthesis' in window)) {
    console.log('TTS功能被禁用或浏览器不支持')
    return false
  }

  // 创建语音实例
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = config.lang
  utterance.rate = config.rate
  utterance.pitch = config.pitch
  utterance.volume = config.volume

  // 尝试使用中文语音
  const chineseVoice = getChineseVoice()
  if (chineseVoice) {
    utterance.voice = chineseVoice
  } else {
    console.warn('未找到中文语音，将使用默认语音')
  }

  // 设置回调
  utterance.onend = utterance.onerror = () => {
    isSpeaking = false
    processQueue()
  }

  // 加入队列或立即播放
  if (isSpeaking) {
    speechQueue.push(utterance)
  } else {
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    isSpeaking = true
  }

  return true
}

// 处理语音队列
function processQueue() {
  if (speechQueue.length > 0 && !isSpeaking) {
    const next = speechQueue.shift()
    window.speechSynthesis.speak(next)
    isSpeaking = true
  }
}

// 检查TTS支持情况
export function isTTSSupported() {
  return 'speechSynthesis' in window
}
