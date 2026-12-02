import type { Locale } from './config';

export interface ClientStrings {
  submitting: string;
  facultyMatchCount: string;
  facultyNoMatch: string;
  requiredTrimError: string;
  phoneInvalidError: string;
  themeToggleToDark: string;
  themeToggleToLight: string;
  searchLoading: string;
  searchCount: string;
  searchCountLimited: string;
  searchEmpty: string;
  searchUnavailable: string;
  searchError: string;
}

export const clientStrings: Record<Locale, ClientStrings> = {
  zh: {
    submitting: '正在处理...',
    facultyMatchCount: '已筛选出 {count} 位教师',
    facultyNoMatch: '未找到符合条件的教师',
    requiredTrimError: '请填写有效内容，不能仅输入空格',
    phoneInvalidError: '请输入包含 7 至 15 位数字的有效联系电话',
    themeToggleToDark: '切换到深色模式',
    themeToggleToLight: '切换到浅色模式',
    searchLoading: '正在检索...',
    searchCount: '找到 {count} 条相关结果',
    searchCountLimited: '找到 {count} 条相关结果（仅显示前 {shown} 条）',
    searchEmpty: '未找到与“{query}”相关的内容',
    searchUnavailable: '搜索索引尚未生成，请运行 npm run build 后通过 preview 预览使用。',
    searchError: '检索服务暂时不可用，请稍后重试。',
  },
  en: {
    submitting: 'Submitting...',
    facultyMatchCount: '{count} faculty member(s) shown',
    facultyNoMatch: 'No matching faculty members found',
    requiredTrimError: 'Please enter valid content (cannot be blank spaces only).',
    phoneInvalidError: 'Please enter a valid phone number containing 7 to 15 digits.',
    themeToggleToDark: 'Switch to dark mode',
    themeToggleToLight: 'Switch to light mode',
    searchLoading: 'Searching...',
    searchCount: '{count} matching result(s)',
    searchCountLimited: '{count} matching results (showing top {shown})',
    searchEmpty: 'No results found for "{query}"',
    searchUnavailable: 'Search index unavailable in dev mode. Run npm run build and use preview.',
    searchError: 'Search failed temporarily. Please try again.',
  },
};

export function getClientLocale(): Locale {
  return document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'zh';
}
