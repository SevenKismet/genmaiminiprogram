<!-- components/person-detail-popup/info-item.vue -->
<template>
  <view class="info-item">
    <text class="label">{{ label }}</text>
    <text class="value">{{ displayValue }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue';

defineProps({
  label: String,
  value: String,
});

const displayValue = computed(() => {
  return props.value || '未填写';
});
</script>

<style lang="scss" scoped>
.info-item {
  display: flex;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
  
  .label {
    font-size: 28rpx;
    color: #666;
  }
  
  .value {
    font-size: 28rpx;
    color: #333;
    max-width: 60%;
    text-align: right;
  }
}
</script>