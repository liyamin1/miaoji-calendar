<template>
  <view class="page">
    <view v-if="loading" class="state">加载中...</view>

    <template v-else-if="journal">
      <view class="journal-header">
        <text class="title">{{ pageTitle }}</text>
        <text v-if="!isCategoryMode && journal.description" class="desc">{{ journal.description }}</text>
      </view>

      <view class="calendar-card">
        <view class="calendar-toolbar">
          <text class="nav-btn" @click="prevMonth">‹</text>
          <text class="month-label">{{ currentYear }}年{{ currentMonth }}月</text>
          <text class="nav-btn" @click="nextMonth">›</text>
        </view>

        <view class="week-row">
          <text v-for="day in weekDays" :key="day" class="week-cell">{{ day }}</text>
        </view>

        <view class="day-grid">
          <view
            v-for="(cell, index) in calendarCells"
            :key="index"
            class="day-cell"
            :class="{
              empty: !cell.date,
              today: cell.isToday,
              marked: cell.hasEntry,
              selected: cell.dateKey === selectedDate,
            }"
            @click="selectDate(cell)"
          >
            <text v-if="cell.date">{{ cell.date }}</text>
            <view v-if="cell.hasEntry" class="dot" />
          </view>
        </view>
      </view>

      <view class="entry-card">
        <text class="entry-date">{{ selectedDateLabel || "请选择日期" }}</text>
        <view v-if="entryLoading" class="entry-loading">加载中...</view>
        <template v-else-if="selectedEntries.length > 0">
          <view
            v-for="(entry, entryIndex) in selectedEntries"
            :key="entry.id"
            class="entry-block"
            :class="{ divided: entryIndex > 0 }"
          >
            <text class="entry-title">{{ entryTitle(entry) }}</text>
            <text class="entry-content">{{ entry.content }}</text>
            <view v-if="entry.images?.length" class="entry-images">
              <image
                v-for="(img, imgIndex) in entry.images"
                :key="img.id"
                :src="resolveAssetUrl(img.url)"
                class="entry-image"
                mode="aspectFill"
                @click="previewImage(entry, imgIndex)"
              />
            </view>
          </view>
        </template>
        <template v-else>
          <text class="entry-content placeholder">这一天还没有记录，去写点什么吧～</text>
        </template>
      </view>
    </template>
  </view>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { fetchJournalDetail, fetchJournalEntry, fetchMonthEntries } from "../../api/journals";
import {
  WEEK_DAYS,
  buildCalendarCells,
  formatDateKey,
  parseDateKey,
} from "../../utils/calendar";
import { resolveAssetUrl } from "../../utils/request";

const UNCATEGORIZED_LABEL = "未分类";
const weekDays = WEEK_DAYS;

const journalId = ref("");
const categoryId = ref("");
const categoryName = ref("");
const journal = ref(null);
const categoryMonthEntries = ref([]);
const loading = ref(true);
const entryLoading = ref(false);
const currentYear = ref(new Date().getFullYear());
const currentMonth = ref(new Date().getMonth() + 1);
const selectedDate = ref("");
const selectedEntries = ref([]);

const isCategoryMode = computed(() => !journalId.value && (!!categoryId.value || !!categoryName.value));

const pageTitle = computed(() => {
  if (isCategoryMode.value) return categoryName.value;
  return journal.value?.title || "";
});

const entryDateKeys = computed(() => {
  const keys = new Set();
  (journal.value?.entries || []).forEach((entry) => {
    keys.add(parseDateKey(entry.date));
  });
  return keys;
});

const calendarCells = computed(() =>
  buildCalendarCells(currentYear.value, currentMonth.value, entryDateKeys.value)
);

const selectedDateLabel = computed(() => {
  if (!selectedDate.value) return "";
  const [year, month, day] = selectedDate.value.split("-");
  return `${year}年${Number(month)}月${Number(day)}日`;
});

