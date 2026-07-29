<template>
  <view class="page">
    <view class="header">
      <text class="title">写点什么吧 ✨</text>
      <text class="subtitle">{{ dateLabel }}</text>
    </view>

    <view class="form-card">
      <text class="label">分类</text>
      <input
        v-model="categoryName"
        class="input"
        placeholder="例如：生活、旅行、工作"
        maxlength="20"
        @input="selectedCategoryId = ''"
      />
      <view v-if="categories.length > 0" class="category-tags">
        <text
          v-for="item in categories"
          :key="item.id"
          class="category-tag"
          :class="{ active: selectedCategoryId === item.id }"
          @click="selectCategory(item)"
        >
          {{ item.name }}
        </text>
      </view>

      <text class="label">标题</text>
      <input v-model="title" class="input" placeholder="例如：生活日记、旅行记录" />

      <text class="label">记录内容</text>
      <textarea
        v-model="content"
        class="textarea content"
        placeholder="写下今天的生活..."
        maxlength="2000"
      />

      <text class="label">图片（最多 9 张）</text>
      <view class="image-grid">
        <view v-for="(img, index) in images" :key="img" class="image-item">
          <image :src="img" class="preview" mode="aspectFill" />
          <view class="remove-btn" @click.stop="removeImage(index)">×</view>
        </view>
        <view v-if="images.length < 9" class="image-add" @click="chooseImages">
          <text class="add-icon">+</text>
          <text class="add-text">添加</text>
        </view>
      </view>

      <button class="submit-btn" :loading="submitting" @click="handleSubmit">
        保存记录
      </button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { createJournal, fetchCategories, saveEntry } from "../../api/journals";
import { formatDateKey, formatDateLabel } from "../../utils/calendar";
import { uploadImage } from "../../utils/request";

const MAX_IMAGES = 9;

const recordDate = ref(formatDateKey(new Date()));
const title = ref("");
const content = ref("");
const categoryName = ref("");
const selectedCategoryId = ref("");
const categories = ref([]);
const images = ref([]);
const submitting = ref(false);

const dateLabel = computed(() => `记录日期：${formatDateLabel(recordDate.value)}`);

function selectCategory(item) {
  selectedCategoryId.value = item.id;
  categoryName.value = item.name;
}

async function loadCategories() {
  try {
    const res = await fetchCategories();
    categories.value = res.data || [];
  } catch (error) {
    categories.value = [];
  }
}

function chooseImages() {
  const remain = MAX_IMAGES - images.value.length;
  if (remain <= 0) return;

  uni.chooseImage({
    count: remain,
    sizeType: ["compressed"],
    sourceType: ["album", "camera"],
    success: (res) => {
      images.value = [...images.value, ...res.tempFilePaths].slice(0, MAX_IMAGES);
    },
  });
}

function removeImage(index) {
  images.value.splice(index, 1);
}

async function uploadImages() {
  const urls = [];
  for (const filePath of images.value) {
    const url = await uploadImage(filePath);
    urls.push(url);
  }
  return urls;
}

async function handleSubmit() {
  const trimmedCategory = categoryName.value.trim();
  if (!trimmedCategory) {
    uni.showToast({ title: "请填写或选择分类", icon: "none" });
    return;
  }
  if (!title.value.trim()) {
    uni.showToast({ title: "请填写标题", icon: "none" });
    return;
  }
  if (!content.value.trim()) {
    uni.showToast({ title: "请填写内容", icon: "none" });
    return;
  }

  submitting.value = true;
  try {
    const imageUrls = images.value.length > 0 ? await uploadImages() : [];

    const journalRes = await createJournal({
      title: title.value.trim(),
      categoryName: trimmedCategory,
      categoryId: selectedCategoryId.value || undefined,
    });

    await saveEntry({
      journalId: journalRes.data.id,
      date: recordDate.value,
      content: content.value.trim(),
      images: imageUrls,
    });

    uni.showToast({ title: "保存成功", icon: "success" });

    setTimeout(() => {
      uni.navigateBack();
    }, 500);
  } catch (error) {
    uni.showToast({ title: "保存失败", icon: "none" });
  } finally {
    submitting.value = false;
  }
}

onLoad((query) => {
  if (query.date) {
    recordDate.value = query.date;
  }
});

onShow(() => {
  loadCategories();
});
</script>

<style scoped lang="scss">
@import "../../styles/theme.scss";

.page {
  min-height: 100vh;
  padding: 32rpx;
  background: $miaoji-page-bg;
}

.header {
  margin-bottom: 28rpx;
}

.title {
  display: block;
  font-size: 44rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: $miaoji-text-title;
}

.subtitle {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  color: $miaoji-text-accent;
}

.form-card {
  background: $miaoji-bg-card;
  border-radius: 20rpx;
  padding: 32rpx;
  box-shadow: 0 8rpx 24rpx $miaoji-shadow;
}

.label {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: $miaoji-text-accent;
}

.input {
  width: 100%;
  box-sizing: border-box;
  height: 88rpx;
  line-height: 88rpx;
  margin-bottom: 28rpx;
  padding: 0 24rpx;
  background: $miaoji-bg-input;
  border-radius: 16rpx;
  font-size: 28rpx;
  color: $miaoji-text-body;
}

.textarea {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 28rpx;
  padding: 20rpx 24rpx;
  background: $miaoji-bg-input;
  border-radius: 16rpx;
  font-size: 28rpx;
  color: $miaoji-text-body;
  min-height: 120rpx;
  line-height: 1.6;
}

.content {
  min-height: 240rpx;
}

.category-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin: -8rpx 0 28rpx;
}

.category-tag {
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  font-size: 24rpx;
  color: $miaoji-text-body;
  background: $miaoji-bg-input;
  border: 2rpx solid transparent;
}

.category-tag.active {
  color: $miaoji-primary;
  background: $miaoji-primary-light;
  border-color: rgba(255, 127, 107, 0.35);
  font-weight: 600;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 28rpx;
}

.image-item,
.image-add {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.preview {
  width: 100%;
  height: 100%;
}

.remove-btn {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 40rpx;
  height: 40rpx;
  line-height: 36rpx;
  text-align: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  font-size: 28rpx;
}

.image-add {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: $miaoji-bg-input;
  border: 2rpx dashed rgba(204, 154, 146, 0.45);
}

.add-icon {
  font-size: 48rpx;
  line-height: 1;
  color: $miaoji-text-accent;
}

.add-text {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: $miaoji-text-secondary;
}

.submit-btn {
  margin-top: 12rpx;
  background: linear-gradient(135deg, $miaoji-primary 0%, #ffb088 100%);
  color: $miaoji-text-inverse;
  border-radius: 20rpx;
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
  box-shadow: 0 10rpx 24rpx rgba(255, 127, 107, 0.3);
}
</style>
