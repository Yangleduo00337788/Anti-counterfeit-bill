// 票据模板配置
// 提供预设的票据样式模板

const BILL_TEMPLATES = {
  classic_remittance: {
    id: 'classic_remittance',
    name: '经典汇兑票',
    category: '汇兑',
    description: '传统票号汇兑样式，深红万字纹边框，古旧宣纸',
    config: {
      paperType: 'aged',
      borderType: 'wanzi',
      bannerText: '汇通天下',
      mainText: '凭票回付'
    }
  },
  
  elegant_deposit: {
    id: 'elegant_deposit',
    name: '雅致存款凭证',
    category: '存款',
    description: '简约素雅风格，白宣纸底，适合存款业务',
    config: {
      paperType: 'white',
      borderType: 'simple',
      bannerText: '诚信经商',
      mainText: '存款凭证'
    }
  },
  
  imperial_draft: {
    id: 'imperial_draft',
    name: '宝钞样式票据',
    category: '汇兑',
    description: '仿古代宝钞，古铜雷纹边框，黄麻纸底',
    config: {
      paperType: 'yellow',
      borderType: 'leiwen',
      bannerText: '天下通行',
      mainText: '宝钞汇兑'
    }
  },
  
  auspicious_withdraw: {
    id: 'auspicious_withdraw',
    name: '祥云取款票',
    category: '取款',
    description: '卷草纹样边框，朱砂纸底，寓意吉祥',
    config: {
      paperType: 'red',
      borderType: 'juancao',
      bannerText: '福寿康宁',
      mainText: '取款凭证'
    }
  },
  
  simple_remittance: {
    id: 'simple_remittance',
    name: '简约汇兑票',
    category: '汇兑',
    description: '无边框装饰，古旧宣纸，简洁大方',
    config: {
      paperType: 'aged',
      borderType: 'none',
      bannerText: '汇通天下',
      mainText: '凭票回付'
    }
  },
  
  festive_deposit: {
    id: 'festive_deposit',
    name: '喜庆存款凭证',
    category: '存款',
    description: '卷草纹边框，朱砂纸底，喜庆氛围',
    config: {
      paperType: 'red',
      borderType: 'juancao',
      bannerText: '信义为本',
      mainText: '存款凭证'
    }
  }
}

// 获取模板配置
function getTemplate(templateId) {
  return BILL_TEMPLATES[templateId]
}

// 获取所有模板
function getAllTemplates() {
  return Object.values(BILL_TEMPLATES)
}

// 按分类获取模板
function getTemplatesByCategory(category) {
  return Object.values(BILL_TEMPLATES).filter(t => t.category === category)
}

// 获取推荐模板（根据业务类型）
function getRecommendedTemplate(businessType) {
  const recommendations = {
    '汇兑': 'classic_remittance',
    '存款': 'elegant_deposit',
    '取款': 'auspicious_withdraw',
    '货运单': 'simple_remittance',
    '商业书信': 'elegant_deposit',
    '放贷': 'imperial_draft'
  }
  
  const templateId = recommendations[businessType] || 'classic_remittance'
  return BILL_TEMPLATES[templateId]
}

module.exports = {
  BILL_TEMPLATES,
  getTemplate,
  getAllTemplates,
  getTemplatesByCategory,
  getRecommendedTemplate
}
