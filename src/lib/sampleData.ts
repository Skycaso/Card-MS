import { Contact, PersonalCard } from '../types';

export const INITIAL_PERSONAL_CARD: PersonalCard = {
  name: '林志豪 Lin Chih-Hao',
  company: '前瞻創新科技股份有限公司 TechVista Inc.',
  title: '產品經理 Product Manager',
  phone: '0912-345-678',
  email: 'chihhao.lin@techvista.io',
  address: '台北市信義區松仁路100號18樓',
  website: 'https://www.techvista.io',
  notes: '專長 AI 產品規劃、跨國團隊溝通與敏捷開發',
  socialLine: '@techvista_lin',
  socialLinkedin: 'https://linkedin.com/in/chihhao-lin',
  themeColor: '#2563eb' // Blue
};

export const SAMPLE_CONTACTS: Contact[] = [
  {
    id: 'c-1',
    name: '張家瑋 David Chang',
    company: '極光智聯科技 Corp.',
    title: '技術總監 CTO',
    phone: '0922-111-222',
    email: 'david.chang@aurora-ai.com',
    address: '新竹市東區新竹科學園區展業一路1號',
    website: 'https://aurora-ai.com',
    notes: '2026Computex展覽認識，關注 Cloud & Edge AI 解決方案。',
    tags: ['客戶', '展覽', 'VIP'],
    industry: '科技業',
    region: '新竹市',
    isFavorite: true,
    createdDate: '2026-07-15 10:30',
    lastContactDate: '2026-08-01',
    contactLogs: [
      { id: 'l-1', date: '2026-07-15 11:00', note: 'Computex 攤位交流名片', type: 'meeting' },
      { id: 'l-2', date: '2026-08-01 14:20', note: '電話討論 AI 邊緣運算合作', type: 'call' }
    ]
  },
  {
    id: 'c-2',
    name: '陳雅婷 Emily Chen',
    company: '國泰永續創投 Cathay Capital',
    title: '副總經理 VP',
    phone: '02-2700-8888 #1201',
    email: 'emily.chen@cathay-cap.com.tw',
    address: '台北市大安區仁愛路四段296號',
    website: 'https://cathay-cap.com.tw',
    notes: '創投機構負責科技與生醫領域，有早期投資需求。',
    tags: ['投資人', '重要夥伴'],
    industry: '金融業',
    region: '台北市',
    isFavorite: true,
    createdDate: '2026-06-20 15:45',
    lastContactDate: '2026-07-28',
    contactLogs: [
      { id: 'l-3', date: '2026-07-28 16:00', note: '寄送 Q3 Pitch Deck 資料', type: 'email' }
    ]
  },
  {
    id: 'c-3',
    name: '王建宏 Ken Wang',
    company: '台灣精密自動化 Co., Ltd.',
    title: '採購部經理 Purchasing Manager',
    phone: '04-2359-1234',
    email: 'ken.wang@tpa-auto.com',
    address: '台中市西屯區工業區三十八路88號',
    website: 'https://tpa-auto.com',
    notes: '零件與自動化設備供應商，報價迅速且品質穩定。',
    tags: ['供應商', '製造業'],
    industry: '製造業',
    region: '台中市',
    isFavorite: false,
    createdDate: '2026-05-10 09:15',
    lastContactDate: '2026-06-15',
    contactLogs: []
  },
  {
    id: 'c-4',
    name: '黃雅琪 Angela Huang',
    company: '聯美數位行銷 Group',
    title: '品牌資深總監 Marketing Director',
    phone: '0988-999-000',
    email: 'angela@united-media.com',
    address: '台北市信義區松高路9號12樓',
    website: 'https://united-media.com',
    notes: '舊同學，目前在負責數位行銷與媒體廣告購買。',
    tags: ['朋友', '行銷'],
    industry: '服務業',
    region: '台北市',
    isFavorite: false,
    createdDate: '2026-04-02 18:20',
    lastContactDate: '2026-07-10',
    contactLogs: []
  },
  {
    id: 'c-5',
    name: 'Michael Smith',
    company: 'Global Software Solutions Inc.',
    title: 'Director of Business Development',
    phone: '+1 (415) 555-0199',
    email: 'm.smith@gss-tech.com',
    address: '500 Howard St, San Francisco, CA 94105, USA',
    website: 'https://gss-tech.com',
    notes: '北美市場經銷合作夥伴，預計於下季度洽談跨國經銷合約。',
    tags: ['客戶', '海外', 'VIP'],
    industry: '科技業',
    region: '國外',
    isFavorite: true,
    createdDate: '2026-03-18 11:00',
    lastContactDate: '2026-08-05',
    contactLogs: [
      { id: 'l-4', date: '2026-08-05 09:30', note: '線上視訊會議確認 NDA 條款', type: 'meeting' }
    ]
  }
];

// Preset sample card images for quick demo testing
export const SAMPLE_CARD_PRESETS = [
  {
    name: '張家瑋 (極光智聯 CTO)',
    imageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
    data: {
      name: '張家瑋',
      company: '極光智聯科技 Corp.',
      title: '技術總監 CTO',
      phone: '0922-111-222',
      email: 'david.chang@aurora-ai.com',
      address: '新竹市東區新竹科學園區展業一路1號',
      website: 'https://aurora-ai.com',
      notes: '人工智慧與邊緣運算專家',
      suggestedTags: ['科技業', '展覽', 'VIP'],
      suggestedIndustry: '科技業',
      suggestedRegion: '新竹市'
    }
  },
  {
    name: '陳雅婷 (國泰永續創投 VP)',
    imageUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&auto=format&fit=crop&q=80',
    data: {
      name: '陳雅婷',
      company: '國泰永續創投 Cathay Capital',
      title: '副總經理 VP',
      phone: '02-2700-8888 #1201',
      email: 'emily.chen@cathay-cap.com.tw',
      address: '台北市大安區仁愛路四段296號',
      website: 'https://cathay-cap.com.tw',
      notes: '專注創投投資與企業轉型加速',
      suggestedTags: ['投資人', '金融業'],
      suggestedIndustry: '金融業',
      suggestedRegion: '台北市'
    }
  }
];
