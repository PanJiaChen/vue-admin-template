<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <svg class="background-pipes" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pipeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00d084" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#2c7dfa" stop-opacity="0.05" />
        </linearGradient>
      </defs>
      <path d="M50,300 C150,200 250,400 350,300 C450,200 550,400 650,300 C750,200 800,350 800,350" fill="none" stroke="url(#pipeGradient)" stroke-width="2" stroke-dasharray="10,5" opacity="0.6" />
      <path d="M0,200 C100,300 200,100 300,200 C400,300 500,100 600,200 C700,300 800,250 800,250" fill="none" stroke="url(#pipeGradient)" stroke-width="1.5" stroke-dasharray="8,4" opacity="0.4" />
      <path d="M0,400 C100,500 200,300 300,400 C400,500 500,300 600,400 C700,500 800,450 800,450" fill="none" stroke="url(#pipeGradient)" stroke-width="1.5" stroke-dasharray="8,4" opacity="0.3" />
    </svg>

    <el-form
      ref="loginForm"
      :model="loginForm"
      :rules="loginRules"
      class="login-form"
      auto-complete="on"
      label-position="left"
    >
      <div class="title-container">
        <h3 class="title">软式内镜智能洗消中心</h3>
        <p class="subtitle">Smart Sterilization Management System</p>
      </div>

      <!-- 内镜自动清洁动画 -->
      <div v-if="loading" class="cleaning-animation">
        <div class="endoscope-tube">
          <div class="fluid-wave wave-1" />
          <div class="fluid-wave wave-2" />
          <div class="fluid-wave wave-3" />
          <div class="drop drop-1" />
          <div class="drop drop-2" />
          <div class="drop drop-3" />
        </div>
        <p class="cleaning-text">正在初始化洗消系统...</p>
      </div>

      <!-- 用户名输入组 -->
      <el-form-item prop="username" class="input-group">
        <el-input
          ref="username"
          v-model="loginForm.username"
          placeholder="账号"
          name="username"
          type="text"
          tabindex="1"
          auto-complete="on"
          class="input-field"
        >
          <template #prefix>
            <svg-icon icon-class="user" width="18" height="18" />
          </template>
        </el-input>
      </el-form-item>

      <!-- 密码输入组 -->
      <el-form-item prop="password" class="input-group">
        <el-input
          :key="passwordType"
          ref="password"
          v-model="loginForm.password"
          :type="passwordType"
          placeholder="密码"
          name="password"
          tabindex="2"
          auto-complete="on"
          class="input-field"
          @keyup.enter="handleLogin"
        >
          <template #prefix>
            <svg-icon icon-class="password" width="18" height="18" />
          </template>
          <template #suffix>
            <span class="show-pwd" @click="showPwd">
              <svg-icon
                :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'"
                width="20"
                height="20"
              />
            </span>
          </template>
        </el-input>
      </el-form-item>

      <el-button
        :loading="loading"
        type="primary"
        class="login-btn"
        @click.native.prevent="handleLogin"
      >
        登录 Login
      </el-button>

      <div class="tips">
        <span>默认账号：admin</span>
        <span>默认密码：any</span>
      </div>
    </el-form>
  </div>
</template>

<script>
import { validUsername } from '@/utils/validate'

