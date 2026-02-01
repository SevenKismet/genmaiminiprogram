<!-- src/components/family-tree/family-tree.vue -->
<template>
  <view class="family-tree">
    <!-- 顶部栏 -->
    <view class="header-bar">
      <view class="title-wrap">
        <text class="title">张氏家族族谱</text>
        <text class="tip">双指缩放，单指拖动，点击圆点展开/折叠</text>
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

    <!-- 缩放控制条 -->
    <view class="zoom-bar">
      <text class="zoom-btn" @click="zoomOut">−</text>
      <slider 
        class="zoom-slider"
        :value="scale * 100"
        :min="50"
        :max="200"
        :block-size="16"
        @change="onZoomChange"
      />
      <text class="zoom-btn" @click="zoomIn">+</text>
      <text class="zoom-text">{{ Math.round(scale * 100) }}%</text>
    </view>

    <!-- 内容区 -->
    <view v-if="loading" class="status">
      <text>加载中...</text>
    </view>
    
    <view v-else-if="error" class="status">
      <text>{{ error }}</text>
      <button @click="loadData">重试</button>
    </view>

    <!-- 手势容器 -->
    <view 
      v-else
      class="gesture-container"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
    >
      <!-- 可视区域 -->
      <scroll-view
        class="tree-scroll"
        scroll-x
        :scroll-left="scrollLeft"
        scroll-y
        :scroll-top="scrollTop"
        :scroll-with-animation="false"
      >
        <!-- 缩放容器 -->
        <view 
          class="scale-container"
          :style="scaleStyle"
        >
          <view class="tree-content" :style="contentStyle">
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
        </view>
      </scroll-view>
      <person-detail-popup
            v-model="showDetail"
            :person-id="selectedNodeId"
            @edit="handleEdit"
            @add-relation="handleAddRelation"
        />
    </view>

    <!-- 快速操作按钮 -->
    <view class="fab-buttons">
      <view class="fab-btn" @click="resetView">
        <text class="fab-icon">⌖</text>
      </view>
      <view class="fab-btn primary" @click="fitToScreen">
        <text class="fab-icon">⊡</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import type { Person, TreeNode, RootInfo } from '@/types/tree';
import { fetchFamilyTree } from '@/mock';
import { TreeLayoutEngine } from './tree-layout';
import TreeNodeComponent from './tree-node.vue';

// ============ 数据状态 ============
const loading = ref(false);
const error = ref('');
const persons = ref<Person[]>([]);
const nodes = ref<TreeNode[]>([]);
const lines = ref<any[]>([]);
const rootInfos = ref<RootInfo[]>([]);
const selectedRootIds = ref<string[]>([]);

// ============ 视图状态 ============
const scale = ref(1);
const scrollTop = ref(0);
const scrollLeft = ref(0);

// ============ 手势状态 ============
const touches = ref<Touch[]>([]);
const lastTouches = ref<Touch[]>([]);
const isDragging = ref(false);
const isScaling = ref(false);
const dragStartX = ref(0);
const dragStartY = ref(0);
const lastScale = ref(1);

const layoutEngine = new TreeLayoutEngine();

// ============ 计算属性 ============
const visibleNodes = computed(() => nodes.value.filter(n => n.visible));
const totalCount = computed(() => persons.value.length);

const scaleStyle = computed(() => ({
  transform: `scale(${scale.value})`,
  transformOrigin: '0 0',
  width: 'fit-content',
  height: 'fit-content',
}));

const contentStyle = computed(() => {
  if (nodes.value.length === 0) return {};
  const maxX = Math.max(...nodes.value.map(n => n.x)) + 200;
  const maxY = Math.max(...nodes.value.map(n => n.y)) + 150;
  return {
    width: `${maxX}rpx`,
    height: `${maxY}rpx`,
  };
});

const canvasStyle = computed(() => ({
  width: contentStyle.value.width || '100%',
  height: contentStyle.value.height || '100%',
}));

// ============ 方法 ============

/**
 * 加载数据
 */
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

/**
 * 绘制连线
 */
