<template>
  <div class="dashboard-container">
    <!-- 顶部标题区域 -->
    <dashboard-header :stats="stats" :current-time="currentTime" />
    <!-- 内容区域 -->
    <div class="dashboard-content">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="24" :md="16" :lg="16" :xl="16">
          <process-list :processes="processes" />
        </el-col>
        <el-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
          <log-panel :logs="logs" />
        </el-col>
      </el-row>
    </div>

    <!-- 连接状态指示器 -->
    <connection-status :status="connectionStatus" />

    <!-- 系统弹窗提醒 -->
    <el-dialog
      :visible.sync="alertModalVisible"
      width="480px"
      :show-close="false"
      custom-class="alert-modal"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="alert-container">
        <div class="alert-header">
          <div class="alert-icon">
            <i class="el-icon-warning" />
          </div>
          <h3>系统提醒</h3>
        </div>

        <div class="alert-body">
          <div class="alert-message" v-html="alertMessage" />
        </div>
        <div class="alert-footer">
          <div class="countdown-container">
            <el-progress
              type="circle"
              :width="40"
              :percentage="(countdown / config.ui.alertCountdownSeconds) * 100"
              :stroke-width="4"
              :show-text="false"
              color="#FF6B6B"
            />
            <span class="countdown-text">将在 {{ countdown }} 秒后自动关闭</span>
          </div>
          <el-button
            type="danger"
            size="small"
            class="close-btn"
            @click="alertModalVisible = false"
          >
            立即关闭
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import DashboardHeader from './components/Header.vue'
import ProcessList from './components/ProcessList.vue'
import LogPanel from './components/LogPanel.vue'
import ConnectionStatus from './components/ConnectionStatus.vue'
import { initSignalR } from '@/utils/signalR'
import { speakText } from '@/utils/tts'
import { getStats } from '@/api/dashboard'
import appConfig from '@/config'

