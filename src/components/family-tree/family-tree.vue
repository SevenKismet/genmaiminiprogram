<!-- src/components/family-tree/family-tree.vue -->
<template>
  <view class="family-tree">
    <!-- 顶部栏 -->
    <view class="header-bar">
      <view class="title-wrap">
        <text class="title">张氏家族族谱</text>
        <text class="tip">点击节点查看，点击圆点展开/折叠</text>
      </view>
    </view>

    <!-- 根节点选择 -->
    <view class="root-selector">
      <scroll-view scroll-x class="root-scroll">
        <view 
          class="root-pill"
          :class="{ active: selectedRootIds.length === rootInfos.length }"
          @click="selectAll"
        >
          <text class="pill-text">全部</text>
          <text class="pill-count">{{ totalCount }}</text>
        </view>
        
        <view 
          v-for="(root, idx) in rootInfos"
          :key="root.id"
          class="root-pill"
          :class="{ active: isOnlySelected(root.id) }"
          @click="selectRoot(root.id)"
        >
          <text class="pill-tag">{{ getTag(idx) }}</text>
          <text class="pill-name">{{ root.name }}</text>
          <text class="pill-count">{{ root.descendantCount }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 内容区 -->
    <view v-if="loading" class="status">
      <text>加载中...</text>
    </view>
    
    <view v-else-if="error" class="status">
      <text>{{ error }}</text>
      <button @click="loadData">重试</button>
    </view>

    <scroll-view
      v-else
      class="tree-scroll"
      scroll-x
      scroll-y
      :scroll-left="scrollLeft"
      :scroll-top="scrollTop"
    >
      <view class="tree-content" :style="contentStyle">
        <!-- 思维导图风格连线 -->
        <canvas
          canvas-id="tree-lines"
          class="lines-canvas"
          :style="canvasStyle"
        />
        
        <view class="nodes-layer">
          <tree-node-component
            v-for="node in visibleNodes"
            :key="node.id"
            :node="node"
            :root-index="getRootIndex(node)"
            @toggle="handleToggle"
            @select="handleSelect"
          />
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue';
import type { Person, TreeNode, RootInfo } from '@/types/tree';
import { fetchFamilyTree } from '@/mock';
import { TreeLayoutEngine } from './tree-layout';
import TreeNodeComponent from './tree-node.vue';

const loading = ref(false);
const error = ref('');
const persons = ref<Person[]>([]);
const nodes = ref<TreeNode[]>([]);
const lines = ref<any[]>([]);
const rootInfos = ref<RootInfo[]>([]);
const selectedRootIds = ref<string[]>([]);
const scrollTop = ref(0);
const scrollLeft = ref(0);

const layoutEngine = new TreeLayoutEngine();

const visibleNodes = computed(() => nodes.value.filter(n => n.visible));
const totalCount = computed(() => persons.value.length);

const contentStyle = computed(() => {
  if (nodes.value.length === 0) return { width: '100%', height: '100%' };
  const maxX = Math.max(...nodes.value.map(n => n.x)) + 200;
  const maxY = Math.max(...nodes.value.map(n => n.y)) + 150;
  return {
    width: `${maxX}rpx`,
    height: `${maxY}rpx`,
  };
});

const canvasStyle = computed(() => ({
  width: contentStyle.value.width,
  height: contentStyle.value.height,
}));

// 加载数据
const loadData = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    const data = await fetchFamilyTree(selectedRootIds.value);
    persons.value = data;
    
    const result = layoutEngine.buildTree(data);
    nodes.value = result.nodes;
    lines.value = result.lines;
    rootInfos.value = result.rootInfos;
    
    if (selectedRootIds.value.length === 0) {
      selectedRootIds.value = result.rootInfos.map(r => r.id);
    }
    
    await nextTick();
    setTimeout(drawLines, 50);
    
  } catch (err) {
    console.error(err);
    error.value = '加载失败';
  } finally {
    loading.value = false;
  }
};

