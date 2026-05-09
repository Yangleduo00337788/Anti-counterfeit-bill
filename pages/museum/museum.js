const app = getApp()

Page({
  data: {
    cities: [
      { id: 1, name: '太原', iconType: 'bank', collected: false },
      { id: 2, name: '大同', iconType: 'bank', collected: false },
      { id: 3, name: '阳泉', iconType: 'bank', collected: false },
      { id: 4, name: '长治', iconType: 'bank', collected: false },
      { id: 5, name: '晋城', iconType: 'bank', collected: false },
      { id: 6, name: '朔州', iconType: 'bank', collected: false },
      { id: 7, name: '晋中', iconType: 'bank', collected: false },
      { id: 8, name: '运城', iconType: 'bank', collected: false },
      { id: 9, name: '忻州', iconType: 'bank', collected: false },
      { id: 10, name: '临汾', iconType: 'bank', collected: false },
      { id: 11, name: '吕梁', iconType: 'bank', collected: false }
    ],
    collectedCount: 0
  },

  onLoad(options) {
    // 检查是否是从票据生成成功跳转过来的
    if (options.success === 'true' && options.newBill) {
      this.showGenerationSuccess(decodeURIComponent(options.newBill))
    }
    this.loadCollections()
  },

  showGenerationSuccess(billImage) {
    wx.showModal({
      title: '🎉 票据生成成功！',
      content: '恭喜您成功制作了一张晋商票据！\n您的作品已保存到博物馆收藏中。',
      showCancel: false,
      confirmText: '查看收藏',
      success: () => {
        // 可以在这里添加显示新生成票据的逻辑
        wx.showToast({
          title: '票据已收藏',
          icon: 'success'
        })
      }
    })
  },

  loadCollections() {
    const collections = app.globalData.userProgress.collections || []
    const cities = this.data.cities.map(city => ({
      ...city,
      collected: collections.includes(city.id)
    }))
    const collectedCount = cities.filter(c => c.collected).length
    
    this.setData({ cities, collectedCount })
  },

  showCityDetail(e) {
    const id = e.currentTarget.dataset.id
    const city = this.data.cities.find(c => c.id === id)
    
    wx.showModal({
      title: city.name,
      content: city.collected ? '您已收集此印章' : '请前往当地博物馆扫码收集印章',
      showCancel: false
    })
  },

  scanQR() {
    wx.scanCode({
      success: (res) => {
        const cityId = parseInt(res.result)
        if (cityId && cityId <= 11) {
          this.collectSeal(cityId)
        } else {
          wx.showToast({ title: '无效的印章', icon: 'none' })
        }
      },
      fail: () => {
        wx.showToast({ title: '扫描失败', icon: 'none' })
      }
    })
  },

  collectSeal(cityId) {
    if (!app.globalData.userProgress.collections) {
      app.globalData.userProgress.collections = []
    }
    
    if (!app.globalData.userProgress.collections.includes(cityId)) {
      app.globalData.userProgress.collections.push(cityId)
      app.saveUserProgress()
      
      wx.showToast({ title: '收集成功！', icon: 'success' })
      this.loadCollections()
    } else {
      wx.showToast({ title: '已经收集过了', icon: 'none' })
    }
  },

  exportCertificate() {
    wx.showLoading({ title: '生成中...' })
    
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({ title: '纪念册生成成功', icon: 'success' })
    }, 2000)
  },

  backToMap() {
    wx.navigateBack()
  }
})
