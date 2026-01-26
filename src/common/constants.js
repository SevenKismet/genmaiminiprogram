// 应用常量配置

// 主题颜色
export const THEME_COLOR = {

  primary: '#5AC8FA',
  success: '#4CD964',
  warning: '#FF9500',
  danger: '#FF3B30',
  background: '#F8F8F8',
  text: {
    primary: '#000000',
    secondary: '#8E8E93',
    light: '#C7C7CC'
  }
};

// 导航栏配置
export const NAVIGATION = {
  // 底部导航栏项
  TAB_BAR: {
    STORY: {
      path: 'pages/index/index',
      text: '📖 轶事',
      icon: 'story'
    },
    FAMILY_TREE: {
      path: 'pages/family-tree/family-tree',
      text: '🌳 族谱',
      icon: 'family'
    },
    MINE: {
      path: 'pages/mine/mine',
      text: '👤 我的',
      icon: 'mine'
    }
  }
};

// API配置
export const API = {
  // 基础URL
  BASE_URL: process.env.NODE_ENV === 'production' 
    ? 'https://api.example.com' 
    : 'http://localhost:3000',
  // 请求超时时间(ms)
  TIMEOUT: 10000
};

// 存储键名
export const STORAGE_KEY = {
  USER_INFO: 'user_info',
  TOKEN: 'token',
  THEME: 'theme',
  HISTORY: 'history'
};

// 分页配置
export const PAGINATION = {
  PAGE_SIZE: 10,
  INITIAL_PAGE: 1
};

// 正则表达式
export const REGEX = {
  PHONE: /^1[3-9]\d{9}$/,
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  ID_CARD: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$/)/
};

// 状态码
export const STATUS_CODE = {
  SUCCESS: 200,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500
};

// 事件名称
export const EVENT_NAME = {
  USER_LOGIN: 'user_login',
  USER_LOGOUT: 'user_logout',
  THEME_CHANGE: 'theme_change',
  DATA_REFRESH: 'data_refresh'
};
