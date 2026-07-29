<template>
  <view class="page">
    <image class="page-bg" src="/static/home/header-bg.png" mode="aspectFill" />

    <view class="page-body">
      <view class="hero">
        <view class="hero-content">
          <image class="hero-avatar" src="/static/avatar-144.png" mode="aspectFit" />
          <view class="hero-text">
            <view class="title-row">
              <text class="title">{{ greeting }}</text>
              <image class="sparkle" src="/static/home/icon-sparkle.png" mode="aspectFit" />
            </view>
            <text class="subtitle">{{ subtitle }}</text>
          </view>
        </view>

        <view class="month-toolbar">
          <text class="nav-btn" @click="prevMonth">‹</text>
          <picker mode="date" fields="month" :value="pickerValue" @change="onMonthPick">
            <view class="month-picker">
              <text class="month-label">{{ currentYear }}年{{ currentMonth }}月</text>
              <text class="picker-hint">切换</text>
            </view>
          </picker>
          <text class="nav-btn" @click="nextMonth">›</text>
        </view>

        <view v-if="!loading && journals.length > 0" class="stats-hint">
          <text class="stats-line">
            当月记下了<text class="stats-num">{{ journals.length }}</text>个美好瞬间
          </text>
          <text class="stats-tail">有在好好生活哦～</text>
        </view>
      </view>

      <view class="content">
        <view v-if="loading" class="state">加载中...</view>
        <view v-else-if="journals.length === 0" class="state empty">
          <image class="empty-img" src="/static/empty-records.png" mode="aspectFit" />
          <text class="empty-title">{{ currentYear }}年{{ currentMonth }}月还没有记录</text>
          <text class="empty-desc">去「记录」页点击日期写下第一条吧～</text>
        </view>

        <view v-else class="category-list">
          <view
            v-for="group in groupedJournals"
            :key="group.categoryId || group.name"
            class="category-card"
            @click="goCategoryDetail(group)"
          >
            <image class="category-icon" src="/static/home/icon-journal.png" mode="aspectFit" />
            <view class="category-body">
              <text class="category-name">{{ group.name }}</text>
              <text class="category-count">{{ group.items.length }} 条记录</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { fetchJournals } from "../../api/journals";
import { monthPickerValue } from "../../utils/calendar";

const UNCATEGORIZED_LABEL = "未分类";

const journals = ref([]);
const loading = ref(true);
const currentYear = ref(new Date().getFullYear());
const currentMonth = ref(new Date().getMonth() + 1);

const pickerValue = computed(() => monthPickerValue(currentYear.value, currentMonth.value));

const groupedJournals = computed(() => {
  const map = new Map();

  journals.value.forEach((item) => {
    const name = item.category?.name || UNCATEGORIZED_LABEL;
    if (!map.has(name)) {
      map.set(name, []);
    }
    map.get(name).push(item);
  });

  return Array.from(map.entries()).map(([name, items]) => ({
    name,
    categoryId: items[0]?.category?.id || "",
    items,
  }));
});

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 6) return "夜深了";
  if (hour < 12) return "早上好";
  if (hour < 14) return "中午好";
  if (hour < 18) return "下午好";
  return "晚上好";
});

const subtitle = computed(() => {
  if (loading.value) return "正在整理你的记录...";
  if (journals.value.length === 0) return `${currentYear.value}年${currentMonth.value}月还没有记录`;
  return "记录并回顾美好时光";
});

function goCategoryDetail(group) {
  const params = [
    `year=${currentYear.value}`,
    `month=${currentMonth.value}`,
    `name=${encodeURIComponent(group.name)}`,
    group.categoryId ? `categoryId=${group.categoryId}` : "",
  ]
    .filter(Boolean)
    .join("&");
  uni.navigateTo({
    url: `/pages/detail/index?${params}`,
  });
}

function prevMonth() {
  if (currentMonth.value === 1) {
    currentYear.value -= 1;
    currentMonth.value = 12;
  } else {
    currentMonth.value -= 1;
  }
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentYear.value += 1;
    currentMonth.value = 1;
  } else {
    currentMonth.value += 1;
  }
}

