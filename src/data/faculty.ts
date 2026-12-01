import type { Locale } from '../i18n/config';

export type FacultyCategory = 'academician' | 'distinguished' | 'overseas';

export interface FacultyLocalizedContent {
  name: string;
  title: string;
  college: string;
  shortDesc: string;
  bio: string;
}

export interface FacultyMember {
  id: string;
  category: FacultyCategory;
  image: string;
  email: string;
  zh: FacultyLocalizedContent;
  en: FacultyLocalizedContent;
}

export const facultyList: FacultyMember[] = [
  {
    id: 'zhang-wenyuan',
    category: 'distinguished',
    image:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=60',
    email: 'wyzhang@boyatech.edu.cn',
    zh: {
      name: '张文远 博士',
      title: '教授 / 博士生导师',
      college: '人工智能与自动化学院',
      shortDesc: '人工智能学院院长，主要研究方向为深度学习与计算机视觉。',
      bio: '张文远教授现任人工智能与自动化学院院长、博士生导师，国家级特聘教授。长期从事深度学习基础理论、大规模视觉表征及工业智能检测研究，主持国家自然科学基金重点项目3项，在 TPAMI、CVPR、NeurIPS 等顶级期刊与会议发表论文 80 余篇。',
    },
    en: {
      name: 'Dr. Zhang Wenyuan',
      title: 'Professor / Doctoral Advisor',
      college: 'School of AI & Automation',
      shortDesc: 'Dean of the School of AI, specializing in deep learning and computer vision.',
      bio: 'Prof. Zhang Wenyuan serves as Dean of the School of AI & Automation and is a National Distinguished Professor. His research spans deep learning theory, large-scale visual representation, and industrial inspection. He has led three NSFC Key Programs and published over 80 papers in TPAMI, CVPR, and NeurIPS.',
    },
  },
  {
    id: 'li-yaqin',
    category: 'overseas',
    image:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=60',
    email: 'yqli@boyatech.edu.cn',
    zh: {
      name: '李雅琴 博士',
      title: '副教授 / 系主任',
      college: '材料科学与工程学院',
      shortDesc: '材料科学专家，专注于纳米材料在新能源领域的应用研究。',
      bio: '李雅琴副教授毕业于海外知名理工院校材料科学系，获博士学位后归国任教。主要研究方向为纳米能源材料、固态锂电池电解质界面工程，入选省部级海外高层次青年人才计划，发表 SCI 论文 40 余篇。',
    },
    en: {
      name: 'Dr. Li Yaqin',
      title: 'Associate Professor / Department Chair',
      college: 'School of Materials Science & Engineering',
      shortDesc: 'Materials scientist focusing on nanomaterials for clean energy storage applications.',
      bio: 'Dr. Li Yaqin earned her doctorate abroad in Materials Science before joining BIT. Her research focuses on nano-energy materials and solid-state lithium battery electrolyte interfaces. Selected for provincial overseas young talent programs, she has authored over 40 SCI-indexed articles.',
    },
  },
  {
    id: 'wang-jianguo',
    category: 'academician',
    image:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=60',
    email: 'jgwang@boyatech.edu.cn',
    zh: {
      name: '王建国 院士',
      title: '终身荣誉教授 / 中国工程院院士',
      college: '计算机科学与技术学院',
      shortDesc: '中国工程院院士，通信工程领域的领军人物。',
      bio: '王建国院士是我国通信工程与智能感知领域的领军学者，中国工程院院士、博雅科技学院双聘终身荣誉教授。长期致力于新一代无线通信架构与空天地一体化网络研究，曾获国家科技进步一等奖。',
    },
    en: {
      name: 'Prof. Wang Jianguo',
      title: 'Honorary Chair Professor / CAE Academician',
      college: 'School of Computer Science & Technology',
      shortDesc: 'Member of the Chinese Academy of Engineering and pioneer in telecommunications.',
      bio: 'Academician Wang Jianguo is a leading authority in wireless communication architectures and space-air-ground integrated networks. A Member of the Chinese Academy of Engineering and Honorary Chair Professor at BIT, he is a recipient of the First Prize of the National Science and Technology Progress Award.',
    },
  },
  {
    id: 'zhao-bo',
    category: 'overseas',
    image:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=60',
    email: 'bzhao@boyatech.edu.cn',
    zh: {
      name: '赵博 博士',
      title: '副教授',
      college: '计算机科学与技术学院',
      shortDesc: '软件工程系，专注于分布式系统与云计算架构。',
      bio: '赵博副教授曾于海外顶级系统实验室担任研究员，现就职于软件工程系。主要研究方向为分布式共识协议、云原生调度系统与高可靠存储引擎，多项研究成果已落地头部云厂商生产集群。',
    },
    en: {
      name: 'Dr. Zhao Bo',
      title: 'Associate Professor',
      college: 'School of Computer Science & Technology',
      shortDesc: 'Software Engineering faculty focusing on distributed systems and cloud architecture.',
      bio: 'Formerly a researcher at an international systems lab, Dr. Zhao Bo specializes in distributed consensus protocols, cloud-native scheduling, and fault-tolerant storage engines. Several of his designs are deployed in large-scale production cloud clusters.',
    },
  },
];

export function getFacultyItem(item: FacultyMember, locale: Locale): FacultyLocalizedContent {
  return item[locale];
}