const drawLines = () => {
  const ctx = uni.createCanvasContext('tree-lines');
  const width = parseInt(canvasStyle.value.width) || 1000;
  const height = parseInt(canvasStyle.value.height) || 1000;
  
  ctx.clearRect(0, 0, width, height);
  
  lines.value.forEach((line: any) => {
    const startX = line.fromX;
    const startY = line.fromY;
    const endX = line.toX;
    const endY = line.toY;
    
    const cp1x = startX + (endX - startX) * 0.5;
    const cp1y = startY;
    const cp2x = startX + (endX - startX) * 0.5;
    const cp2y = endY;
    
    ctx.beginPath();
    ctx.strokeStyle = '#c9b896';
    ctx.lineWidth = 1.5;
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
    ctx.stroke();
  });
  
  ctx.draw();
};

// ============ 手势处理 ============

/**
 * 触摸开始
 */
const onTouchStart = (e: TouchEvent) => {
  const touchList = Array.from(e.touches);
  
  if (touchList.length === 1) {
    // 单指 - 开始拖动
    isDragging.value = true;
    isScaling.value = false;
    dragStartX.value = scrollLeft.value + touchList[0].clientX;
    dragStartY.value = scrollTop.value + touchList[0].clientY;
    touches.value = touchList;
    
  } else if (touchList.length === 2) {
    // 双指 - 开始缩放
    isDragging.value = false;
    isScaling.value = true;
    lastTouches.value = touchList;
    lastScale.value = scale.value;
  }
};

/**
 * 触摸移动
 */
const onTouchMove = (e: TouchEvent) => {
  e.preventDefault(); // 阻止默认滚动
  
  const touchList = Array.from(e.touches);
  
  if (touchList.length === 1 && isDragging.value && !isScaling.value) {
    // 单指拖动
    const deltaX = dragStartX.value - touchList[0].clientX;
    const deltaY = dragStartY.value - touchList[0].clientY;
    
    scrollLeft.value = Math.max(0, deltaX);
    scrollTop.value = Math.max(0, deltaY);
    
  } else if (touchList.length === 2 && isScaling.value) {
    // 双指缩放
    const lastDistance = getTouchDistance(lastTouches.value[0], lastTouches.value[1]);
    const currentDistance = getTouchDistance(touchList[0], touchList[1]);
    
    if (lastDistance > 0) {
      const ratio = currentDistance / lastDistance;
      const newScale = Math.max(0.5, Math.min(2, lastScale.value * ratio));
      scale.value = newScale;
    }
  }
};

/**
 * 触摸结束
 */
const onTouchEnd = (e: TouchEvent) => {
  const remainingTouches = Array.from(e.touches);
  
  if (remainingTouches.length === 0) {
    // 全部手指离开
    isDragging.value = false;
    isScaling.value = false;
    touches.value = [];
    lastTouches.value = [];
    
    // 延迟重绘线条（缩放后）
    nextTick(() => {
      setTimeout(drawLines, 100);
    });
    
  } else if (remainingTouches.length === 1 && isScaling.value) {
    // 从双指变为单指，切换为拖动模式
    isScaling.value = false;
    isDragging.value = true;
    dragStartX.value = scrollLeft.value + remainingTouches[0].clientX;
    dragStartY.value = scrollTop.value + remainingTouches[0].clientY;
  }
};

/**
 * 计算双指距离
 */
const getTouchDistance = (t1: Touch, t2: Touch): number => {
  if (!t1 || !t2) return 0;
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.sqrt(dx * dx + dy * dy);
};

// ============ 缩放控制 ============

const zoomIn = () => {
  scale.value = Math.min(2, scale.value + 0.1);
  nextTick(() => setTimeout(drawLines, 100));
};

const zoomOut = () => {
  scale.value = Math.max(0.5, scale.value - 0.1);
  nextTick(() => setTimeout(drawLines, 100));
};

const onZoomChange = (e: any) => {
  scale.value = e.detail.value / 100;
  nextTick(() => setTimeout(drawLines, 100));
};

