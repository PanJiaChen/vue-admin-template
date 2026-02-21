<template>
  <el-card class="log-panel-card" :style="emptyStyle">
    <div slot="header" class="card-header"><i class="fas fa-scroll" />
      <span>实时日志</span>
      <el-tag v-if="logs.length > 0" size="mini" type="info" class="log-count">{{ logs.length }}</el-tag>
    </div>
    <div class="log-container">
      <template v-if="logs.length > 0">
        <div
          v-for="(log, index) in visibleLogs"
          :key="index"
          class="log-item"
          :class="{ 'highlight-log': index === 0 }"
        >
          <div class="log-icon">
            <i :class="getLogIcon(log.type)" :style="{ color: getLogColor(log.type) }" />
          </div>
          <div class="log-content">
            <strong>{{ log.timestamp }}</strong> {{ log.content }}
          </div>
        </div>
        <div v-if="logs.length > maxVisibleLogs" class="log-more">
          还有 {{ logs.length - maxVisibleLogs }} 条日志未显示...
        </div>
      </template>
      <div v-else class="empty-log">
        <i class="fas fa-inbox" />
        <p>暂无日志数据</p>
      </div>
    </div>
  </el-card>
</template>

<script>
export default {
  name: 'LogPanel',
  props: {
    logs: {
      type: Array,
      required: true
    },
    // 新增高度适配属性
    initialHeight: {
      type: String,
      default: '100%'
    }
  },
  data() {
    return {
      maxVisibleLogs: 15 // 最大显示日志数量
    }
  },
  computed: {
    visibleLogs() {
      return this.logs.slice(0, this.maxVisibleLogs)
    },
    emptyStyle() {
      // 没有日志时使用初始高度
      return this.logs.length === 0 ? { height: this.initialHeight } : {}
    }
  },
  methods: {
    getLogIcon(type) {
      if (type === 'operation') {
        return 'fas fa-user'
      } else if (type === 'error') {
        return 'fas fa-exclamation-circle'// 或者 'fas fa-times-circle'、'fas fa-bug' 等
      } else {
        return 'fas fa-server'// 默认为其他类型，比如 'system'
      }
    },

    getLogColor(type) {
      if (type === 'operation') {
        return '#2c7dfa'
      } else if (type === 'error') {
        return '#ff4d4f'// 红色系，表示错误
      } else {
        return '#00d084' // 默认颜色
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.log-panel-card {
  background: rgba(10, 42, 79, 0.7);
  border: none;
  color: white;
  display: flex;
  flex-direction: column;
  //  margin-bottom: 40px; /* 添加底部外边距 */

  // 默认高度（有内容时）
  &:not([style*="height"]) {
    height: auto;
    min-height: 200px; // 最小高度保证美观
    max-height: 100%; // 不超过父容器
  }

  ::v-deep .el-card__header {
    background: transparent;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding: 15px 20px;
    flex-shrink: 0; // 防止标题栏被压缩
  }

  ::v-deep .el-card__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 0;
  }
}

.card-header {
  display: flex;
  align-items: center;
  font-size: 18px;

  i {
    margin-right: 8px;
    font-size: 20px;
  }
}

.log-count {
  margin-left: 10px;
  font-size: 12px;
}

.log-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  overflow: hidden; // 改为hidden防止滚动条
  // padding-bottom: 40px; /* 添加底部内边距 */
}

.log-item {
  padding: 12px 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  gap: 10px;
  font-size: 16px;
  transition: all 0.3s ease;

  &.highlight-log {
    background: rgba(44, 125, 250, 0.15);
    border-left: 3px solid #2c7dfa;
    border-radius: 4px;
    margin: 0 0 5px 0;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);

    .log-content {
      font-weight: 500;
    }
  }
}

.empty-log {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.5);
  padding: 20px;

  i {
    font-size: 48px;
    margin-bottom: 15px;
    opacity: 0.5;
  }

  p {
    font-size: 16px;
    margin: 0;
  }
}

.log-icon {
  width: 24px;
  text-align: center;
  font-size: 16px;
  flex-shrink: 0;
}

.log-content {
  flex: 1;
  word-break: break-word;
  line-height: 1.5;
}

.log-more {
  padding: 8px 15px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  margin-top: 5px;
  flex-shrink: 0;
}
</style>
