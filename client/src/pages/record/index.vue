<template>
  <view class="page">
    <view class="calendar-card">
      <view class="calendar-toolbar">
        <text class="nav-btn" @click="prevMonth">‹</text>
        <picker mode="date" fields="month" :value="pickerValue" @change="onMonthPick">
          <view class="month-picker">
            <text class="month-label">{{ currentYear }}年{{ currentMonth }}月</text>
            <text class="picker-hint">切换</text>
          </view>
        </picker>
        <text class="nav-btn" @click="nextMonth">›</text>
      </view>

      <view class="week-row">
        <text v-for="day in weekDays" :key="day" class="week-cell">{{ day }}</text>
      </view>

      <view v-if="loading" class="state">加载中...</view>
      <view v-else class="day-grid">
        <view
          v-for="(cell, index) in calendarCells"
          :key="index"
          class="day-cell"
          :class="{
            empty: !cell.date,
            today: cell.isToday,
            marked: cell.hasEntry,
          }"
          @click="goAddRecord(cell)"
        >
          <text v-if="cell.date">{{ cell.date }}</text>
          <view v-if="cell.hasEntry" class="dot" />
        </view>
      </view>
    </view>

    <view class="month-detail">
      <view class="detail-header">
        <text class="detail-title">{{ currentYear }}年{{ currentMonth }}月记录</text>
        <text class="detail-count">共 {{ monthEntries.length }} 条</text>
      </view>

      <view v-if="!loading && monthEntries.length === 0" class="empty-tip">
        <text>本月还没有记录，点击日历上的日期开始写吧～</text>
      </view>

      <view v-else class="entry-list">
        <view
          v-for="item in monthEntries"
          :key="item.id"
          class="entry-item"
          @click="goJournalDetail(item.journal?.id)"
        >
          <view class="entry-top">
            <text class="entry-date">{{ formatEntryDate(item.date) }}</text>
            <text v-if="item.journal?.category?.name" class="entry-category">
              {{ item.journal.category.name }}
            </text>
          </view>
          <text class="entry-title">{{ item.journal?.title || "未命名记录" }}</text>
          <text class="entry-content">{{ item.content }}</text>
          <view v-if="item.images?.length" class="entry-images">
            <image
              v-for="img in item.images.slice(0, 3)"
              :key="img.id"
              :src="resolveAssetUrl(img.url)"
              class="entry-thumb"
              mode="aspectFill"
            />
            <text v-if="item.images.length > 3" class="more-images">+{{ item.images.length - 3 }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { fetchMonthEntries } from "../../api/journals";
import {
  WEEK_DAYS,
  buildCalendarCells,
  formatDateKey,
  monthPickerValue,
} from "../../utils/calendar";
import { resolveAssetUrl } from "../../utils/request";

const weekDays = WEEK_DAYS;
const loading = ref(true);
const monthEntries = ref([]);
const currentYear = ref(new Date().getFullYear());
const currentMonth = ref(new Date().getMonth() + 1);

const pickerValue = computed(() => monthPickerValue(currentYear.value, currentMonth.value));

const entryDateKeys = computed(() => {
  const keys = new Set();
  monthEntries.value.forEach((item) => {
    keys.add(formatDateKey(item.date));
  });
  return keys;
});

const calendarCells = computed(() =>
  buildCalendarCells(currentYear.value, currentMonth.value, entryDateKeys.value)
);

function formatEntryDate(value) {
  return formatDateKey(value).slice(5).replace("-", "/");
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

function goAddRecord(cell) {
  if (!cell.dateKey) return;
  uni.navigateTo({
    url: `/pages/record/add?date=${cell.dateKey}`,
  });
}

function goJournalDetail(journalId) {
  if (!journalId) return;
  uni.navigateTo({
    url: `/pages/detail/index?id=${journalId}`,
  });
}

async function loadMonthEntries() {
  loading.value = true;
  try {
    const res = await fetchMonthEntries(currentYear.value, currentMonth.value);
    monthEntries.value = res.data || [];
  } catch (error) {
    monthEntries.value = [];
    uni.showToast({ title: "加载失败", icon: "none" });
  } finally {
    loading.value = false;
  }
}

watch([currentYear, currentMonth], () => {
  loadMonthEntries();
});

onShow(() => {
  loadMonthEntries();
});
</script>

<style scoped lang="scss">
@import "../../styles/theme.scss";

.page {
  min-height: 100vh;
  padding: 32rpx;
  background: $miaoji-page-bg;
}

.calendar-card,
.month-detail {
  background: $miaoji-bg-card;
  border-radius: 20rpx;
  padding: 28rpx;
  box-shadow: 0 8rpx 24rpx $miaoji-shadow;
}

.month-detail {
  margin-top: 24rpx;
}

.calendar-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.month-picker {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.month-label {
  font-size: 32rpx;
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

.week-row,
.day-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8rpx;
}

.week-cell {
  text-align: center;
  font-size: 22rpx;
  color: $miaoji-text-secondary;
  padding-bottom: 12rpx;
}

.state {
  padding: 40rpx 0;
  text-align: center;
  color: $miaoji-text-muted;
}

.day-cell {
  position: relative;
  height: 80rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  color: $miaoji-text-body;
}

.day-cell.empty {
  background: transparent;
}

.day-cell.today {
  border: 2rpx solid $miaoji-primary;
  color: $miaoji-text-accent;
  font-weight: 600;
}

.day-cell.marked {
  background: $miaoji-primary-light;
}

.dot {
  position: absolute;
  bottom: 8rpx;
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background: $miaoji-primary;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.detail-title {
  font-size: 30rpx;
  font-weight: 700;
  color: $miaoji-text-title;
}

.detail-count {
  font-size: 24rpx;
  color: $miaoji-text-secondary;
}

.empty-tip {
  padding: 24rpx 0 8rpx;
  text-align: center;
  font-size: 26rpx;
  color: $miaoji-text-muted;
}

.entry-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.entry-item {
  padding: 24rpx;
  border-radius: 16rpx;
  background: $miaoji-bg-input;
}

.entry-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}

.entry-date {
  font-size: 24rpx;
  color: $miaoji-text-accent;
  font-weight: 600;
}

.entry-category {
  font-size: 22rpx;
  color: $miaoji-text-secondary;
  padding: 4rpx 12rpx;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 999rpx;
}

.entry-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: $miaoji-text-title;
  margin-bottom: 8rpx;
}

.entry-content {
  font-size: 26rpx;
  line-height: 1.6;
  color: $miaoji-text-body;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.entry-images {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 16rpx;
}

.entry-thumb {
  width: 96rpx;
  height: 96rpx;
  border-radius: 12rpx;
}

.more-images {
  font-size: 22rpx;
  color: $miaoji-text-muted;
}
</style>
