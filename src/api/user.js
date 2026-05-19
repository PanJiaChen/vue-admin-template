import request from '@/utils/request'

export function login(data) {
  return request({
    url: '/vue-admin-template/user/login',
    method: 'post',
    data
  })
}

export function getInfo(token) {
  return request({
    url: '/vue-admin-template/user/info',
    method: 'get',
    params: { token }
  })
}

export function logout() {
  return request({
    url: '/vue-admin-template/user/logout',
    method: 'post'
  })
}

// 修改个性签名
export const setIntroduction = (inputText) => {
  return request({
    url: '/vue-admin-template/user/setIntroduction',
    method: 'post',
    data: {
      introduction: inputText
    }
  })
}
