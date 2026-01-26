<!-- src/pages/index/index.vue -->
<template>
  <view class="container">
    
    <!-- 族谱组件 -->
    <family-tree />
  </view>
</template>

<script setup>
import FamilyTree from '@/components/family-tree/family-tree.vue';
</script>

<style lang="scss" scoped>
.container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  padding: 20rpx 32rpx;
  background: #5d4037;
  
  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #fff;
    display: block;
  }
  
  .subtitle {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.7);
    margin-top: 8rpx;
    display: block;
  }
}
</style>