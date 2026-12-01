import type { Locale } from './config';

export interface ClientStrings {
  expandFull: string;
  collapseFull: string;
  submitting: string;
  departmentLabel: string;
  emailLabel: string;
  facultyImgAlt: string;
}

export const clientStrings: Record<Locale, ClientStrings> = {
  zh: {
    expandFull: '展开全文',
    collapseFull: '收起全文',
    submitting: '正在处理...',
    departmentLabel: '所属院系：',
    emailLabel: '联系邮箱：',
    facultyImgAlt: '教师头像',
  },
  en: {
    expandFull: 'Read Full Story',
    collapseFull: 'Collapse',
    submitting: 'Submitting...',
    departmentLabel: 'Department: ',
    emailLabel: 'Email: ',
    facultyImgAlt: 'Faculty portrait',
  },
};

export function getClientLocale(): Locale {
  return document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'zh';
}