export default {
  name: 'Login',
  data() {
    const validateUsername = (rule, value, callback) => {
      if (!validUsername(value)) {
        callback(new Error('请输入正确的用户名'))
      } else {
        callback()
      }
    }
    // const validatePassword = (rule, value, callback) => {
    //   if (value.length < 6) {
    //     callback(new Error('密码不能少于6位'))
    //   } else {
    //     callback()
    //   }
    // }
    return {
      loginForm: {
        username: 'admin',
        password: 'any'
      },
      loginRules: {
        username: [{ required: true, trigger: 'blur', validator: validateUsername }],
        password: [{ required: true, trigger: 'blur', validator: 'blur' }]
      },
      loading: false,
      passwordType: 'password',
      redirect: undefined
    }
  },
  watch: {
    $route: {
      handler(route) {
        this.redirect = route.query && route.query.redirect
      },
      immediate: true
    }
  },
  methods: {
    showPwd() {
      this.passwordType = this.passwordType === 'password' ? '' : 'password'
      this.$nextTick(() => this.$refs.password.focus())
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          const MIN_LOADING_TIME = 1000
          this.$store.dispatch('user/login', this.loginForm)
            .then(() => {
              setTimeout(() => {
                this.$router.push({ path: this.redirect || '/' })
                this.loading = false
              }, MIN_LOADING_TIME)
            })
            .catch((error) => {
              console.error('登录失败:', error)
              setTimeout(() => {
                this.loading = false
              }, MIN_LOADING_TIME)
            })
        } else {
          console.log('登录验证失败')
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.login-container {
  min-height: 100vh;
  width: 100%;
  background: linear-gradient(135deg, $bg 0%, #05101e 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;

  .background-pipes {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    pointer-events: none;
    animation: floatPipes 15s linear infinite;
  }

  @keyframes floatPipes {
    0% { transform: translateX(-10%) translateY(0); }
    50% { transform: translateX(10%) translateY(5%); }
    100% { transform: translateX(-10%) translateY(0); }
  }

  .login-form {
    position: relative;
    width: 480px;
    max-width: 90%;
    padding: 50px 40px 40px;
    border-radius: 20px;
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    background: rgba(15, 30, 55, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3),
                0 0 30px rgba(44, 125, 250, 0.1);
    z-index: 10;
    text-align: center;

    .title-container {
      margin-bottom: 30px;

      .title {
        font-size: 28px;
        font-weight: 700;
        color: $light_gray;
        margin: 0;
        letter-spacing: 0.5px;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      }

      .subtitle {
        font-size: 14px;
        color: rgba(224, 230, 240, 0.7);
        margin-top: 6px;
        font-weight: 300;
        letter-spacing: 1px;
      }
    }

    .input-group {
      position: relative;
    }

    /* 深色输入框 + 科技蓝光效果 */
    .input-field {
      width: 100%;
      border-radius: 8px !important;
      border: 1px solid rgba(255, 255, 255, 0.15) !important;
      background-color: rgba(10, 20, 35, 0.8) !important;
      color: $light_gray !important;
      transition: all 0.3s ease;

      &:focus-within,
      &.is-focus {
        border-color: $primary !important;
        box-shadow: 0 0 10px rgba(44, 125, 250, 0.6),
                    0 0 20px rgba(44, 125, 250, 0.4);
      }

      input {
        background-color: transparent !important;
        color: $light_gray !important;
      }
    }

    /* 修复图标与文字重叠 */
    .el-input .el-input__prefix {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px !important;
      height: 50px !important;
      padding-left: 12px !important;
      color: $light_gray !important;
    }

    .el-input .el-input__prefix svg {
      width: 18px !important;
      height: 18px !important;
      flex-shrink: 0;
    }

    .el-input .el-input__suffix {
      padding-right: 12px !important;
    }

    .show-pwd {
      font-size: 18px;
      color: rgba(224, 230, 240, 0.6);
      cursor: pointer;
      user-select: none;
      transition: color 0.2s;
      z-index: 10;

      &:hover {
        color: $primary;
      }
    }

    .cleaning-animation {
      margin: 25px auto 30px;
      width: 100%;
      text-align: center;
      color: rgba(224, 230, 240, 0.8);
      font-size: 14px;
      font-weight: 400;
      animation: fadeInUp 0.5s ease-out;
    }

    .endoscope-tube {
      position: relative;
      width: 300px;
      height: 6px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 3px;
      overflow: hidden;
      box-shadow: 0 0 10px rgba(44, 125, 250, 0.2);
    }

    .fluid-wave {
      position: absolute;
      top: 0;
      height: 100%;
      background: linear-gradient(90deg, transparent, #00d084, transparent);
      animation: waveAnimation 3s linear infinite;
      opacity: 0.7;
    }

    .wave-1 { left: -100%; width: 200%; animation-delay: 0s; }
    .wave-2 { left: -150%; width: 250%; animation-delay: -1s; }
    .wave-3 { left: -200%; width: 300%; animation-delay: -2s; }

    .drop {
      position: absolute;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(44, 125, 250, 0.8);
      animation: dropAnimation 4s linear infinite;
      opacity: 0.9;
    }

    .drop-1 { top: 50%; left: 10%; transform: translateY(-50%); animation-delay: 0s; }
    .drop-2 { top: 50%; left: 35%; transform: translateY(-50%); animation-delay: 1.2s; }
    .drop-3 { top: 50%; left: 65%; transform: translateY(-50%); animation-delay: 2.4s; }

    @keyframes waveAnimation {
      0% { transform: translateX(0); }
      100% { transform: translateX(100%); }
    }

    @keyframes dropAnimation {
      0% {
        transform: translateX(0) translateY(-50%);
        opacity: 0.9;
      }
      50% {
        transform: translateX(100%) translateY(-50%);
        opacity: 0.2;
      }
      100% {
        transform: translateX(200%) translateY(-50%);
        opacity: 0;
      }
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .cleaning-text {
      margin-top: 10px;
      color: rgba(224, 230, 240, 0.7);
      font-style: italic;
    }

    .login-btn {
      height: 50px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 12px;
      background: linear-gradient(135deg, $primary 0%, $secondary 100%);
      border: none;
      color: white;
      box-shadow: 0 4px 15px rgba(44, 125, 250, 0.4);
      transition: all 0.3s ease;
      width: 100%;
      margin-top: 10px;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(44, 125, 250, 0.5);
      }

      &:active {
        transform: translateY(0);
      }
    }

    .tips {
      margin-top: 30px;
      font-size: 13px;
      color: rgba(224, 230, 240, 0.6);
      display: flex;
      justify-content: center;
      gap: 20px;

      span {
        &:first-child {
          font-weight: 500;
        }
      }
    }
  }
}
</style>