// 绘制思维导图风格线条 - 贝塞尔曲线
const drawLines = () => {
  const ctx = uni.createCanvasContext('tree-lines');
  
  // 获取画布实际尺寸
  const width = parseInt(canvasStyle.value.width);
  const height = parseInt(canvasStyle.value.height);
  ctx.clearRect(0, 0, width, height);
  
  lines.value.forEach((line: any) => {
    // 思维导图风格：从父节点右侧中心到子节点左侧中心的平滑曲线
    const startX = line.fromX;
    const startY = line.fromY;
    const endX = line.toX;
    const endY = line.toY;
    
    // 控制点 - 创建S形曲线
    const controlX1 = startX + (endX - startX) * 0.5;
    const controlY1 = startY;
    const controlX2 = startX + (endX - startX) * 0.5;
    const controlY2 = endY;
    
    ctx.beginPath();
    ctx.strokeStyle = '#c9b896';
    ctx.lineWidth = 1.5;
    
    // 三次贝塞尔曲线
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(controlX1, controlY1, controlX2, controlY2, endX, endY);
    
    ctx.stroke();
    
    // 添加渐变效果
    const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
    gradient.addColorStop(0, '#d4af37');
    gradient.addColorStop(1, '#c9b896');
    ctx.strokeStyle = gradient;
    ctx.stroke();
  });
  
  ctx.draw();
};

// 关键修复：处理折叠
const handleToggle = async (node: TreeNode) => {
  console.log('Toggle:', node.person.name, 'Current expanded:', node.expanded);
  
  // 使用布局引擎的切换方法
  const result = layoutEngine.toggleNode(node.id, persons.value);
  
  // 更新响应式数据
  nodes.value = result.nodes;
  lines.value = result.lines;
  
  console.log('After toggle:', nodes.value.find(n => n.id === node.id)?.expanded);
  
  // 等待DOM更新后重绘线条
  await nextTick();
  setTimeout(drawLines, 50);
};

// 选择操作
const selectAll = () => {
  selectedRootIds.value = rootInfos.value.map(r => r.id);
  loadData();
};

const selectRoot = (id: string) => {
  selectedRootIds.value = [id];
  loadData();
};

const isOnlySelected = (id: string) => {
  return selectedRootIds.value.length === 1 && selectedRootIds.value[0] === id;
};

const getTag = (idx: number) => ['长房', '二房', '三房'][idx] || `${idx + 1}房`;

const getRootIndex = (node: TreeNode) => {
  let root = node;
  while (root.parent) root = root.parent;
  return rootInfos.value.findIndex(r => r.id === root.id);
};

const handleSelect = (node: TreeNode) => {
  console.log('Selected:', node.person.name);
  uni.showToast({ 
    title: `${node.person.name} ${node.expanded ? '展开' : '折叠'}`,
    icon: 'none',
    duration: 1500
  });
};

// 监听数据变化重绘
watch(() => nodes.value.length, () => {
  nextTick(drawLines);
});

onMounted(loadData);
</script>

<style lang="scss" scoped>
.family-tree {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #faf8f0;
}

.header-bar {
  padding: 20rpx 24rpx;
  background: #5d4037;
  
  .title-wrap {
    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #fff;
      display: block;
    }
    
    .tip {
      font-size: 22rpx;
      color: rgba(255,255,255,0.7);
      margin-top: 8rpx;
      display: block;
    }
  }
}

.root-selector {
  padding: 16rpx;
  background: #fff;
  border-bottom: 1rpx solid #eee;
}

.root-scroll {
  white-space: nowrap;
}

.root-pill {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 20rpx;
  margin-right: 12rpx;
  background: #f5f5f5;
  border-radius: 24rpx;
  
  &.active {
    background: #5d4037;
    
    .pill-text, .pill-name, .pill-count, .pill-tag {
      color: #fff;
    }
  }
  
  .pill-tag {
    font-size: 18rpx;
    color: #d4af37;
    background: rgba(212, 175, 55, 0.1);
    padding: 2rpx 8rpx;
    border-radius: 4rpx;
  }
  
  .pill-text, .pill-name {
    font-size: 26rpx;
    color: #333;
  }
  
  .pill-count {
    font-size: 20rpx;
    color: #999;
    background: rgba(0,0,0,0.05);
    padding: 2rpx 10rpx;
    border-radius: 10rpx;
  }
}

.status {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666;
  
  button {
    margin-top: 20rpx;
    padding: 16rpx 40rpx;
    background: #5d4037;
    color: #fff;
    border-radius: 8rpx;
  }
}

.tree-scroll {
  flex: 1;
}

.tree-content {
  position: relative;
  min-width: 100%;
  min-height: 100%;
}

.lines-canvas {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 1;
}

.nodes-layer {
  position: relative;
  z-index: 10;
}
</style>