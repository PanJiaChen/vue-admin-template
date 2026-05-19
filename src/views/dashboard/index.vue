<template>
  <el-card class="box-card" shadow="never">
    <div slot="header" class="clearfix">
      <span>个人中心</span>
      <!-- <el-button style="float: right; padding: 3px 0" type="text">操作按钮</el-button> -->
    </div>
    <div class="card-box">
      <img class="card-avatar" :src="userInfo.avatar" alt="">
      <div class="card-name">{{ userInfo.name }}</div>
      <div class="card-introduction"><el-input class="el_input" v-model="input" @blur="Blur"></el-input>
      </div>
    </div>
    <transition name="fade">
      <div class="toast-fixed" v-show="showToast">修改成功喵~</div>
    </transition>
  </el-card>
</template>

<script>
import { setIntroduction } from '@/api/user';
import { mapGetters } from 'vuex'

export default {
  name: 'Dashboard',
  created() {
    this.input = this.userInfo.introduction
  },
  data() {
    return {
      input: '',
      showToast: false
    }
  },
  methods: {
    async Blur() {
      const res = await setIntroduction(this.input)
      console.log(res);
      // this.showToast = true
      // setTimeout(() => {
      //   this.showToast = false
      // }, 2000)
    }
  },
  computed: {
    ...mapGetters([
      'userInfo'
    ])
  }
}
</script>

<style lang="scss" scoped>
.text {
  font-size: 14px;
}

.clearfix:before,
.clearfix:after {
  display: table;
  content: "";
}

.clearfix:after {
  clear: both
}

.box-card {
  width: 100%;

  .card {
    &-box {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
    }

    &-avatar {
      width: 125px;
      height: 125px;
      border-radius: 50%;
    }

    &-name {
      font-weight: 600;
      font-size: 18px;
      padding: 10px 0;
    }

    .introduction {
      font-style: italic
    }
  }

  .toast-fixed {
    position: fixed;
    bottom: 50%;
    left: 50%;
    transform: translate(-50%, 50%);
    padding: 10px 25px;
    background-color: rgba(0, 0, 0, 0.6);
    color: #fff;
    border-radius: 8px;
  }


  .fade-enter-active,
  .fade-leave-active {
    transition: all 0.4s ease;
  }

  /* 隐藏状态下的样式（刚准备进来，以及彻底离开后的状态） */
  .fade-enter,
  .fade-leave-to {
    opacity: 0;
    transform: translate(-50%, 40%);
    /* 💡 还能顺便做位移动画，实现从下往上淡淡飘出的高级感 */
  }

  .el_input {
    ::v-deep .el-input__inner {
      border-color: transparent; // 去掉普通状态下的边框
      transition: all 0.3s;

      &:hover {
        background-color: rgba(238, 229, 229, 0.1);
        border-color: rgba(37, 20, 20, 0.1); // 悬停时给一个淡淡的灰色边框，Element UI 的标准悬停色
      }

      &:focus {
        border-color: rgb(52, 175, 223);
      }
    }
  }

}
</style>