const resetView = () => {
  scale.value = 1;
  scrollLeft.value = 0;
  scrollTop.value = 0;
};

const fitToScreen = () => {
  // 计算合适的缩放比例
  const containerWidth = uni.getSystemInfoSync().windowWidth;
  const contentWidth = parseInt(contentStyle.value.width) || 1000;
  const fitScale = Math.min(1, (containerWidth - 40) / contentWidth);
  scale.value = Math.max(0.5, fitScale);
  scrollLeft.value = 0;
  scrollTop.value = 0;
  nextTick(() => setTimeout(drawLines, 100));
};

// ============ 其他方法 ============

const handleToggle = async (node: TreeNode) => {
  const result = layoutEngine.toggleNode(node.id, persons.value);
  nodes.value = result.nodes;
  lines.value = result.lines;
  await nextTick();
  setTimeout(drawLines, 50);
};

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

// 添加状态
const showDetail = ref(false);
const selectedNodeId = ref('');

// 修改选择处理
const handleSelect = (node: TreeNode) => {
 console.log(node,'node的值');
  selectedNodeId.value = node.id;
  showDetail.value = true;
};

const handleEdit = (person: Person) => {
    console.log(person,'person的值');
  // 跳转到编辑页面
  uni.navigateTo({
    url: `/pages/person/edit?id=${person.id}&familyId=${person.familyId}`,
  });
};
const handleAddRelation = (person: Person) => {
  uni.showActionSheet({
    itemList: ['添加子女', '添加配偶', '添加父母'],
    success: (res) => {
      const modes = ['child', 'spouse', 'parent'];
      uni.navigateTo({
        url: `/pages/person/edit?mode=add&type=${modes[res.tapIndex]}&parentId=${person.id}&familyId=${person.familyId}`,
      });
    },
  });
};

onMounted(() => {
  loadData();
  uni.$on('person-updated', () => loadData());
});
</script>

<style lang="scss" scoped>
.family-tree {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #faf8f0;
  position: relative;
}

.header-bar {
  padding: 20rpx 24rpx;
  background: #5d4037;
  
  .title {
    font-size: 32rpx;
    font-weight: 600;
    color: #fff;
  }
  
  .tip {
    font-size: 22rpx;
    color: rgba(255,255,255,0.7);
    margin-top: 8rpx;
    display: block;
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
    
    text {
      color: #fff;
    }
  }
  
  .pill-tag {
    font-size: 18rpx;
    color: #d4af37;
    background: rgba(212,175,55,0.1);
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

// 缩放控制条
.zoom-bar {
  display: flex;
  align-items: center;
  padding: 12rpx 24rpx;
  background: #fff;
  border-bottom: 1rpx solid #eee;
  gap: 16rpx;
  
  .zoom-btn {
    width: 48rpx;
    height: 48rpx;
    background: #f5f5f5;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    color: #666;
    
    &:active {
      background: #e0e0e0;
    }
  }
  
  .zoom-slider {
    flex: 1;
  }
  
  .zoom-text {
    font-size: 24rpx;
    color: #666;
    min-width: 60rpx;
    text-align: right;
  }
}

.status {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  
  button {
    margin-top: 20rpx;
    padding: 16rpx 40rpx;
    background: #5d4037;
    color: #fff;
    border-radius: 8rpx;
  }
}

// 手势容器
.gesture-container {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.tree-scroll {
  width: 100%;
  height: 100%;
}

.scale-container {
  will-change: transform;
}

.tree-content {
  position: relative;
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

// 快速操作按钮
.fab-buttons {
  position: fixed;
  right: 24rpx;
  bottom: 120rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  z-index: 100;
  
  .fab-btn {
    width: 80rpx;
    height: 80rpx;
    background: #fff;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.15);
    
    &.primary {
      background: #5d4037;
      
      .fab-icon {
        color: #fff;
      }
    }
    
    &:active {
      transform: scale(0.9);
    }
    
    .fab-icon {
      font-size: 36rpx;
      color: #666;
    }
  }
}
</style>