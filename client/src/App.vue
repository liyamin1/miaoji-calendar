<script setup>
import { onLaunch } from "@dcloudio/uni-app";

onLaunch(() => {
  console.log("妙记 App Launch");
});
</script>

<style lang="scss">
@import "./uni.scss";
@import "./styles/theme.scss";

page {
  background-color: $miaoji-page-bg;
  color: $miaoji-text-body;
  font-family: $miaoji-font-family;
  font-size: 28rpx;
  -webkit-font-smoothing: antialiased;
}

button,
input,
textarea {
  font-family: $miaoji-font-family;
}
</style>
