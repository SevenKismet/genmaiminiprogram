<template>
  <view class="content">
    <!-- 文章封面 -->
    <view class="cover-section">
      <image 
        :src="articleDetail.image || '/static/logo.png'" 
        class="cover-image"
      ></image>
      <view class="cover-overlay">
        <text class="cover-title">{{ articleDetail.title }}</text>
      </view>
    </view>
    
    <!-- 文章内容 -->
    <view class="article-content">
      <!-- 文章标题 -->
      <text class="article-title">{{ articleDetail.title }}</text>
      
      <!-- 文章元信息 -->
      <view class="article-meta">
        <text class="meta-item">{{ articleDetail.date }}</text>
        <text class="meta-item">{{ articleDetail.views }} 浏览</text>
        <text class="meta-item">{{ articleDetail.author }}</text>
      </view>
      
      <!-- 文章正文 -->
      <view class="article-body">
        <!-- 文章摘要 -->
        <view class="summary-section">
          <text class="section-title">摘要</text>
          <text class="summary-content">{{ articleDetail.summary }}</text>
        </view>
        
        <!-- 文章详情 -->
        <view class="detail-section">
          <text class="section-title">正文</text>
          <text class="detail-content">
            {{ articleDetail.content }}
          </text>
        </view>
        
        <!-- 相关标签 -->
        <view v-if="articleDetail.tags && articleDetail.tags.length > 0" class="tags-section">
          <text class="section-title">标签</text>
          <view>
            <uni-tag class="tag-item" v-for="(tag, index) in articleDetail.tags" type="primary" :key="index" :text="tag"></uni-tag>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 底部操作栏 -->
    <view class="action-bar">
      <view class="action-item">
        <text class="action-icon">👍</text>
        <text class="action-text">{{ articleDetail.likes }}</text>
      </view>
      <view class="action-item">
        <text class="action-icon">💬</text>
        <text class="action-text">{{ articleDetail.comments }}</text>
      </view>
      <view class="action-item">
        <text class="action-icon">📤</text>
        <text class="action-text">分享</text>
      </view>
      <view class="action-item">
        <text class="action-icon">⭐</text>
        <text class="action-text">收藏</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      articleDetail: {
        id: '',
        title: '',
        image: '',
        summary: '',
        content: '',
        date: '',
        views: 0,
        likes: 0,
        comments: 0,
        author: '',
        tags: []
      }
    }
  },
  onLoad(options) {
    // 获取传递过来的文章ID
    const articleId = options.id;
    // 根据ID加载文章详情
    this.loadArticleDetail(articleId);
  },
  methods: {
    // 加载文章详情
    loadArticleDetail(articleId) {
      // 模拟异步请求
      setTimeout(() => {
        // 模拟文章详情数据
        this.articleDetail = {
          id: articleId,
          title: `家族故事 ${articleId}`,
          image: articleId % 3 === 0 ? '/static/logo.png' : '',
          summary: '这是一篇关于家族历史的精彩文章，讲述了家族中的传奇故事和智慧传承。',
          content: '在我们家族的历史长河中，有许多值得铭记的故事。这些故事不仅记录了家族的兴衰荣辱，更是祖辈们智慧的结晶。\n\n回溯到清朝末年，我们的先祖是一位德高望重的学者，他不仅学识渊博，更是一位品德高尚的人。他一生致力于教育事业，培养了许多优秀的学生，为家族赢得了良好的声誉。\n\n到了民国时期，家族中出现了一位商业奇才，他凭借着过人的智慧和勇气，在动荡的年代中创立了自己的商业帝国，为家族积累了丰厚的财富。\n\n新中国成立后，家族成员积极投身于国家建设，在各个领域都取得了优异的成绩。无论是科技、教育还是文化艺术，都有我们家族成员的身影。\n\n如今，我们家族已经发展成为一个庞大的家族体系，分布在全国各地。尽管地域不同，但我们始终保持着紧密的联系，传承着家族的优良传统和价值观。\n\n这些家族故事不仅是我们家族的宝贵财富，更是中华民族传统文化的重要组成部分。我们应该珍惜这些故事，将它们传承下去，让更多的人了解我们家族的历史和文化。',
          date: '2026-01-25',
          views: Math.floor(Math.random() * 5000) + 100,
          likes: Math.floor(Math.random() * 500) + 10,
          comments: Math.floor(Math.random() * 100) + 5,
          author: '家族史官',
          tags: ['家族历史', '传统文化', '智慧传承', '家族故事']
        };
      }, 500);
    }
  }
}
</script>

<style scoped>
.content {
  background-color: #ffffff;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 封面区域 */
.cover-section {
  position: relative;
  height: 400rpx;
  overflow: hidden;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  padding: 40rpx 30rpx 30rpx;
}

.cover-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #ffffff;
  line-height: 50rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* 文章内容 */
.article-content {
  padding: 30rpx;
  flex: 1;
  padding-bottom: 185rpx;
}

.article-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333333;
  line-height: 50rpx;
  margin-bottom: 20rpx;
  display: block;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 30rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #e5e5e5;
}

.meta-item {
  font-size: 22rpx;
  color: #999999;
  margin-right: 30rpx;
  margin-bottom: 10rpx;
}

.article-body {
  font-size: 28rpx;
  line-height: 48rpx;
  color: #333333;
}

/* 章节通用样式 */
.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  margin: 30rpx 0 20rpx;
  display: block;
  border-left: 6rpx solid #007AFF;
  padding-left: 20rpx;
}

/* 摘要部分 */
.summary-section {
  background-color: #f5f5f5;
  padding: 20rpx;
  border-radius: 8rpx;
  margin-bottom: 30rpx;
}

.summary-content {
  color: #666666;
  font-style: italic;
}

/* 详情部分 */
.detail-content {
  color: #333333;
  text-align: justify;
  white-space: pre-wrap;
  margin-bottom: 30rpx;
}

/* 标签部分 */
.tags-container {
  display: flex;
  flex-wrap: wrap;
  margin-top: 20rpx;
}

.tag-item {
  margin-right: 10rpx;
}


/* 底部操作栏 */
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 20rpx 0;
  border-top: 1rpx solid #e5e5e5;
  background-color: #ffffff;
  margin-top: 20rpx;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20rpx;
}

.action-icon {
  font-size: 36rpx;
  margin-bottom: 10rpx;
}

.action-text {
  font-size: 22rpx;
  color: #666666;
}
</style>