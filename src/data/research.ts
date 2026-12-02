import type { Locale } from '../i18n/config';
import type { IconName } from '../types/icon';

export interface ResearchArea {
  icon: Extract<IconName, 'microchip' | 'leaf' | 'robot'>;
  zh: { title: string; description: string };
  en: { title: string; description: string };
}

export const researchAreas: ResearchArea[] = [
  {
    icon: 'microchip',
    zh: {
      title: '人工智能与大数据',
      description:
        '聚焦计算机视觉、自然语言处理及工业大数据分析，致力于解决智能制造中的核心算法问题。',
    },
    en: {
      title: 'Artificial Intelligence & Big Data',
      description:
        'Focusing on computer vision, natural language processing, and industrial data analytics to solve core algorithmic challenges in smart manufacturing.',
    },
  },
  {
    icon: 'leaf',
    zh: {
      title: '新能源与新材料',
      description: '主要研究高效太阳能电池、固态锂电池关键材料及碳捕集技术。',
    },
    en: {
      title: 'New Energy & Advanced Materials',
      description:
        'Advancing high-efficiency solar cells, key materials for solid-state lithium batteries, and carbon capture technologies.',
    },
  },
  {
    icon: 'robot',
    zh: {
      title: '智能机器人技术',
      description: '研发特种作业机器人、医疗手术机器人及人机协作系统。',
    },
    en: {
      title: 'Intelligent Robotics',
      description:
        'Developing specialized field robots, surgical robotics, and safe human-robot collaboration systems.',
    },
  },
];

export const keyLabs: Record<Locale, string[]> = {
  zh: [
    '智能感知与系统教育部重点实验室',
    '先进能源材料及器件省级重点实验室',
    '工业物联网应用技术工程研究中心',
  ],
  en: [
    'MOE Key Laboratory of Intelligent Perception & Systems',
    'Provincial Key Laboratory of Advanced Energy Materials & Devices',
    'Engineering Research Center for Industrial IoT Applications',
  ],
};
