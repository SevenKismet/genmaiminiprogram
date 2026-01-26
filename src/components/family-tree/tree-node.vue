<!-- src/components/family-tree/tree-node.vue -->
<template>
  <view 
    class="tree-node"
    :class="{ 
      'is-root': node.isRootNode,
      'has-children': hasChildren,
      'collapsed': hasChildren && !node.expanded 
    }"
    :style="nodeStyle"
    @click="onClick"
  >
    <view class="node-inner">
      <!-- 根节点标签 -->
      <view v-if="node.isRootNode" class="root-badge">
        {{ rootTag }}
      </view>
      
      <!-- 内容 -->
      <view class="content">
        <text class="name">{{ node.person.name }}</text>
        <text class="meta">{{ generationText }} · {{ lifespan }}</text>
      </view>
      
      <!-- 展开/折叠指示器 -->
      <view 
        v-if="hasChildren"
        class="toggle-dot"
        :class="{ expanded: node.expanded }"
        @click.stop="onToggle"
      >
        <text class="dot-icon">{{ node.expanded ? '−' : '+' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { TreeNode } from '@/types/tree';

const props = defineProps<{
  node: TreeNode;
  rootIndex?: number;
}>();

const emit = defineEmits(['toggle', 'select']);

const hasChildren = computed(() => props.node.children.length > 0);

const rootTag = computed(() => {
  if (!props.node.isRootNode) return '';
  const tags = ['长房', '二房', '三房'];
  return tags[props.rootIndex || 0] || `${(props.rootIndex || 0) + 1}房`;
});

const generationText = computed(() => `第${props.node.person.generation}代`);

const lifespan = computed(() => {
  const { birthYear, deathYear } = props.node.person;
  if (!birthYear) return '?';
  return `${birthYear}-${deathYear || ''}`;
});

const nodeStyle = computed(() => ({
  position: 'absolute',
  left: `${props.node.x}rpx`,
  top: `${props.node.y}rpx`,
  width: '140rpx',
  opacity: props.node.visible ? 1 : 0,
  pointerEvents: props.node.visible ? 'auto' : 'none',
  zIndex: props.node.isRootNode ? 20 : 10,
}));

const onClick = () => emit('select', props.node);
const onToggle = () => emit('toggle', props.node);
</script>

<style lang="scss" scoped>
.tree-node {
  transition: opacity 0.2s ease;
  
  &.is-root {
    .node-inner {
      border-color: #d4af37;
      background: linear-gradient(135deg, #fff9e6 0%, #fff 100%);
    }
  }
  
  &.has-children {
    .node-inner {
      padding-right: 24rpx;
    }
  }
}

.node-inner {
  position: relative;
  background: #fff;
  border: 1rpx solid #ddd;
  border-radius: 8rpx;
  padding: 8rpx 12rpx;
  box-shadow: 0 1rpx 4rpx rgba(0,0,0,0.08);
  min-height: 70rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  
  &:active {
    transform: scale(0.96);
  }
}

.root-badge {
  position: absolute;
  top: -14rpx;
  left: 8rpx;
  background: #d4af37;
  color: #fff;
  font-size: 18rpx;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  font-weight: 500;
  white-space: nowrap;
}

.content {
  .name {
    font-size: 26rpx;
    font-weight: 500;
    color: #333;
    line-height: 1.2;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .meta {
    font-size: 18rpx;
    color: #999;
    margin-top: 4rpx;
    display: block;
    line-height: 1.2;
  }
}

.toggle-dot {
  position: absolute;
  right: -12rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 28rpx;
  height: 28rpx;
  background: #5d4037;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2rpx 4rpx rgba(0,0,0,0.2);
  z-index: 30;
  
  &.expanded {
    background: #999;
  }
  
  .dot-icon {
    font-size: 20rpx;
    color: #fff;
    line-height: 1;
    font-weight: bold;
  }
}
</style>