export default {
  name: 'Dashboard',
  config: appConfig,
  components: {
    DashboardHeader,
    ProcessList,
    LogPanel,
    ConnectionStatus
  },
  data() {
    return {
      processes: [],
      logs: [],
      stats: {
        totalToday: 0,
        processing: 0,
        avgTime: 0
      },
      currentTime: '',
      connectionStatus: {
        connected: false,
        message: '连接中...'
      },
      alertModalVisible: false,
      alertMessage: '',
      countdown: 5,
      countdownTimer: null,
      pollInterval: null,
      timeInterval: null,
      dataUpdateInterval: null,
      // 服务状态跟踪
      serviceStatus: {
        tts: false, // TTS服务状态
        signalR: false, // SignalR服务状态
        stats: false // 统计服务状态
      },
      // 初始化完成标志
      isInitialized: false,
      config: {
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
    }
  },
  created() {
    // console.log('初始化仪表板，SignalR URL:', this.config.signalR.hubUrl)
    // console.log('尝试连接的 Hub 名称:', this.config.signalR.hubName)
    this.initData()
  },
  beforeDestroy() {
    if (this.countdownTimer) clearInterval(this.countdownTimer)
    if (this.pollInterval) clearInterval(this.pollInterval)
    if (this.timeInterval) clearInterval(this.timeInterval)
    if (this.dataUpdateInterval) clearInterval(this.dataUpdateInterval)
  },
  methods: {
    initData() {
      // 初始化模拟数据
      this.processes = this.getMockProcesses()
      this.logs = this.getMockLogs()
      this.updateStats()
      this.updateTime()

      // 设置定时器
      this.timeInterval = setInterval(this.updateTime, 1000)
      this.dataUpdateInterval = setInterval(this.updateData, 5000)

      // 并行初始化所有服务
      this.initTTS()
      this.initSignalRConnection()
      this.startPollingStats()
    },

    initTTS() {
      if (!('speechSynthesis' in window)) {
        console.warn('当前浏览器不支持语音播报功能。')
        this.addLog('system', '⚠️ 当前浏览器不支持语音播报功能。')
        // 标记为完成（虽然不支持，但初始化过程完成）
        this.serviceStatus.tts = true
        this.checkAllServicesReady()
        return
      }

      // 测试TTS是否可用
      try {
        const utter = new SpeechSynthesisUtterance('测试')
        utter.volume = 0 // 静音测试
        window.speechSynthesis.speak(utter)
        window.speechSynthesis.cancel()

        this.addLog('system', '✅ 语音播报功能已启用。')
        this.serviceStatus.tts = true
        this.checkAllServicesReady()
      } catch (error) {
        console.warn('语音播报功能测试失败:', error)
        this.addLog('error', '⚠️ 语音播报功能测试失败')
        this.serviceStatus.tts = true // 仍然标记为完成
        this.checkAllServicesReady()
      }
    },

    initSignalRConnection() {
      this.addLog('system', '正在初始化SignalR连接...')

      initSignalR({
        hubUrl: this.config.signalR.hubUrl,
        hubName: this.config.signalR.hubName,
        onReceiveMessage: (message, resultCode) => {
          this.addLog(message.includes('操作员') ? 'operation' : 'system', message)
          speakText(message, this.config.tts)
          if (resultCode === 1) this.showAlert(message)
        },
        onStatusChange: (status, message) => {
          const statusMap = {
            'connected': '✅ 已连接到服务器',
            'connecting': '🔄 服务连接中',
            'disconnected': '⚠️ 服务连接断开',
            'error': '❌ 服务连接错误'
          }

          this.connectionStatus = {
            connected: status === 'connected',
            message: message
          }

          this.addLog('system', `${statusMap[status] || 'SignalR状态更新'}: ${message}`)

          // 连接成功时标记服务状态
          if (status === 'connected') {
            this.serviceStatus.signalR = true
            this.checkAllServicesReady()
          }

          // 连接失败时显示警告
          if (status === 'error' || status === 'disconnected') {
            this.showAlert(`SignalR连接问题: ${message}`)
            // 自动重连（5秒后）
            setTimeout(() => {
              if (!this.connectionStatus.connected) {
                this.initSignalRConnection()
              }
            }, 10000)
          }
        }
      }).catch(error => {
        this.addLog('system', `❌ SignalR初始化失败: ${error.message}`)
        speakText('SignalR初始化失败', this.config.tts)
        this.connectionStatus = {
          connected: false,
          message: `初始化失败: ${error.message}`
        }
        this.showAlert(`SignalR初始化失败: ${error.message}`)
        // 即使失败也标记为完成，避免阻塞初始化
        this.serviceStatus.signalR = true
        this.checkAllServicesReady()
      })
    },

    startPollingStats() {
      this.pollStats()
      this.pollInterval = setInterval(() => {
        this.pollStats()
      }, this.config.api.pollIntervalSeconds * 1000)
    },

    async pollStats() {
      try {
        const data = await getStats(this.config.api.statsUrl)
        this.stats.totalToday = data.todayCompleted || 0
        this.stats.processing = data.currentCleaning || 0

        // 第一次成功连接时标记服务状态
        if (!this.serviceStatus.stats) {
          this.addLog('system', '✅ 统计数据服务已连接')
          this.serviceStatus.stats = true
          this.checkAllServicesReady()
        }
      } catch (error) {
        console.error('统计接口请求失败:', error)
        this.addLog('error', `❌ 统计接口连接失败: ${error.message}`)

        // 如果一直失败，在超时后仍然标记为完成
        setTimeout(() => {
          if (!this.serviceStatus.stats) {
            this.addLog('error', '⚠️ 统计服务连接超时，继续初始化')
            this.serviceStatus.stats = true
            this.checkAllServicesReady()
          }
        }, 10000) // 10秒超时
      }
    },

    // 检查所有服务是否就绪
    checkAllServicesReady() {
      const allReady = Object.values(this.serviceStatus).every(status => status === true)

      if (allReady && !this.isInitialized) {
        this.isInitialized = true
        this.addLog('system', '✅ 所有服务已初始化完成')
        this.showAlert('系统启动成功，欢迎使用内镜洗消管理系统！')
        speakText('系统启动成功，欢迎使用内镜洗消管理系统！', this.config.tts)
      }
    },

    addLog(type, message) {
      const now = new Date().toTimeString().substr(0, 8)
      this.logs.unshift({
        timestamp: now,
        type: type,
        content: message
      })
      if (this.logs.length > 50) this.logs.pop()
    },

    showAlert(message) {
      this.alertMessage = message
      this.alertModalVisible = true
      this.countdown = this.config.ui.alertCountdownSeconds
      if (this.countdownTimer) clearInterval(this.countdownTimer)

      this.countdownTimer = setInterval(() => {
        this.countdown--
        if (this.countdown <= 0) {
          this.alertModalVisible = false
          clearInterval(this.countdownTimer)
        }
      }, 1000)
    },

    updateStats() {
      const totalToday = this.processes.length
      const processing = this.processes.filter(p => p.status === 'processing').length
      const avgTime = Math.round((this.processes.reduce((acc, p) => {
        if (p.status === 'completed') {
          const time = Math.random() * 60 + 30
          acc += time
        }
        return acc
      }, 0) / totalToday) || 0)
      this.stats = {
        totalToday,
        processing,
        avgTime
      }
    },

    updateTime() {
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() + 1
      const day = now.getDate()
      const hours = now.getHours().toString().padStart(2, '0')
      const minutes = now.getMinutes().toString().padStart(2, '0')
      const seconds = now.getSeconds().toString().padStart(2, '0')
      this.currentTime = `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`
    },

    updateData() {
      const newLog = {
        timestamp: new Date().toTimeString().substr(0, 8),
        type: Math.random() > 0.5 ? 'operation' : 'system',
        content: `模拟${Math.random() > 0.5 ? '操作' : '系统'}事件`
      }
      this.logs.unshift(newLog)
      if (this.logs.length > 50) this.logs.pop()

      // 随机更新进度
      this.processes.forEach(p => {
        if (p.status === 'processing' && Math.random() > 0.7) {
          p.currentStep++
          if (p.currentStep >= p.steps.length) {
            p.status = 'completed'
          }
        }
      })
      this.updateStats()
    },

    getMockProcesses() {
      return [
        { id: 1, name: '胃镜-001', category: 'gastrointestinal', steps: ['预处理', '酶洗', '漂洗', '消毒', '干燥'], currentStep: 2, startTime: '09:00', status: 'processing' },
        { id: 2, name: '肠镜-002', category: 'gastrointestinal', steps: ['预处理', '酶洗', '漂洗', '消毒', '干燥'], currentStep: 4, startTime: '08:30', status: 'processing' },
        { id: 3, name: '支气管镜-003', category: 'respiratory', steps: ['预处理', '酶洗', '漂洗', '消毒', '干燥'], currentStep: 5, startTime: '10:15', status: 'completed' },
        { id: 4, name: '胃镜-004', category: 'gastrointestinal', steps: ['预处理', '酶洗', '漂洗', '消毒', '干燥'], currentStep: 1, startTime: '11:00', status: 'waiting' },
        { id: 7, name: '支气管镜-007', category: 'respiratory', steps: ['预处理', '酶洗', '漂洗', '消毒', '干燥'], currentStep: 2, startTime: '10:30', status: 'processing' },
        { id: 8, name: '肠镜-008', category: 'gastrointestinal', steps: ['预处理', '酶洗', '漂洗', '消毒', '干燥'], currentStep: 1, startTime: '11:15', status: 'waiting' },
        { id: 12, name: '肠镜-012', category: 'gastrointestinal', steps: ['预处理', '酶洗', '漂洗', '消毒', '干燥'], currentStep: 1, startTime: '11:30', status: 'waiting' },
        { id: 13, name: '支气管镜-013', category: 'respiratory', steps: ['预处理', '酶洗', '漂洗', '消毒', '干燥'], currentStep: 2, startTime: '09:10', status: 'processing' }
      ]
    },

    getMockLogs() {
      return [
        { timestamp: '09:15:30', type: 'operation', content: '用户张三开始处理胃镜-001' },
        { timestamp: '09:45:12', type: 'system', content: '设备1完成酶洗阶段' },
        { timestamp: '10:00:05', type: 'operation', content: '用户李四开始处理肠镜-002' },
        { timestamp: '10:30:45', type: 'system', content: '设备2进入消毒阶段' }
      ]
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard-container {
  height: 100%;
  background-color: #0a1a2f;
  color: white;
  padding: 20px;
  overflow: auto;
}

.dashboard-content {
  margin-top: 20px;
  height: calc(100% - 200px);
}
::v-deep .alert-modal {
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, #1a2a4f 0%, #0a1a2f 100%);
  border: none;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);

  .el-dialog__header {
    display: none;
  }

  .el-dialog__body {
    padding: 0;
  }
}

.alert-container {
  color: white;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.alert-header {
  display: flex;
  align-items: center;
  padding: 20px;
  background: rgba(255, 107, 107, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  .alert-icon {
    width: 40px;
    height: 40px;
    background: rgba(255, 107, 107, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 15px;

    i {
      font-size: 24px;
      color: #FF6B6B;
    }
  }

  h3 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    background: linear-gradient(to right, #FF6B6B, #FF8E53);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent
  }
}

.alert-body {
  padding: 25px 20px;
  min-height: 100px;
  display: flex;
  align-items: center;

  .alert-message {
    font-size: 16px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.9);

    strong {
      color: #FF6B6B;
      font-weight: 600;
    }
  }
}

.alert-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: rgba(0, 0, 0, 0.2);
  border-top: 1px solid rgba(255, 255, 255, 0.05);

  .countdown-container {
    display: flex;
    align-items: center;
    gap: 10px;

    .countdown-text {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.7);
    }
  }

  .close-btn {
    background: rgba(255, 107, 107, 0.2);
    border: 1px solid rgba(255, 107, 107, 0.4);
    color: #FF6B6B;
    transition: all 0.3s ease;
    &:hover {
      background: rgba(255, 107, 107, 0.3);
      transform: translateY(-1px);
    }
  }
}

// 添加微妙的动画效果
.alert-container {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

// 添加背景光晕效果
.alert-modal {
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: -20px;
    left: -20px;
    right: -20px;
    bottom: -20px;
    background: radial-gradient(circle at center, rgba(255,107,107,0.1) 0%, transparent 70%);
    z-index: -1;
    pointer-events: none;
  }
}
</style>
