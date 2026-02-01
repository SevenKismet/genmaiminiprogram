<!-- src/pages/person/edit.vue -->
<template>
  <view class="edit-page">
    <!-- 顶部栏 -->
    <view class="top-bar">
      <text class="title">{{ isEdit ? '编辑成员' : '添加成员' }}</text>
      <text class="save-btn" :class="{ disabled: !canSave }" @click="submit">保存</text>
    </view>

    <!-- 头像上传 -->
    <view class="avatar-section" @click="chooseImage">
      <image class="avatar" :src="form.photoUrl || '/static/default-avatar.png'" mode="aspectFill" />
      <text class="avatar-tip">{{ form.photoUrl ? '点击更换头像' : '点击上传头像' }}</text>
    </view>

    <!-- 表单 -->
    <scroll-view class="form-scroll" scroll-y>
      <view class="form-content">
        <!-- 基本信息 -->
        <view class="section">
          <text class="section-title">基本信息</text>

          <view class="form-item">
            <text class="label required">姓名</text>
            <input v-model="form.name" placeholder="请输入姓名" maxlength="20" />
          </view>

          <view class="form-item">
            <text class="label required">性别</text>
            <radio-group class="radio-group" @change="onGenderChange">
              <label class="radio">
                <radio value="M" :checked="form.gender === 'M'" />
                <text>男</text>
              </label>
              <label class="radio">
                <radio value="F" :checked="form.gender === 'F'" />
                <text>女</text>
              </label>
            </radio-group>
          </view>

          <view class="form-item">
            <text class="label">出生日期</text>
            <picker mode="date" :value="form.birthDate" @change="onBirthDateChange">
              <view class="picker-value">{{ form.birthDate || '请选择' }}</view>
            </picker>
          </view>

          <view class="form-item">
            <text class="label">是否已故</text>
            <switch :checked="!form.isAlive" @change="onAliveChange" />
          </view>

          <view class="form-item" v-if="!form.isAlive">
            <text class="label">去世日期</text>
            <picker mode="date" :value="form.deathDate" @change="onDeathDateChange">
              <view class="picker-value">{{ form.deathDate || '请选择' }}</view>
            </picker>
          </view>
        </view>

        <!-- 扩展信息 -->
        <view class="section">
          <text class="section-title">扩展信息（选填）</text>

          <view class="form-item">
            <text class="label">出生地</text>
            <input v-model="form.birthPlace" placeholder="如：山东济南" />
          </view>

          <view class="form-item">
            <text class="label">职业</text>
            <input v-model="form.occupation" placeholder="如：教师" />
          </view>

          <view class="form-item">
            <text class="label">个人简介</text>
            <textarea
              v-model="form.biography"
              placeholder="请输入个人简介（500字以内）"
              maxlength="500"
            />
          </view>
        </view>

        <!-- 关系选择（仅新增时） -->
        <view class="section" v-if="!isEdit && mode !== 'standalone'">
          <text class="section-title">关系选择（选填）</text>

          <view class="form-item">
            <text class="label">设为子女</text>
            <picker
              mode="selector"
              :range="parentOptions"
              :range-key="'name'"
              @change="onParentSelect"
            >
              <view class="picker-value">
                {{ selectedParent ? selectedParent.name : '请选择父母（可选）' }}
              </view>
            </picker>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作 -->
    <view class="bottom-bar">
      <button class="btn-secondary" @click="onCancel">取消</button>
      <button class="btn-primary" :disabled="!canSave" @click="submit">保存</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { Person } from '@/types/tree';
import { fetchFamilyTree } from '@/mock';

// 页面参数
const familyId = ref('');
const personId = ref('');
const mode = ref<'edit' | 'add' | 'standalone'>('edit'); // edit=编辑 add=新增 standalone=独立添加

// 表单数据
const form = ref({
  name: '',
  gender: 'M' as 'M' | 'F',
  birthDate: '',
  deathDate: '',
  isAlive: true,
  birthPlace: '',
  occupation: '',
  biography: '',
  photoUrl: '',
  parentId: undefined as string | undefined,
});

// 关系选择
const allPersons = ref<Person[]>([]);
const parentOptions = computed(() => allPersons.value.filter(p => !p.isRoot));
const selectedParent = ref<Person | null>(null);

// 计算属性
const isEdit = computed(() => mode.value === 'edit');
const canSave = computed(() => form.value.name.trim().length > 0);

