// 百科科普页
const app = getApp()

Page({
  data: {
    currentSection: 0,
    sections: [
      {
        id: 'intro',
        title: '票据防伪的意义',
        content: '晋商票号票据是古代金融凭证，承载着巨额银两的流转。一张票据动辄数百上千两白银，若被伪造将造成巨大损失。因此，票号发展出一套完善的防伪体系，确保票据真实可靠，维护商业信用。'
      },
      {
        id: 'seals',
        title: '五大核心防伪印章',
        content: '晋商票据采用五种核心印章：',
        items: [
          {
            name: '抬头章',
            desc: '加盖于票据开头，多为票号名称或标识，用于表明票据出具主体，起标识与初步防伪作用。常见菱形、方形等形制，印文多为票号字号如"日昇昌记"。',
            shape: 'square',
            image: '/images/清明上河图.jpg'
          },
          {
            name: '押数章',
            desc: '专门盖在票据金额、款项数额等关键数字处，防止数字被篡改。部分会搭配密押制度，印文常为复杂图案或特殊文字，增加伪造难度。',
            shape: 'square',
            image: '/images/清明上河图.jpg'
          },
          {
            name: '落地章',
            desc: '在票据兑付地（分号）核验无误后加盖，作为款项已核对、准备支付的确认标识，是票据生效的重要凭证。多为分号专属印章，便于责任追溯。',
            shape: 'round',
            image: '/images/清明上河图.jpg'
          },
          {
            name: '骑缝章',
            desc: '加盖在票据的骑缝处，若票据一式多联，各联对齐后盖章，使各联印章完整相连，防止票据被换页、伪造，保证票据各联的一致性与完整性。',
            shape: 'round',
            image: '/images/清明上河图.jpg'
          },
          {
            name: '防伪章',
            desc: '专门用于防伪的印章，雕刻工艺复杂，如套印、微雕暗记、特殊印泥等。部分印章有细如发丝的锯齿纹或微型暗记文字，需特制工具核验。',
            shape: 'square',
            image: '/images/清明上河图.jpg'
          }
        ]
      },
      {
        id: 'other',
        title: '其他防伪手段',
        content: '除印章外，晋商还采用：',
        items: [
          { name: '暗记密押', desc: '使用特殊符号或暗语标记金额和日期' },
          { name: '特制纸张', desc: '采用特殊工艺制作的宣纸，难以仿制' },
          { name: '花押签名', desc: '经手人的独特签名，类似现代签字' },
          { name: '编号管理', desc: '每张票据有唯一编号，便于追溯' }
        ]
      }
    ],
    selectedSeal: null,
    showSealDetail: false
  },

  onLoad() {
    // 标记用户已完成百科学习
    if (!app.globalData.userProgress.encyclopediaCompleted) {
      app.globalData.userProgress.encyclopediaCompleted = true
      app.saveUserProgress()
    }
  },

  switchSection(e) {
    const index = e.currentTarget.dataset.index
    this.setData({ currentSection: index })
  },

  showSealDetail(e) {
    const seal = e.currentTarget.dataset.seal
    this.setData({
      selectedSeal: seal,
      showSealDetail: true
    })
  },

  closeSealDetail() {
    this.setData({ showSealDetail: false })
  },

  goToQuiz() {
    // 修改流程：百科 → 地图 → 答题
    wx.navigateTo({
      url: '/pages/map/map'
    })
  }
})
