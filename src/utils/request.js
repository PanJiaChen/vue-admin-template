// src/utils/request.js
import axios from 'axios'
import { MessageBox, Message } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'

// create an axios instance
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // url = base url + request url
  // withCredentials: true, // send cookies when cross-domain requests
  timeout: 5000 // request timeout
})

// request interceptor
service.interceptors.request.use(
  config => {
    // 请求前做点事情
    if (store.getters.token) {
      // 每个请求带上 token
      config.headers['X-Token'] = getToken()
    }
    return config
  },
  error => {
    console.log(error) // debug
    return Promise.reject(error)
  }
)

// response interceptor
service.interceptors.response.use(
  response => {
    const res = response.data

    // 如果返回里有 code 字段，则按原逻辑处理
    if (res && Object.prototype.hasOwnProperty.call(res, 'code')) {
      if (res.code !== 20000) {
        Message({
          message: res.message || 'Error',
          type: 'error',
          duration: 5 * 1000
        })

        // 50008: Illegal token; 50012: Other clients logged in; 50014: Token expired;
        if (res.code === 50008 || res.code === 50012 || res.code === 50014) {
          MessageBox.confirm(
            '您可以关闭或者重新登录',
            '登录失败',
            {
              confirmButtonText: '重新登录',
              cancelButtonText: '关闭',
              type: 'warning'
            }
          ).then(() => {
            store.dispatch('user/resetToken').then(() => {
              location.reload()
            })
          })
        }
        return Promise.reject(new Error(res.message || 'Error'))
      } else {
        return res
      }
    } else {
      // 没有 code 字段，直接返回数据
      return res
    }
  },
  error => {
    console.log('err' + error) // debug
    Message({
      message: error.message,
      type: 'error',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

export default service
