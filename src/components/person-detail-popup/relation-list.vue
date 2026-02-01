<!-- src/components/person-detail-popup/relation-list.vue -->
<template>
  <view class="relation-list">
    <text class="list-title">{{ title }}</text>
    <view
      v-for="item in items"
      :key="item.id"
      class="relation-item"
      @click="onClick(item)"
    >
      <image class="avatar" :src="item.photoUrl || '/static/default-avatar.png'" />
      <view class="info">
        <text class="name">{{ item.name }}</text>
        <text class="meta">{{ item.gender === 'M' ? '男' : '女' }} · 第{{ item.generation }}代</text>
      </view>
      <text class="arrow">›</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { Person } from '@/types/tree';

defineProps<{
  title: string;
  items: Person[];
}>();

const emit = defineEmits<{
  select: [person: Person];
}>();

const onClick = (person: Person) => {
  emit('select', person);
};
</script>

<style lang="scss" scoped>
.relation-list {
  margin-bottom: 24rpx;
  .list-title { font-size: 26rpx; color: #999; margin-bottom: 16rpx; padding: 0 8rpx; }
  .relation-item {
    display: flex;
    align-items: center;
    padding: 16rpx;
    background: #fff;
    border-radius: 12rpx;
    margin-bottom: 12rpx;
    &:active { background: #f5f5f5; }
    .avatar { width: 60rpx; height: 60rpx; border-radius: 50%; margin-right: 16rpx; }
    .info { flex: 1;
      .name { font-size: 28rpx; color: #333; }
      .meta { font-size: 24rpx; color: #999; margin-top: 4rpx; }
    }
    .arrow { font-size: 32rpx; color: #ccc; }
  }
}
</script>