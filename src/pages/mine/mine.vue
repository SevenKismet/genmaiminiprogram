<template>
  <view class="content">
    <!-- 用户信息卡片 -->
    <view class="user-card" @click="handleLogin">
      <!-- 卡片背景 -->
      <view class="card-background"></view>
      
      <!-- 用户头像 -->
      <view class="avatar-container">
        <image 
          class="avatar" 
          :src="userInfo.avatarUrl || '/static/images/my.png'" 
          mode="aspectFill"
        ></image>
      </view>
      
      <!-- 用户信息 -->
      <view class="user-info">
        <text class="nickname">{{ userInfo.nickName || '立即登录' }}</text>
        <text v-if="!isLoggedIn" class="login-hint">点击登录</text>
      </view>
      
      <!-- 编辑图标 -->
      <view v-if="isLoggedIn" class="edit-icon">
        <text>✏️</text>
      </view>
    </view>
    
    <!-- 功能菜单 -->
    <view v-if="isLoggedIn" class="menu-container">
      <!-- 第一行菜单 -->
      <view class="menu-row">
        <view class="menu-item" @click="handlePersonalPage">
          <view class="menu-icon">👤</view>
          <text class="menu-text">个人主页</text>
        </view>
        
        <view class="menu-item">
          <view class="menu-icon">📚</view>
          <text class="menu-text">我的收藏</text>
        </view>
        
        <view class="menu-item">
          <view class="menu-icon">💬</view>
          <text class="menu-text">我的评论</text>
        </view>
      </view>
      
      <!-- 第二行菜单 -->
      <view class="menu-row">
        <view class="menu-item">
          <view class="menu-icon">⚙️</view>
          <text class="menu-text">设置</text>
        </view>
        
        <view class="menu-item">
          <view class="menu-icon">💡</view>
          <text class="menu-text">帮助反馈</text>
        </view>
        
        <view class="menu-item" @click="handleLogout">
          <view class="menu-icon logout-icon">🚪</view>
          <text class="menu-text logout-text">退出登录</text>
        </view>
      </view>
    </view>
    
    <!-- 未登录提示 -->
    <view v-else class="login-tip">
      <text class="tip-text">点击头像区域登录，体验更多功能</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      title: '我的',
      userInfo: {
        nickName: '',
        avatarUrl: ''
      },
      isLoggedIn: false
    }
  },
  onLoad() {
    // 页面加载时检查登录状态
    this.checkLoginStatus();
  },
  methods: {
    // 检查登录状态
    checkLoginStatus() {
      // 从本地存储获取用户信息
      const userInfo = uni.getStorageSync('userInfo');
      if (userInfo) {
        this.userInfo = userInfo;
        this.isLoggedIn = true;
      }
    },
    
    // 处理登录
    handleLogin() {
      if (this.isLoggedIn) {
        // 已登录，跳转到个人主页详情
        this.handlePersonalPage();
        return;
      }
      
      // 未登录，调用微信登录
      uni.login({
        provider: 'weixin',
        success: (loginRes) => {
          console.log('登录成功', loginRes);
          
          // 获取用户信息
          uni.getUserInfo({
            provider: 'weixin',
            success: (userInfoRes) => {
              console.log('获取用户信息成功', userInfoRes);
              
              // 保存用户信息
              this.userInfo = userInfoRes.userInfo;
              this.isLoggedIn = true;
              uni.setStorageSync('userInfo', this.userInfo);
              
              // 显示登录成功提示
              uni.showToast({
                title: '登录成功',
                icon: 'success'
              });
            },
            fail: (userInfoErr) => {
              console.error('获取用户信息失败', userInfoErr);
              uni.showToast({
                title: '获取用户信息失败',
                icon: 'none'
              });
            }
          });
        },
        fail: (loginErr) => {
          console.error('登录失败', loginErr);
          uni.showToast({
            title: '登录失败',
            icon: 'none'
          });
        }
      });
    },
    
    // 跳转到个人主页
    handlePersonalPage() {
      // 这里可以添加跳转到个人主页的逻辑
      console.log('跳转到个人主页');
      // uni.navigateTo({ url: '/pages/personal/personal' });
    },
    
    // 处理退出登录
    handleLogout() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            // 清除本地存储的用户信息
            uni.removeStorageSync('userInfo');
            
            // 重置状态
            this.userInfo = {
              nickName: '',
              avatarUrl: ''
            };
            this.isLoggedIn = false;
            
            // 显示退出成功提示
            uni.showToast({
              title: '退出登录成功',
              icon: 'success'
            });
          }
        }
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
  padding-bottom: 40rpx;
}

/* 用户卡片 */
.user-card {
  position: relative;
  background-color: #ffffff;
  border-radius: 0 0 20rpx 20rpx;
  padding: 40rpx 30rpx 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
  margin-bottom: 30rpx;
  overflow: hidden;
  transition: all 0.3s ease;
}

.user-card:active {
  transform: scale(0.98);
}

/* 卡片背景 */
.card-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 200rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  z-index: 1;
}

/* 头像容器 */
.avatar-container {
  position: relative;
  z-index: 2;
  margin-bottom: 20rpx;
}

/* 头像 */
.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  border: 6rpx solid #ffffff;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.15);
  background-color: #f0f0f0;
}

/* 用户信息 */
.user-info {
  position: relative;
  z-index: 2;
  text-align: center;
}

/* 昵称 */
.nickname {
  font-size: 36rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 8rpx;
  display: block;
}

/* 登录提示 */
.login-hint {
  font-size: 24rpx;
  color: #999999;
  display: block;
}

/* 编辑图标 */
.edit-icon {
  position: absolute;
  top: 30rpx;
  right: 30rpx;
  z-index: 2;
  font-size: 28rpx;
  opacity: 0.6;
}

/* 功能菜单 */
.menu-container {
  padding: 0 30rpx;
}

/* 菜单行 */
.menu-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

/* 菜单项 */
.menu-item {
  flex: 1;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx 20rpx;
  margin: 0 10rpx;
  text-align: center;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  cursor: pointer;
}

.menu-item:active {
  transform: scale(0.96);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

/* 菜单图标 */
.menu-icon {
  font-size: 56rpx;
  margin-bottom: 16rpx;
  display: block;
}

/* 菜单文字 */
.menu-text {
  font-size: 26rpx;
  color: #666666;
  display: block;
}

/* 退出登录特殊样式 */
.logout-icon {
  color: #ff3b30;
}

.logout-text {
  color: #ff3b30;
}

/* 未登录提示 */
.login-tip {
  margin: 40rpx 30rpx;
  background-color: #ffffff;
  padding: 40rpx;
  border-radius: 16rpx;
  text-align: center;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
}

.tip-text {
  font-size: 28rpx;
  color: #666666;
  line-height: 44rpx;
}
</style>