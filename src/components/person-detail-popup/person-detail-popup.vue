<!-- components/person-detail-popup/person-detail-popup.vue -->
<template>
  <uni-popup ref="popup" type="bottom" :safe-area="false" :is-mask-click = "false">
    <view class="detail-popup">

      <!-- 基本信息 -->
      <view class="basic-info">
        <image class="avatar" :src="avatarUrl" />
        <view class="info">
          <text class="name">{{ person?.name }}</text>
          <text class="meta">{{ genderText }} · 第{{ person?.generation }}代</text>
          <text class="lifespan">{{ lifespan }}</text>
        </view>
         <button class="edit-btn" @click="close"><uni-icons type="closeempty"></uni-icons> 关闭</button>
      </view>

      <!-- 标签页 -->
      <view class="tabs">
        <view 
          v-for="tab in tabs" 
          :key="tab.key"
          class="tab-item"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </view>
      </view>

      <!-- 内容区 -->
      <scroll-view class="content" scroll-y>
        <!-- 基本信息 -->
        <view v-if="activeTab === 'basic'" class="tab-content">
          <!-- <info-item label="出生地" :value="person.birthPlace || '未填写'" />
          <info-item label="职业" :value="person.occupation || '未填写'" />
          <info-item label="生卒年" :value="`${person.birthYear || '?'} - ${person.deathYear || '今'}`" />
          <info-item label="电话" :value="maskPhone(person.phone)" />
          <info-item label="微信" :value="person.wechat || '未填写'" /> -->
        </view>

        <!-- 家庭成员 -->
        <view v-if="activeTab === 'family'" class="tab-content">
          <!-- <relation-list 
            title="父母"
            :items="parents"
            @select="onSelectRelation"
          />
          <relation-list 
            title="配偶"
            :items="spouses"
            @select="onSelectRelation"
          />
          <relation-list 
            title="子女"
            :items="children"
            @select="onSelectRelation"
          /> -->
        </view>

        <!-- 个人简介 -->
        <view v-if="activeTab === 'bio'" class="tab-content">
          <view class="bio-content">
            <text class="bio-text">{{ person.biography || '暂无个人简介' }}</text>
          </view>
        </view>
      </scroll-view>

      <!-- 底部操作 -->
      <view class="popup-footer">
        <button class="btn-secondary" @click="onAddRelation">添加关系</button>
        <button class="btn-primary" @click="onEdit">编辑资料</button>
      </view>
    </view>
  </uni-popup>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Person } from '@/types/tree';
import InfoItem from './info-item.vue';
import RelationList from './relation-list.vue';
import { persons } from '@/mock/data/persons';

const props = defineProps<{
  modelValue: boolean;
  personId: string;
}>();

const emit = defineEmits(['update:modelValue', 'edit', 'add-relation']);

const popup = ref<any>(null);
const activeTab = ref('basic');
const person = ref<Person | null>(null);
const parents = ref<Person[]>([]);
const children = ref<Person[]>([]);
const spouses = ref<Person[]>([]);

const tabs = [
  { key: 'basic', label: '基本信息' },
  { key: 'family', label: '家庭成员' },
  { key: 'bio', label: '个人简介' },
];

// 计算属性
const avatarUrl = computed(() => person.value?.photoUrl || '/static/images/my.png');
const genderText = computed(() => person.value?.gender === 'M' ? '男' : '女');
const lifespan = computed(() => {
  if (!person.value) return '';
  return `${person.value.birthYear || '?'} - ${person.value.deathYear || '今'}`;
});

// 方法
const open = async () => {
  popup.value?.open();
  await loadPersonData();
};

const close = () => {
  popup.value?.close();
  emit('update:modelValue', false);
};

