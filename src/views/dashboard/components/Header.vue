<template>
  <div class="dashboard-header">
    <div class="header-title">
      <h1><i class="fas fa-virus-slash" /> CSSD 软镜洗消智能监控中心</h1>
      <el-button
        :icon="isFullscreen ? 'el-icon-close' : 'el-icon-full-screen'"
        :title="isFullscreen ? '退出全屏' : '全屏显示'"
        type="text"
        class="fullscreen-btn"
        @click="toggleFullscreen"
      />
    </div>

    <div class="header-bottom">
      <div class="time-display">{{ currentTime }}</div>
      <div class="stats">
        <stats-card
          icon="fas fa-chart-line"
          :value="stats.totalToday"
          label="今日洗消总数"
          color="#2c7dfa"
        />
        <stats-card
          icon="fas fa-tasks"
          :value="stats.processing"
          label="进行中任务"
          color="#ffb946"
        />
        <stats-card
          icon="fas fa-stopwatch"
          :value="stats.avgTime"
          label="平均耗时(分钟)"
          color="#00d084"
        />
      </div>
    </div>
  </div>
</template>

<script>
import StatsCard from './StatsCard.vue'

export default {
  name: 'DashboardHeader',
  components: {
    StatsCard
  },
  props: {
    stats: {
      type: Object,
      required: true
    },
    currentTime: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      isFullscreen: false
    }
  },
  methods: {
    toggleFullscreen() {
      if (!this.isFullscreen) {
        this.enterFullscreen()
      } else {
        this.exitFullscreen()
      }
      this.$emit('fullscreen-change', !this.isFullscreen)
    },
    enterFullscreen() {
      const elem = this.$parent.$el
      if (elem.requestFullscreen) {
        elem.requestFullscreen()
      } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen()
      } else if (elem.msRequestFullscreen) {
        elem.msRequestFullscreen()
      }
      this.isFullscreen = true
      document.body.classList.add('monitor-fullscreen')
    },
    exitFullscreen() {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen()
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen()
      }
      this.isFullscreen = false
      document.body.classList.remove('monitor-fullscreen')
    },
    handleFullscreenChange() {
      this.isFullscreen = !!document.fullscreenElement
      if (!this.isFullscreen) {
        document.body.classList.remove('monitor-fullscreen')
      }
      this.$emit('fullscreen-change', this.isFullscreen)
    }
  },
  mounted() {
    document.addEventListener('fullscreenchange', this.handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', this.handleFullscreenChange)
    document.addEventListener('msfullscreenchange', this.handleFullscreenChange)
  },
  beforeDestroy() {
    document.removeEventListener('fullscreenchange', this.handleFullscreenChange)
    document.removeEventListener('webkitfullscreenchange', this.handleFullscreenChange)
    document.removeEventListener('msfullscreenchange', this.handleFullscreenChange)
    document.body.classList.remove('monitor-fullscreen')
  }
}
</script>

<style lang="scss" scoped>
.dashboard-header {
  background: rgba(10, 42, 79, 0.7);
  border-radius: 12px;
  padding: 15px 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  margin-bottom: 20px;
}

.header-title {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 10px;
  position: relative;

  h1 {
    font-size: 32px;
    text-align: center;
    color: white;
    margin: 0;

    i {
      margin-right: 10px;
    }
  }
}

.header-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.time-display {
  font-size: 32px;
  font-weight: bold;
  color: #2c7dfa;
  text-shadow: 0 0 10px rgba(44, 125, 250, 0.5);
}

.stats {
  display: flex;
  gap: 20px;
}

.fullscreen-btn {
  position: absolute;
  right: 0;
  color: white;
  font-size: 20px;
  padding: 0;

  &:hover {
    color: var(--el-color-primary);
  }
}

@media (max-width: 768px) {
  .header-bottom {
    flex-direction: column;
    gap: 15px;
  }

  .stats {
    width: 100%;
    justify-content: space-around;
  }

  .header-title {
    flex-direction: column;

    .fullscreen-btn {
      position: static;
      margin-top: 10px;
    }
  }
}
</style>
