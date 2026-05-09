Page({
  data: {
    billImage: '',
    imageLoaded: false,
    imageError: false,
    isSuccessMode: false  // 是否是成功页面模式
  },

  onLoad(options) {
    console.log('Preview page onLoad, options:', options)
    
    // 检查是否是成功模式
    if (options.success === 'true') {
      this.setData({ isSuccessMode: true })
    }
    
    if (options.image) {
      const imagePath = decodeURIComponent(options.image)
      console.log('Setting billImage:', imagePath)
      this.setData({ billImage: imagePath })
    } else {
      console.error('No image parameter received')
      this.setData({ imageError: true })
    }
  },

  onImageLoad(e) {
    console.log('Image loaded successfully:', e.detail)
    this.setData({ imageLoaded: true })
  },

  onImageError(e) {
    console.error('Image load error:', e.detail)
    this.setData({ imageError: true })
    wx.showToast({
      title: '图片加载失败',
      icon: 'none'
    })
  },

  saveToPhone() {
    wx.saveImageToPhotosAlbum({
      filePath: this.data.billImage,
      success: () => {
        wx.showToast({ title: '保存成功', icon: 'success' })
      },
      fail: () => {
        wx.showToast({ title: '保存失败', icon: 'none' })
      }
    })
  },

  goBack() {
    wx.navigateBack({
      delta: 1
    })
  },

  generateFinalBill() {
    // 显示成功页面
    wx.showModal({
      title: '票据生成成功！',
      content: '恭喜您获得「票据大师」称号',
      showCancel: false,
      confirmText: '完成',
      success: () => {
        // 可以跳转到任务完成页面或返回主页
        wx.navigateBack({
          delta: 2 // 返回到任务页面
        })
      }
    })
  },

  onShareAppMessage() {
    return {
      title: '我在晋商工坊制作了一张票据',
      imageUrl: this.data.billImage
    }
  },

  print() {
    wx.showToast({ title: '打印功能开发中', icon: 'none' })
  },

  goToMuseum() {
    wx.navigateTo({ url: '/pages/museum/museum' })
  },

  backToMap() {
    wx.redirectTo({ url: '/pages/map/map' })
  },

  createNew() {
    if (this.data.isSuccessMode) {
      // 成功模式下跳转到博物馆查看收藏
      wx.redirectTo({ url: '/pages/museum/museum' })
    } else {
      // 预览模式下跳转到任务列表
      wx.redirectTo({ url: '/pages/task/task' })
    }
  }
})
