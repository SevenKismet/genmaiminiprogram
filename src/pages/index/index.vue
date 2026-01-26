<template>
  <view class="content">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">轶事</text>
      <uni-badge text="new" type="error" size="small"></uni-badge>
    </view>
    
    <!-- 卡片列表 -->
    <view class="card-list">
      <!-- 卡片项 -->
      <view 
        v-for="(item, index) in cardList" 
        :key="item.id" 
        class="card-item"
        @click="navigateToDetail(item.id)"
      >
        <!-- 卡片图片 -->
        <view class="card-image-wrapper">
          <image 
            v-if="item.image" 
            :src="item.image" 
            class="card-image"
            mode="aspectFill"
          ></image>
          <view v-else class="card-image-placeholder">
            <text class="placeholder-icon">📖</text>
            <text class="placeholder-text">暂无图片</text>
          </view>
        </view>
        
        <!-- 卡片内容 -->
        <view class="card-content">
          <!-- 标题 -->
          <text class="card-title">{{ item.title }}</text>
          
          <!-- 摘要 -->
          <text class="card-summary">{{ item.summary }}</text>
          
          <!-- 元信息 -->
          <view class="card-meta">
            <text class="meta-item date">{{ item.date }}</text>
            <text class="meta-item views">{{ item.views }} 浏览</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 加载更多 -->
    <view class="load-more-container">
      <uni-load-more 
        :status="loadStatus" 
        :content-text="{
          contentdown: '上拉加载更多',
          contentrefresh: '加载中...',
          contentnomore: '没有更多数据了'
        }"
      ></uni-load-more>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      cardList: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 5,
      total: 20 // 模拟总数据量
    }
  },
  computed: {
    // 计算加载状态，用于uni-load-more组件
    loadStatus() {
      if (this.loading) {
        return 'loading';
      } else if (this.hasMore) {
        return 'more';
      } else {
        return 'noMore';
      }
    }
  },
  onLoad() {
    // 初始化加载数据
    this.loadData();
  },
  onPullDownRefresh() {
    // 下拉刷新
    this.refreshData();
  },
  onReachBottom() {
    // 上拉加载更多
    this.loadMore();
  },
  methods: {
    // 生成模拟数据
    generateMockData(page, pageSize) {
      const data = [];
      const startIndex = (page - 1) * pageSize + 1;
      const endIndex = Math.min(page * pageSize, this.total);
      
      for (let i = startIndex; i <= endIndex; i++) {
        data.push({
          id: i,
          title: `家族故事 ${i}`,
          image: i % 3 === 0 ? '/static/logo.png' : '', // 模拟部分有图部分无图
          summary: `这是第 ${i} 个家族故事的摘要内容，讲述了家族中的种种轶事和传奇经历，展现了家族的历史和文化底蕴...`,
          date: `2026-01-${25 - i % 10}`,
          views: Math.floor(Math.random() * 5000) + 100 // 随机浏览量
        });
      }
      
      return data;
    },
    
    // 加载数据
    loadData() {
      this.loading = true;
      
      // 模拟异步请求
      setTimeout(() => {
        const data = this.generateMockData(this.page, this.pageSize);
        this.cardList = data;
        this.loading = false;
      }, 1000);
    },
    
    // 刷新数据
    refreshData() {
      this.page = 1;
      this.hasMore = true;
      
      // 模拟异步请求
      setTimeout(() => {
        const data = this.generateMockData(this.page, this.pageSize);
        this.cardList = data;
        // 结束下拉刷新
        uni.stopPullDownRefresh();
      }, 1000);
    },
    
    // 加载更多
    loadMore() {
      if (this.loading || !this.hasMore) {
        return;
      }
      
      this.loading = true;
      this.page++;
      
      // 模拟异步请求
      setTimeout(() => {
        const data = this.generateMockData(this.page, this.pageSize);
        
        if (data.length > 0) {
          this.cardList = this.cardList.concat(data);
          // 检查是否还有更多数据
          this.hasMore = this.cardList.length < this.total;
        } else {
          this.hasMore = false;
        }
        
        this.loading = false;
      }, 1000);
    },
    
    // 跳转到详情页
    navigateToDetail(id) {
      uni.navigateTo({
        url: `/pages/detail/detail?id=${id}`
      });
    }
  }
}
</script>

<style scoped>
/* 全局样式 */
.content {
  background-color: #f0f2f5;
  min-height: 100vh;
  padding-bottom: 20rpx;
}

/* 页面标题 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #ffffff;
}

/* 卡片列表 */
.card-list {
  padding: 20rpx;
}

/* 卡片项 */
.card-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  cursor: pointer;
}

.card-item:active {
  transform: translateY(2rpx);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

/* 卡片图片 */
.card-image-wrapper {
  width: 100%;
  height: 300rpx;
  position: relative;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

.card-item:active .card-image {
  transform: scale(1.02);
}

/* 图片占位符 */
.card-image-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999999;
}

.placeholder-icon {
  font-size: 64rpx;
  margin-bottom: 10rpx;
}

.placeholder-text {
  font-size: 24rpx;
  color: #666666;
}

/* 卡片内容 */
.card-content {
  padding: 24rpx;
}

/* 卡片标题 */
.card-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  line-height: 48rpx;
  margin-bottom: 12rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* 卡片摘要 */
.card-summary {
  font-size: 26rpx;
  color: #666666;
  line-height: 42rpx;
  margin-bottom: 16rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* 卡片元信息 */
.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.meta-item {
  font-size: 22rpx;
  color: #999999;
}

.meta-item.date {
  display: flex;
  align-items: center;
}

.meta-item.views {
  display: flex;
  align-items: center;
}

/* 加载更多 */
.load-more-container {
  padding: 30rpx 0;
  background-color: #f0f2f5;
}
</style>
