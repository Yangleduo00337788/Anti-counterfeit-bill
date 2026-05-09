// 边框配置系统
// 将复杂的Canvas绘制改为配置化管理

const BORDER_CONFIGS = {
  wanzi: {
    id: 'wanzi',
    name: '万字纹',
    description: '传统卍字连续纹样，象征吉祥万德，深红金色调',
    renderType: 'canvas',
    paperType: 'aged',
    category: 'classic',
    colors: {
      frame: '#6B1C23',
      pattern: '#8C2A2E',
      accent: '#C9A84C'
    }
  },
  
  juancao: {
    id: 'juancao',
    name: '卷草纹',
    description: '缠枝花草纹样，翠绿玉色调，优雅灵动',
    renderType: 'canvas',
    paperType: 'yellow',
    category: 'auspicious',
    colors: {
      frame: '#2D5F3A',
      pattern: '#3A7D4F',
      accent: '#7BAE6B'
    }
  },
  
  leiwen: {
    id: 'leiwen',
    name: '雷纹',
    description: '商周青铜器经典方折雷纹，古铜墨色调，庄重肃穆',
    renderType: 'canvas',
    paperType: 'white',
    category: 'imperial',
    colors: {
      frame: '#3B3024',
      pattern: '#5C4A36',
      accent: '#A8834F'
    }
  },
  
  simple: {
    id: 'simple',
    name: '素雅边框',
    description: '简约素笺风格，淡墨边框，清雅脱俗',
    renderType: 'canvas',
    paperType: 'white',
    category: 'simple',
    colors: {
      frame: '#5a4a3a',
      line: '#7a6a5a'
    }
  },
  
  none: {
    id: 'none',
    name: '无边框',
    description: '不使用边框装饰',
    renderType: 'none',
    paperType: 'aged',
    category: 'simple'
  }
}

// 获取边框配置
function getBorderConfig(borderType) {
  return BORDER_CONFIGS[borderType] || BORDER_CONFIGS.none
}

// 获取所有边框列表
function getAllBorders() {
  return Object.values(BORDER_CONFIGS)
}

// 按分类获取边框
function getBordersByCategory(category) {
  return Object.values(BORDER_CONFIGS).filter(b => b.category === category)
}

module.exports = {
  BORDER_CONFIGS,
  getBorderConfig,
  getAllBorders,
  getBordersByCategory
}
