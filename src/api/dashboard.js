// src/api/dashboard.js
import request from '@/utils/request'
import config from '@/config.js' // ✅ 新增这一行

export function getStats() {
  return request({
    url: config.api.statsUrl, // ✅ 使用配置里的地址
    method: 'get'
  }).then(res => res) // 直接返回接口数据
}