function entryTitle(entry) {
  return entry.journal?.title || pageTitle.value;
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

function loadEntriesForDate(dateKey) {
  if (!dateKey) {
    selectedEntries.value = [];
    return;
  }

  if (isCategoryMode.value) {
    selectedEntries.value = categoryMonthEntries.value.filter(
      (entry) => parseDateKey(entry.date) === dateKey,
    );
    return;
  }

  selectedEntries.value = [];
}

async function loadEntryForDate(dateKey) {
  if (!dateKey) return;

  if (isCategoryMode.value) {
    loadEntriesForDate(dateKey);
    return;
  }

  if (!journalId.value) {
    selectedEntries.value = [];
    return;
  }

  entryLoading.value = true;
  try {
    const res = await fetchJournalEntry(journalId.value, dateKey);
    selectedEntries.value = res.data ? [res.data] : [];
  } catch (error) {
    selectedEntries.value = [];
  } finally {
    entryLoading.value = false;
  }
}

function selectDate(cell) {
  if (!cell.dateKey || cell.dateKey === selectedDate.value) return;
  selectedDate.value = cell.dateKey;
  loadEntryForDate(cell.dateKey);
}

function previewImage(entry, imgIndex) {
  const urls = (entry.images || []).map((item) => resolveAssetUrl(item.url));
  uni.previewImage({
    current: urls[imgIndex],
    urls,
  });
}

function selectDefaultDate(entryKeys) {
  const todayKey = formatDateKey(new Date());
  return entryKeys.includes(todayKey) ? todayKey : entryKeys[0] || todayKey;
}

function matchesCategoryEntry(entry) {
  if (categoryId.value) {
    return entry.journal?.category?.id === categoryId.value;
  }
  const name = entry.journal?.category?.name || UNCATEGORIZED_LABEL;
  return name === categoryName.value;
}

async function loadCategoryDetail() {
  loading.value = true;
  try {
    const res = await fetchMonthEntries(currentYear.value, currentMonth.value);
    categoryMonthEntries.value = (res.data || []).filter(matchesCategoryEntry);
    journal.value = {
      title: categoryName.value,
      entries: categoryMonthEntries.value.map((entry) => ({ date: entry.date })),
    };

    const keys = [
      ...new Set(categoryMonthEntries.value.map((entry) => parseDateKey(entry.date))),
    ].sort();
    const defaultDate = selectDefaultDate(keys);
    selectedDate.value = defaultDate;
    loadEntriesForDate(defaultDate);
  } catch (error) {
    journal.value = null;
    categoryMonthEntries.value = [];
    uni.showToast({ title: "加载失败", icon: "none" });
  } finally {
    loading.value = false;
  }
}

async function loadJournal() {
  loading.value = true;
  try {
    const res = await fetchJournalDetail(journalId.value);
    journal.value = res.data;

    const keys = (journal.value.entries || []).map((entry) => parseDateKey(entry.date));
    const defaultDate = selectDefaultDate(keys);
    selectedDate.value = defaultDate;
    await loadEntryForDate(defaultDate);
  } catch (error) {
    uni.showToast({ title: "加载失败", icon: "none" });
  } finally {
    loading.value = false;
  }
}

onLoad((query) => {
  journalId.value = query.id || "";
  categoryId.value = query.categoryId || "";
  categoryName.value = query.name ? decodeURIComponent(query.name) : "";
  if (query.year) currentYear.value = Number(query.year);
  if (query.month) currentMonth.value = Number(query.month);
});

watch([currentYear, currentMonth], () => {
  if (isCategoryMode.value) {
    loadCategoryDetail();
  }
});

onShow(() => {
  if (journalId.value) {
    loadJournal();
  } else if (categoryId.value || categoryName.value) {
    loadCategoryDetail();
  }
});
</script>

<style scoped lang="scss">
@import "../../styles/theme.scss";

.page {
  min-height: 100vh;
  padding: 32rpx;
}

.state,
.entry-loading {
  padding: 40rpx 0;
  text-align: center;
  color: $miaoji-text-muted;
}

.journal-header {
  margin-bottom: 24rpx;
}

.title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: $miaoji-text-title;
}

.desc {
  display: block;
  margin-top: 8rpx;
  color: $miaoji-text-secondary;
  font-size: 26rpx;
}

.calendar-card,
.entry-card {
  background: $miaoji-bg-card;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 24rpx $miaoji-shadow;
}

.calendar-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.month-label {
  font-size: 32rpx;
  font-weight: 700;
  color: $miaoji-text-accent;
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

.day-cell {
  position: relative;
  height: 72rpx;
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

.day-cell.selected {
  background: $miaoji-primary;
  color: $miaoji-text-inverse;
  font-weight: 600;
}

.dot {
  position: absolute;
  bottom: 8rpx;
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background: $miaoji-primary;
}

.day-cell.selected .dot {
  background: $miaoji-text-inverse;
}

.entry-date {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: $miaoji-text-accent;
  margin-bottom: 16rpx;
}

.entry-title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: $miaoji-text-title;
  margin-bottom: 12rpx;
}

.entry-block.divided {
  margin-top: 28rpx;
  padding-top: 28rpx;
  border-top: 1rpx solid $miaoji-border;
}

.entry-content {
  display: block;
  font-size: 28rpx;
  line-height: 1.8;
  color: $miaoji-text-body;
  white-space: pre-wrap;
}

.entry-content.placeholder {
  color: $miaoji-text-muted;
  font-style: italic;
}

.entry-images {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 24rpx;
}

.entry-image {
  width: 200rpx;
  height: 200rpx;
  border-radius: 16rpx;
}
</style>
