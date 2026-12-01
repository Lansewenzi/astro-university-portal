import type { Locale } from '../i18n/config';

export type NewsCategory = 'research' | 'campus' | 'notice' | 'media';

export interface NewsLocalizedContent {
  monthLabel: string;
  dateFormatted: string;
  categoryLabel: string;
  title: string;
  excerpt: string;
  fullText: string;
  imageAlt?: string;
}

export interface NewsItem {
  id: string;
  category: NewsCategory;
  date: string;
  day: string;
  image?: string;
  zh: NewsLocalizedContent;
  en: NewsLocalizedContent;
}

export const newsList: NewsItem[] = [
  {
    id: 'news-1',
    category: 'research',
    date: '2026-11-15',
    day: '15',
    image:
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    zh: {
      monthLabel: '11月',
      dateFormatted: '2026年 11月 15日',
      categoryLabel: '学术科研',
      title: '我院人工智能实验室在神经网络算法领域取得突破性进展',
      excerpt:
        '该成果已在国际顶级期刊《Nature Machine Intelligence》发表，标志着我院在AI基础研究领域迈上新台阶。',
      fullText:
        '实验室团队历时三年攻关，提出了一种新型稀疏注意力与脉冲神经协同推理框架，在保证视觉与多模态识别精度的同时将推理能耗降低 42%。该成果已在智慧医疗影像分析与工业质检场景中完成试点部署。',
      imageAlt: '人工智能神经网络',
    },
    en: {
      monthLabel: 'Nov',
      dateFormatted: 'Nov 15, 2026',
      categoryLabel: 'Research',
      title: 'BIT AI Lab Achieves Breakthrough in Energy-Efficient Neural Network Algorithms',
      excerpt:
        'Published in Nature Machine Intelligence, the study marks a major milestone for BIT in foundational AI research.',
      fullText:
        'Following three years of investigation, the lab introduced a sparse-attention and spiking-neural hybrid inference framework that cuts inference energy consumption by 42% while preserving multimodal recognition accuracy. Pilot deployments are already underway in medical imaging and industrial inspection.',
      imageAlt: 'Artificial intelligence neural networks',
    },
  },
  {
    id: 'news-2',
    category: 'research',
    date: '2026-11-08',
    day: '08',
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    zh: {
      monthLabel: '11月',
      dateFormatted: '2026年 11月 08日',
      categoryLabel: '学术科研',
      title: '承办“2026未来能源与可持续发展国际论坛”',
      excerpt: '来自全球十余个国家的专家学者齐聚博雅，共同探讨碳中和背景下的能源技术革新路径。',
      fullText:
        '论坛围绕固态储能电池、高效光伏器件及智能微电网调度等议题展开 20 余场主旨报告。会议期间，与会代表实地参观了我院先进能源材料及器件重点实验室，并达成多项联合攻关意向。',
      imageAlt: '学术会议',
    },
    en: {
      monthLabel: 'Nov',
      dateFormatted: 'Nov 08, 2026',
      categoryLabel: 'Research',
      title: 'BIT Hosts the 2026 International Forum on Future Energy & Sustainability',
      excerpt:
        'Scholars from over ten countries convened at BIT to discuss clean-energy innovation toward carbon neutrality.',
      fullText:
        'Featuring over 20 keynote talks on solid-state batteries, high-efficiency photovoltaics, and smart microgrid dispatch, the forum also included guided tours of the Key Laboratory of Advanced Energy Materials and led to multiple international joint research agreements.',
      imageAlt: 'International academic forum',
    },
  },
  {
    id: 'news-3',
    category: 'media',
    date: '2026-11-01',
    day: '01',
    image:
      'https://images.unsplash.com/photo-1564981797816-1043664bf78d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    zh: {
      monthLabel: '11月',
      dateFormatted: '2026年 11月 01日',
      categoryLabel: '媒体博雅',
      title: '与华为签署全面战略合作协议，共建“未来技术学院”',
      excerpt: '双方将在5G应用、云计算人才培养等方面展开深度合作，探索产教融合新模式。',
      fullText:
        '根据合作协议，双方将联合建设智能计算与云原生实验平台，共同开发前沿工程实践课程，并每年选派优秀本科生及研究生进入联合创新中心参与真实产业项目研发。',
      imageAlt: '校企合作',
    },
    en: {
      monthLabel: 'Nov',
      dateFormatted: 'Nov 01, 2026',
      categoryLabel: 'Media',
      title: 'Strategic Partnership Signed with Huawei to Co-Build the School of Future Technology',
      excerpt:
        'Both sides will deepen collaboration on 5G applications and cloud engineering talent cultivation.',
      fullText:
        'Under the agreement, BIT and Huawei will jointly construct an intelligent computing and cloud-native teaching laboratory, co-design industry-integrated curricula, and mentor undergraduate and graduate fellows on live R&D projects.',
      imageAlt: 'University-industry partnership',
    },
  },
  {
    id: 'news-4',
    category: 'campus',
    date: '2026-10-24',
    day: '24',
    zh: {
      monthLabel: '10月',
      dateFormatted: '2026年 10月 24日',
      categoryLabel: '校园生活',
      title: '2026年“博雅杯”大学生科技创新文化节圆满落幕',
      excerpt:
        '全院百余支学生团队携智能机器人、绿色能源装置等原创作品同台竞技，充分展现青年学子工程实践风采。',
      fullText:
        '本届科技节历时两周，共设置智能制造赛道、AI 算法挑战赛及交叉学科创意展三大板块，最终评选出特等奖 6 项、一等奖 15 项，优秀作品将获学院创新基金孵化支持。',
    },
    en: {
      monthLabel: 'Oct',
      dateFormatted: 'Oct 24, 2026',
      categoryLabel: 'Campus Life',
      title: '2026 Boya Cup Student Science & Innovation Festival Concludes Successfully',
      excerpt:
        'Over 100 student teams showcased original robotics, green energy prototypes, and interdisciplinary engineering projects.',
      fullText:
        'Spanning two weeks across intelligent manufacturing, AI algorithm challenges, and an interdisciplinary showcase, the festival awarded 6 Grand Prizes and 15 First Prizes, with winning teams receiving seed funding from the BIT Student Innovation Fund.',
    },
  },
  {
    id: 'news-5',
    category: 'notice',
    date: '2026-10-18',
    day: '18',
    zh: {
      monthLabel: '10月',
      dateFormatted: '2026年 10月 18日',
      categoryLabel: '通知公告',
      title: '关于开放2027年秋季本科及研究生入学在线申请通道的通知',
      excerpt:
        '2027年秋季入学在线申请系统现已正式开启，申请截止日期为 2027年6月30日，请广大考生按要求提交材料。',
      fullText:
        '申请人请前往“申请入学”页面如实填写个人基本信息、申请层次、意向学院与个人陈述。招生办公室将于材料审核后通过预留邮箱发送初审通知及面试安排。',
    },
    en: {
      monthLabel: 'Oct',
      dateFormatted: 'Oct 18, 2026',
      categoryLabel: 'Notices',
      title: 'Fall 2027 Undergraduate & Graduate Online Application Portal Now Open',
      excerpt:
        'The online admissions portal for Fall 2027 enrollment is open through June 30, 2027. Prospective applicants may apply online.',
      fullText:
        'Applicants should visit the Online Application page to submit personal details, target degree level, intended school, and a personal statement. The Admissions Office will notify shortlisted candidates via their registered email.',
    },
  },
  {
    id: 'news-6',
    category: 'campus',
    date: '2026-10-10',
    day: '10',
    zh: {
      monthLabel: '10月',
      dateFormatted: '2026年 10月 10日',
      categoryLabel: '校园生活',
      title: '新落成智能图书馆全面启用，24小时自习空间服务全校师生',
      excerpt:
        '图书馆新增数字化研习室、学术检索专区与静音阅读舱，为师生科研学习提供更加舒适高效的环境。',
      fullText:
        '新馆建筑面积达 2.4 万平方米，整合馆藏纸质图书 120 万册及国内外主流学术数据库，支持校园卡线上预约研讨室与自助借还服务。',
    },
    en: {
      monthLabel: 'Oct',
      dateFormatted: 'Oct 10, 2026',
      categoryLabel: 'Campus Life',
      title: 'New Smart Library Opens with 24/7 Collaborative & Quiet Study Spaces',
      excerpt:
        'Featuring digital seminar rooms, academic database terminals, and acoustic study pods for students and researchers.',
      fullText:
        'Covering 24,000 square meters, the new facility houses 1.2 million print volumes alongside major global research databases, with mobile booking for seminar rooms and self-service circulation.',
    },
  },
];

export function getNewsContent(item: NewsItem, locale: Locale): NewsLocalizedContent {
  return item[locale];
}
