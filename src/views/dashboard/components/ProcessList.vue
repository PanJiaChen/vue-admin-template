<template>
  <el-card class="process-list-card">
    <div slot="header" class="card-header">
      <i class="fas fa-list-check" />
      <span>洗消进度追踪</span>
      <el-tag size="mini" :type="gastrointestinalProcesses.length > 0 ? 'success' : 'info'" class="log-count">
        {{ gastrointestinalProcesses.length+respiratoryProcesses.length }}
      </el-tag>
    </div>

    <div class="process-categories">
      <!-- 胃肠镜洗消进度 -->
      <div class="process-category">
        <h3 class="category-title">
          🩺胃肠镜洗消进度
          <el-tag size="mini" :type="gastrointestinalProcesses.length > 0 ? 'success' : 'info'" class="count-tag">
            {{ gastrointestinalProcesses.length }}
          </el-tag>
        </h3>
        <div class="process-container">
          <div
            v-for="process in gastrointestinalProcesses"
            :key="process.id"
            class="process-item"
            :style="{ borderLeftColor: getStatusColor(process.status) }"
          >
            <div class="process-tag" :style="{ background: getStatusColor(process.status) }">
              {{ getStatusText(process.status) }}
            </div>

            <div class="process-content">
              <h4>{{ process.name }}</h4>

              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{
                    width: `${(process.currentStep / process.steps.length) * 100}%`,
                    background: `linear-gradient(90deg, ${getStatusColor(process.status)} 0%, #6aafff 100%)`
                  }"
                />
              </div>
              <div class="process-info">
                <span>{{ process.steps[process.currentStep - 1] }}</span>
                <span>{{ process.startTime }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 呼吸镜洗消进度 -->
      <div class="process-category">
        <h3 class="category-title">
          🫁 呼吸镜洗消进度
          <el-tag size="mini" :type="respiratoryProcesses.length > 0 ? 'success' : 'info'" class="count-tag">
            {{ respiratoryProcesses.length }}
          </el-tag>
        </h3>
        <div class="process-container">
          <div
            v-for="process in respiratoryProcesses"
            :key="process.id"
            class="process-item"
            :style="{ borderLeftColor: getStatusColor(process.status) }"
          >
            <div class="process-tag" :style="{ background: getStatusColor(process.status) }">
              {{ getStatusText(process.status) }}
            </div>

            <div class="process-content">
              <h4>{{ process.name }}</h4>

              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{
                    width: `${(process.currentStep / process.steps.length) * 100}%`,
                    background: `linear-gradient(90deg, ${getStatusColor(process.status)} 0%, #6aafff 100%)`
                  }"
                />
              </div>

              <div class="process-info">
                <span>{{ process.steps[process.currentStep - 1] }}</span>
                <span>{{ process.startTime }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script>
export default {
  name: 'ProcessList',
  props: {
    processes: {
      type: Array,
      required: true
    }
  },
  computed: {
    // 胃肠镜处理流程
    gastrointestinalProcesses() {
      return this.processes.filter(process =>
        process.name.includes('胃镜') || process.name.includes('肠镜')
      )
    },
    // 呼吸镜处理流程
    respiratoryProcesses() {
      return this.processes.filter(process =>
        process.name.includes('支气管镜')
      )
    }
  },
  methods: {
    getStatusColor(status) {
      const colors = {
        completed: '#00d084',
        waiting: '#ffb946',
        processing: '#2c7dfa'
      }
      return colors[status] || '#2c7dfa'
    },
    getStatusText(status) {
      const texts = {
        completed: '已完成',
        waiting: '待处理',
        processing: '进行中'
      }
      return texts[status] || status
    }
  }
}
</script>

<style lang="scss" scoped>
.process-list-card {
  height: 100%;
  background: rgba(10, 42, 79, 0.7);
  border: none;
  color: white;

  ::v-deep .el-card__header {
    background: transparent;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding: 15px 20px;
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
}
.log-count {
  margin-left: 10px;
  font-size: 12px;
}

.process-categories {
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
}

.process-category {
  flex: 1;
  margin-bottom: 15px;

  &:last-child {
    margin-bottom: 0;
  }
}

.category-title {
  margin: 0 0 10px 15px;
  font-size: 16px;
  color: #2c7dfa;
  display: flex;
  align-items: center;
  gap: 8px;

  .count-tag {
    margin-left: 4px;
    font-size: 12px;
    height: 20px;
    line-height: 20px;
    padding: 0 6px;

    &.el-tag--success {
      background: rgba(0, 208, 132, 0.1);
      border-color: rgba(0, 208, 132, 0.3);
      color: #00d084;
    }
    &.el-tag--info {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.2);
      color: rgba(255, 255, 255, 0.8);
    }
  }
}

.process-container {
  height: calc(100% - 30px);
  overflow-y: auto;
  padding-right: 10px;

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 4px;
  }
}

.process-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border-left: 4px solid;
  transition: all 0.2s;
  margin-bottom: 10px;
  cursor: pointer;

  &:hover {
    transform: translateX(5px);
    background: rgba(255, 255, 255, 0.1);
  }
}

.process-tag {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  color: white;
}

.process-content {
  flex: 1;

  h4 {
    margin: 0 0 5px 0;
    font-size: 18px;
  }
}

.progress-bar {
  width: 100%;
  height: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin: 5px 0;
}

.progress-fill {
  height: 100%;
  transition: width 0.5s ease;
}

.process-info {
  display: flex;
  justify-content: space-between;
  font-size: 16px;
  opacity: 0.8;
}
</style>
