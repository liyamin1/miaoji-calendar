<template>
  <view class="page">
    <view class="profile-card">
      <view class="avatar">妙</view>
      <view class="info">
        <text class="name">妙记用户</text>
        <text class="desc">记录生活的每一刻</text>
      </view>
    </view>

    <view class="menu-card">
      <view class="menu-item">
        <text>记录本数量</text>
        <text class="value">{{ stats.journals }}</text>
      </view>
      <view class="menu-item">
        <text>总记录条数</text>
        <text class="value">{{ stats.entries }}</text>
      </view>
    </view>

    <view class="menu-card">
      <view class="menu-item">
        <text>关于妙记</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item">
        <text>设置</text>
        <text class="arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { fetchJournals } from "../../api/journals";

const stats = reactive({
  journals: 0,
  entries: 0,
});

async function loadStats() {
  try {
    const res = await fetchJournals();
    const list = res.data || [];
    stats.journals = list.length;
    stats.entries = list.reduce((sum, item) => sum + (item._count?.entries || 0), 0);
  } catch (error) {
    stats.journals = 0;
    stats.entries = 0;
  }
}

onShow(() => {
  loadStats();
});
</script>

<style scoped lang="scss">
@import "../../styles/theme.scss";

.page {
  min-height: 100vh;
  padding: 32rpx;
}

.profile-card,
.menu-card {
  background: $miaoji-bg-card;
  border-radius: 20rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 24rpx $miaoji-shadow;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.avatar {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, $miaoji-primary 0%, #ffb088 100%);
  color: $miaoji-text-inverse;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  font-weight: 700;
  box-shadow: 0 8rpx 20rpx rgba(255, 127, 107, 0.35);
}

.name {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: $miaoji-text-title;
}

.desc {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: $miaoji-text-accent;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid $miaoji-border;
  font-size: 28rpx;
  color: $miaoji-text-body;
}

.menu-item:last-child {
  border-bottom: none;
}

.value {
  font-size: 32rpx;
  font-weight: 700;
  color: $miaoji-text-accent;
}

.arrow {
  color: $miaoji-text-muted;
}
</style>
