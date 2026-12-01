import type { Locale } from './config';

export interface ClientStrings {
  submitting: string;
  facultyMatchCount: string;
  facultyNoMatch: string;
  requiredTrimError: string;
  phoneInvalidError: string;
}

export const clientStrings: Record<Locale, ClientStrings> = {
  zh: {
    submitting: '正在处理...',
    facultyMatchCount: '已筛选出 {count} 位教师',
    facultyNoMatch: '未找到符合条件的教师',
    requiredTrimError: '请填写有效内容，不能仅输入空格',
    phoneInvalidError: '请输入包含 7 至 15 位数字的有效联系电话',
  },
  en: {
    submitting: 'Submitting...',
    facultyMatchCount: '{count} faculty member(s) shown',
    facultyNoMatch: 'No matching faculty members found',
    requiredTrimError: 'Please enter valid content (cannot be blank spaces only).',
    phoneInvalidError: 'Please enter a valid phone number containing 7 to 15 digits.',
  },
};

export function getClientLocale(): Locale {
  return document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'zh';
}