const loadPersonData = async () => {
  if (!props.personId) return;
  
  // 从全局数据中获取
  const allPersons = persons || [];
  person.value = allPersons.find((p: Person) => p.id === props.personId) || null;
  
  if (!person.value) return;
  
  // 加载关系数据
  parents.value = [];
  children.value = [];
  spouses.value = [];
  
  if (person.value.parentId) {
    const parent = allPersons.find((p: Person) => p.id === person.value.parentId);
    if (parent) parents.value.push(parent);
  }
  
  if (person.value.children) {
    children.value = person.value.children
      .map((id: string) => allPersons.find((p: Person) => p.id === id))
      .filter(Boolean);
  }
  
  // 配偶（简化处理，实际应该从关系表获取）
  // 这里模拟配偶关系
  if (person.value.id === 'p2') {
    spouses.value.push({
      id: 'p2-spouse',
      name: '王氏',
      gender: 'F',
      birthYear: 1928,
      deathYear: 1998,
      generation: 2,
      children: ['p3'],
    } as Person);
  }
};

const maskPhone = (phone?: string) => {
  if (!phone) return '未填写';
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
};

const onEdit = () => {
  emit('edit', person.value);
  close();
};

const onAddRelation = () => {
  emit('add-relation', person.value);
  close();
};

const onSelectRelation = (relation: Person) => {
  // 可以选择关系成员，这里简化处理
  uni.showToast({ title: relation.name, icon: 'none' });
};

// 监听
watch(() => props.modelValue, (val) => {
    console.log(val,'val的值');
  if (val) open();
  else close();
});

watch(() => props.personId, (newId) => {
  if (newId && props.modelValue) {
    loadPersonData();
  }
});

defineExpose({ open, close });
</script>

<style lang="scss" scoped>
.detail-popup {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  max-height: 80vh;
  display: flex;
  flex-direction: column;

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 32rpx;
    border-bottom: 1rpx solid #f0f0f0;
    
    .popup-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }
    
    .close-btn {
      font-size: 36rpx;
      color: #999;
      padding: 8rpx;
    }
  }

  .basic-info {
    display: flex;
    align-items: center;
    padding: 24rpx 32rpx;
    background: #fafafa;
    
    .avatar {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      margin-right: 20rpx;
    }
    
    .info {
      flex: 1;
      
      .name {
        font-size: 28rpx;
        font-weight: 500;
        color: #333;
        display: block;
      }
      
      .meta, .lifespan {
        font-size: 24rpx;
        color: #666;
        margin-top: 4rpx;
        display: block;
      }
    }
    
    .edit-btn {
      padding: 0 20rpx;
      background: #fafcfc;
      color: #333;
      border-radius: 8rpx;
      font-size: 26rpx;
      margin-left: 20rpx;
    }
  }

  .tabs {
    display: flex;
    border-bottom: 1rpx solid #f0f0f0;
    padding: 0 32rpx;
    
    .tab-item {
      padding: 20rpx 32rpx;
      font-size: 28rpx;
      color: #666;
      position: relative;
      
      &.active {
        color: #5d4037;
        font-weight: 500;
        
        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 40rpx;
          height: 4rpx;
          background: #5d4037;
          border-radius: 2rpx;
        }
      }
    }
  }

  .content {
    flex: 1;
    padding: 24rpx 32rpx;
  }

  .tab-content {
    padding-bottom: 120rpx;
  }

  .bio-content {
    padding: 20rpx;
    background: #f9f9f9;
    border-radius: 12rpx;
    
    .bio-text {
      font-size: 28rpx;
      line-height: 1.6;
      color: #333;
    }
  }

  .popup-footer {
    display: flex;
    gap: 16rpx;
    padding: 24rpx 32rpx;
    border-top: 1rpx solid #f0f0f0;
    background: #fff;
    
    button {
      flex: 1;
      height: 80rpx;
      line-height: 80rpx;
      border-radius: 12rpx;
      font-size: 28rpx;
      border: none;
      
      &.btn-primary {
        background: #5d4037;
        color: #fff;
      }
      
      &.btn-secondary {
        background: #f0f0f0;
        color: #666;
      }
    }
  }
}
</style>