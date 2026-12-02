import type { Locale } from '../i18n/config';

export interface AdmissionProgram {
  zh: { name: string; track: string; duration: string };
  en: { name: string; track: string; duration: string };
  quota: number;
}

export const admissionPrograms: AdmissionProgram[] = [
  {
    zh: { name: '计算机科学与技术', track: '理工', duration: '4年' },
    en: { name: 'Computer Science & Technology', track: 'Science & Eng.', duration: '4 Years' },
    quota: 120,
  },
  {
    zh: { name: '软件工程', track: '理工', duration: '4年' },
    en: { name: 'Software Engineering', track: 'Science & Eng.', duration: '4 Years' },
    quota: 150,
  },
  {
    zh: { name: '人工智能', track: '理工', duration: '4年' },
    en: { name: 'Artificial Intelligence', track: 'Science & Eng.', duration: '4 Years' },
    quota: 80,
  },
  {
    zh: { name: '电子信息工程', track: '理工', duration: '4年' },
    en: {
      name: 'Electronic Information Engineering',
      track: 'Science & Eng.',
      duration: '4 Years',
    },
    quota: 100,
  },
];

export const employmentHighlights: Record<Locale, Array<{ label: string; text: string }>> = {
  zh: [
    { label: '主要去向：', text: '世界500强企业、科研院所、政府机关。' },
    { label: '深造情况：', text: '约 45% 的毕业生选择继续攻读硕士研究生，其中 20% 进入海外名校。' },
  ],
  en: [
    {
      label: 'Primary Destinations: ',
      text: 'Fortune 500 technology companies, national research institutes, and public sector organizations.',
    },
    {
      label: 'Further Study: ',
      text: 'Approximately 45% of graduates pursue graduate degrees, including 20% admitted to leading overseas universities.',
    },
  ],
};
