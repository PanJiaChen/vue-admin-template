// src/utils/signalR.js
const $ = window.jQuery

let connection = null
let hubProxy = null
let reconnectTimeout = null

/**
 * 初始化 SignalR 连接（兼容旧项目方式）
 */
export function initSignalR(config) {
  return new Promise((resolve, reject) => {
    try {
      // 检查依赖
      if (typeof $ === 'undefined' || !$.hubConnection) {
        throw new Error('jQuery 或 SignalR 未正确加载')
      }

      // 清除之前的重连定时器
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout)
        reconnectTimeout = null
      }

      // 创建连接对象（使用旧项目的方式）
      connection = $.hubConnection()
      connection.url = config.hubUrl

      // 错误处理
      connection.error(function(error) {
        console.error('SignalR 连接错误:', error)
        if (config.onStatusChange) {
          config.onStatusChange('error', `连接错误: ${error.message}`)
        }
      })

      // 连接断开处理
      connection.disconnected(function() {
        console.log('SignalR 连接断开')
        if (config.onStatusChange) {
          config.onStatusChange('disconnected', '连接断开，正在重试...')
        }

        // 5秒后重试连接
        reconnectTimeout = setTimeout(() => initSignalR(config), 5000)
      })

      // 创建 Hub 代理（使用旧项目的方式）
      hubProxy = connection.createHubProxy(config.hubName)

      // 注册客户端方法（使用 on 而不是 client.xxx）
      hubProxy.on('receiveMessage', function(resultCode, resultMsg) {
        console.log('收到消息:', resultCode, resultMsg)
        if (config.onReceiveMessage) {
          config.onReceiveMessage(resultCode, resultMsg)
        }
      })

      // 启动连接
      connection.start()
        .done(function() {
          console.log('✅ 服务器连接成功')
          if (config.onStatusChange) {
            config.onStatusChange('connected', '服务器连接成功')
          }
          resolve(connection)
        })
        .fail(function(err) {
          console.error('❌ SignalR 连接失败:', err)
          if (config.onStatusChange) {
            config.onStatusChange('error', `连接失败: ${err.message || err}`)
          }

          // 5秒后重试连接
          reconnectTimeout = setTimeout(() => initSignalR(config), 5000)
          reject(err)
        })

    } catch (err) {
      console.error('SignalR 初始化异常:', err)
      if (config.onStatusChange) {
        config.onStatusChange('error', `初始化异常: ${err.message}`)
      }
      reject(err)
    }
  })
}

/**
 * 停止 SignalR 连接
 */
export function stopSignalR() {
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout)
    reconnectTimeout = null
  }

  if (connection) {
    connection.stop()
    connection = null
    hubProxy = null
  }
}

/**
 * 发送扫描结果到服务器
 */
export function sendScanResult(resultCode, resultMsg) {
  if (hubProxy && hubProxy.server) {
    try {
      hubProxy.server.sendScanResult(resultCode, resultMsg)
      console.log('已发送扫描结果:', resultCode, resultMsg)
    } catch (error) {
      console.error('发送扫描结果失败:', error)
    }
  }
}

/**
 * 获取连接状态
 */
export function getConnectionState() {
  return connection ? connection.state : 'disconnected'
}

/**
 * 检查是否已连接
 */
export function isConnected() {
  return connection && connection.state === $.signalR.connectionState.connected
}
