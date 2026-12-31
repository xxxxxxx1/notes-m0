<script setup>
import { onLaunch } from '@dcloudio/uni-app'
import { ensureLoaded } from './core/store'

onLaunch(() => {
  ensureLoaded()
})
</script>

<style>
page {
  background-color: #ffffff;
  color: #171717;
  font-family: -apple-system, "PingFang SC", "Helvetica Neue", sans-serif;
  font-size: 28rpx;
}

view,
text,
input,
textarea {
  box-sizing: border-box;
}
</style>
