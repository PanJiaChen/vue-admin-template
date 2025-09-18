<template>
  <transition name="fade">
    <div class="connection-status-wrapper">
      <div class="connection-status" :class="statusClass">
        <span class="status-dot" />
        <span class="status-text">{{ status.message }}</span>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'ConnectionStatus',
  props: {
    status: {
      type: Object,
      required: true,
      default: () => ({
        connected: false,
        message: '连接中...'
      }),
      validator: (value) => {
        return 'connected' in value && 'message' in value
      }
    }
  },
  computed: {
    statusClass() {
      return {
        'status-connected': this.status.connected,
        'status-disconnected': !this.status.connected,
        'status-animated': true
      }
    }
  },
  mounted() {
    console.log('ConnectionStatus mounted', this.status)
  }
}
</script>

<style lang="scss" scoped>
.connection-status-wrapper {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 9999;
}

.connection-status {
  padding: 10px 20px;
  border-radius: 24px;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: rgba(10, 42, 79, 0.9);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(5px);
  transition: all 0.3s ease;

  &.status-connected {
    .status-dot {
      background-color: #00d084;
      box-shadow: 0 0 10px rgba(0, 208, 132, 0.5);
    }
  }

  &.status-disconnected {
    .status-dot {
      background-color: #ff6258;
      box-shadow: 0 0 10px rgba(255, 98, 88, 0.5);
    }
  }

  &.status-animated {
    animation: pulse 2s infinite;
  }
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.status-text {
  font-weight: 500;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}
</style>

