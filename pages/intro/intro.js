// 防伪介绍页
Page({
  data: {
    currentPage: 0,
    pages: [
      {
        title: '晋商票号的防伪智慧',
        content: '晋商票号是中国金融史上的一大创举，其票据防伪技术堪称古代金融安全的典范。通过精密的印章系统、暗记密押、特殊纸张等多重防伪手段，确保了巨额银两的安全流转。',
        image: '/images/清明上河图.jpg'
      },
      {
        title: '票号分布地图',
        content: '晋商票号遍布全国，形成了庞大的金融网络。从平遥的日升昌，到各地的分号，构建起中国近代金融的雏形。',
        image: '/images/清明上河图.jpg',
        showMap: true
      },
      {
        title: '五大核心防伪印章',
        content: '抬头章：标明票号身份\n押数章：防止金额篡改\n落地章：确认兑付资格\n骑缝章：防止换页伪造\n防伪章：复杂工艺难以仿制',
        image: '/images/清明上河图.jpg'
      },
      {
        title: '开启您的晋商之旅',
        content: '接下来，您将通过百科科普了解票据知识，通过快问快答检验学习成果，最后亲手设计一张属于自己的晋商票据！',
        image: '/images/清明上河图.jpg'
      }
    ],
    // 地图节点数据
    mapNodes: [
      { id: 1, name: '日升昌', x: 35, y: 40 },
      { id: 2, name: '百川通', x: 65, y: 35 },
      { id: 3, name: '协同庆', x: 50, y: 60 }
    ]
  },

  nextPage() {
    if (this.data.currentPage < this.data.pages.length - 1) {
      this.setData({
        currentPage: this.data.currentPage + 1
      })
    } else {
      this.startJourney()
    }
  },

  prevPage() {
    if (this.data.currentPage > 0) {
      this.setData({
        currentPage: this.data.currentPage - 1
      })
    }
  },

  skipIntro() {
    this.startJourney()
  },

  startJourney() {
    wx.redirectTo({
      url: '/pages/encyclopedia/encyclopedia'
    })
  }
})