// 生命周期
onMounted(async () => {
  // 获取页面参数
  const pages = getCurrentPages();
  const page = pages[pages.length - 1];
  const options = page.options || {};
  
  familyId.value = options.familyId || '';
  personId.value = options.id || '';
  mode.value = personId.value ? 'edit' : 'add';

  // 加载人员列表（用于选择父母）
  const data = await fetchFamilyTree();
  allPersons.value = data;
  (window as any).allPersons = data; // 全局供弹窗使用

  // 如果是编辑，填充数据
  if (isEdit.value && personId.value) {
    const person = allPersons.value.find(p => p.id === personId.value);
    if (person) {
      form.value = {
        name: person.name,
        gender: person.gender,
        birthDate: person.birthYear ? `${person.birthYear}-01-01` : '',
        deathDate: person.deathYear ? `${person.deathYear}-01-01` : '',
        isAlive: !person.deathYear,
        birthPlace: person.birthPlace || '',
        occupation: person.occupation || '',
        biography: person.biography || '',
        photoUrl: person.photoUrl || '',
        parentId: person.parentId,
      };
      selectedParent.value = parentOptions.value.find(p => p.id === person.parentId) || null;
    }
  }
});

// 事件处理
const onGenderChange = (e: any) => {
  form.value.gender = e.detail.value;
};

const onBirthDateChange = (e: any) => {
  form.value.birthDate = e.detail.value;
};

const onDeathDateChange = (e: any) => {
  form.value.deathDate = e.detail.value;
};

const onAliveChange = (e: any) => {
  form.value.isAlive = !e.detail.value;
};

const onParentSelect = (e: any) => {
  const idx = e.detail.value;
  selectedParent.value = parentOptions.value[idx] || null;
  form.value.parentId = selectedParent.value?.id;
};

// 头像上传
const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      // 模拟上传
      form.value.photoUrl = res.tempFilePaths[0];
      uni.showToast({ title: '头像已选择', icon: 'none' });
    },
  });
};

// 提交
const submit = async () => {
  if (!canSave.value) return;

  uni.showLoading({ title: '保存中...' });

  try {
    // 构建提交数据
    const payload: any = {
      familyId: familyId.value,
      name: form.value.name.trim(),
      gender: form.value.gender,
      birthYear: form.value.birthDate ? parseInt(form.value.birthDate.split('-')[0]) : undefined,
      deathYear: form.value.deathDate ? parseInt(form.value.deathDate.split('-')[0]) : undefined,
      birthPlace: form.value.birthPlace.trim(),
      occupation: form.value.occupation.trim(),
      biography: form.value.biography.trim(),
      photoUrl: form.value.photoUrl,
    };

    // 关系处理（新增时）
    if (!isEdit.value && form.value.parentId) {
      payload.parentId = form.value.parentId;
    }

    // 模拟 API 调用
    await uni.request({
      url: `${import.meta.env.VITE_API_BASE}/api/persons`,
      method: isEdit.value ? 'PUT' : 'POST',
      data: isEdit.value ? { id: personId.value, ...payload } : payload,
    });

    uni.showToast({ title: isEdit.value ? '修改成功' : '添加成功', icon: 'success' });

    // 返回并刷新
    setTimeout(() => {
      uni.navigateBack({ delta: 1 });
      // 通知父页面刷新（通过全局事件）
      uni.$emit('person-updated', { familyId: familyId.value });
    }, 1500);

  } catch (error) {
    uni.showToast({ title: '保存失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
};

const onCancel = () => {
  uni.navigateBack({ delta: 1 });
};
</script>

<style lang="scss" scoped>
.edit-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #faf8f0;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
  background: #fff;
  border-bottom: 1rpx solid #eee;
  .title { font-size: 32rpx; font-weight: 600; color: #333; }
  .save-btn {
    padding: 8rpx 20rpx;
    background: #5d4037;
    color: #fff;
    border-radius: 8rpx;
    font-size: 28rpx;
    &.disabled { background: #ccc; }
  }
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 0;
  background: #fff;
  border-bottom: 1rpx solid #eee;
  .avatar {
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    background: #f0f0f0;
  }
  .avatar-tip { font-size: 26rpx; color: #666; margin-top: 16rpx; }
}

.form-scroll {
  flex: 1;
  background: #fff;
}

.form-content {
  padding: 24rpx 32rpx;
}

.section {
  margin-bottom: 40rpx;
  .section-title {
    font-size: 28rpx;
    font-weight: 500;
    color: #333;
    margin-bottom: 16rpx;
    padding-left: 8rpx;
    border-left: 4rpx solid #5d4037;
  }
}

.form-item {
  margin-bottom: 24rpx;
  .label {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 12rpx;
    display: block;
    &.required::before { content: '*'; color: #ff4444; margin-right: 4rpx; }
  }
  input, .picker-value, textarea {
    width: 100%;
    padding: 20rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    font-size: 30rpx;
    color: #333;
  }
  textarea { height: 160rpx; }
  .radio-group {
    display: flex;
    gap: 40rpx;
    .radio { display: flex; align-items: center; gap: 12rpx; font-size: 30rpx; color: #333; }
  }
}

.bottom-bar {
  display: flex;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
  button {
    flex: 1;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 12rpx;
    font-size: 30rpx;
    border: none;
    &.btn-secondary { background: #f0f0f0; color: #666; }
    &.btn-primary { background: #5d4037; color: #fff; }
    &:disabled { background: #ccc; }
  }
}
</style>