function onMonthPick(event) {
  const [year, month] = event.detail.value.split("-");
  currentYear.value = Number(year);
  currentMonth.value = Number(month);
}

async function loadJournals() {
  loading.value = true;
  try {
    const res = await fetchJournals(currentYear.value, currentMonth.value);
    journals.value = res.data || [];
  } catch (error) {
    uni.showToast({ title: "加载失败", icon: "none" });
  } finally {
    loading.value = false;
  }
}

watch([currentYear, currentMonth], () => {
  loadJournals();
});

onShow(() => {
  loadJournals();
});
</script>

<style scoped lang="scss">
@import "../../styles/theme.scss";

.page {
  position: relative;
  min-height: 100vh;
  background: $miaoji-page-bg;
}

.page-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  z-index: 0;
  pointer-events: none;
}

.page-body {
  position: relative;
  z-index: 1;
}

.hero {
  padding: 24rpx 32rpx 32rpx;
}

.hero-content {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.hero-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  box-shadow: 0 8rpx 20rpx rgba(255, 127, 107, 0.25);
  flex-shrink: 0;
}

.hero-text {
  flex: 1;
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.title {
  font-size: 44rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: $miaoji-text-title;
}

.sparkle {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.subtitle {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  color: $miaoji-text-secondary;
}

.month-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 28rpx;
  padding: 16rpx 20rpx;
  background: rgba(255, 255, 255, 0.82);
  border-radius: 20rpx;
  box-shadow: 0 6rpx 16rpx $miaoji-shadow;
}

.month-picker {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.month-label {
  font-size: 30rpx;
  font-weight: 700;
  color: $miaoji-text-accent;
}

.picker-hint {
  font-size: 22rpx;
  color: $miaoji-text-muted;
  padding: 4rpx 12rpx;
  background: $miaoji-primary-light;
  border-radius: 999rpx;
}

.nav-btn {
  width: 56rpx;
  height: 56rpx;
  line-height: 56rpx;
  text-align: center;
  border-radius: 12rpx;
  background: $miaoji-primary-light;
  color: $miaoji-primary;
  font-size: 36rpx;
  font-weight: 600;
}

.stats-hint {
  margin-top: 24rpx;
  padding: 0 8rpx;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.stats-line {
  font-size: 28rpx;
  line-height: 1.7;
  color: $miaoji-text-body;
  letter-spacing: 1rpx;
}

.stats-num {
  font-size: 44rpx;
  font-weight: 700;
  color: $miaoji-primary;
  margin: 0 6rpx;
  letter-spacing: 0;
}

.stats-tail {
  font-size: 26rpx;
  line-height: 1.6;
  color: $miaoji-text-accent;
  padding-left: 16rpx;
  letter-spacing: 1rpx;
}

.content {
  padding: 0 32rpx 32rpx;
}

.state {
  padding: 80rpx 0;
  text-align: center;
  color: $miaoji-text-muted;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48rpx 32rpx 80rpx;
}

.empty-img {
  width: 480rpx;
  height: 360rpx;
}

.empty-title {
  display: block;
  margin-top: 16rpx;
  font-size: 34rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: $miaoji-text-accent;
}

.empty-desc {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  color: $miaoji-text-secondary;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.category-card {
  display: flex;
  align-items: center;
  gap: 20rpx;
  background: $miaoji-bg-card;
  border-radius: 24rpx;
  padding: 32rpx 28rpx;
  border-left: 8rpx solid $miaoji-primary;
  box-shadow: 0 10rpx 28rpx $miaoji-shadow;
}

.category-icon {
  width: 72rpx;
  height: 72rpx;
  flex-shrink: 0;
}

.category-body {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.category-name {
  font-size: 32rpx;
  font-weight: 700;
  color: $miaoji-text-title;
}

.category-count {
  font-size: 26rpx;
  color: $miaoji-text-secondary;
  flex-shrink: 0;
}
</style>
