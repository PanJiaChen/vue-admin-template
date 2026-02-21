<template>
  <div class="stats-card" :style="{ borderLeftColor: color }">
    <div class="stat-icon">
      <i :class="icon" :style="{ color: color }" />
    </div>
    <div class="stat-content">
      <div class="stat-value">{{ value }}</div>
      <div class="stat-label">{{ label }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StatsCard',
  props: {
    icon: {
      type: String,
      required: true
    },
    value: {
      type: [Number, String],
      required: true
    },
    label: {
      type: String,
      required: true
    },
    color: {
      type: String,
      default: '#2c7dfa'
    }
  }
}
</script>

<style lang="scss" scoped>
.stats-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-left: 4px solid;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
}

.stat-icon {
  font-size: 24px;
}

.stat-content {
  .stat-value {
    font-size: 24px;
    font-weight: bold;
    line-height: 1;
  }

  .stat-label {
    font-size: 14px;
    opacity: 0.8;
  }
}
</style>
