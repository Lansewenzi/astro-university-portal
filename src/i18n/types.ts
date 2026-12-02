import type { NewsFilter } from '../lib/news';

export interface SelectOption {
  value: string;
  label: string;
}

export interface FacultyCategoryOption {
  key: 'all' | 'academician' | 'distinguished' | 'overseas';
  label: string;
}

export interface NewsCategoryOption {
  key: NewsFilter;
  label: string;
}

export interface SidebarNavLink {
  hrefType: 'hash' | 'page';
  target: string;
  label: string;
  active?: boolean;
}

export interface UiMessages {
  brand: {
    mark: string;
    name: string;
    alternateName: string;
    enName: string;
    motto: string;
    phone: string;
    email: string;
    address: string;
    shortAddress: string;
    addressLocality: string;
    addressCountry: string;
    copyright: string;
    rssTitle: string;
  };
  nav: {
    facultyPortal: string;
    studentPortal: string;
    switchLanguageLabel: string;
    switchLanguageAria: string;
    searchLabel: string;
    searchAria: string;
    searchTitle: string;
    searchPlaceholder: string;
    searchCloseAria: string;
    searchHint: string;
    themeToggleToDark: string;
    themeToggleToLight: string;
    menuToggleAria: string;
    mainNavAria: string;
    breadcrumbAria: string;
    skipToMain: string;
    home: string;
    about: string;
    research: string;
    faculty: string;
    admissions: string;
    news: string;
    apply: string;
  };
  footer: {
    aboutTitle: string;
    aboutIntro: string;
    disciplines: string;
    facultyOverview: string;
    campus: string;
    talentTitle: string;
    undergrad: string;
    employment: string;
    researchLink: string;
    applyLink: string;
    quickTitle: string;
    facultyDirectory: string;
    newsCenter: string;
    labsLink: string;
    contactLink: string;
    contactPolicy: string;
    overviewLink: string;
    wechatAria: string;
    weiboAria: string;
    linkedinAria: string;
    rssAria: string;
  };
  home: {
    title: string;
    description: string;
    heroTitle: string;
    heroSubtitle: string;
    explorePrograms: string;
    bookVisit: string;
    deanTitle: string;
    deanLead: string;
    deanP1: string;
    deanP2: string;
    deanSignature: string;
    deanRole: string;
    deanImgAlt: string;
    statsHeading: string;
    stats: ReadonlyArray<{ value: string; label: string }>;
    newsHeading: string;
    viewMore: string;
    readMore: string;
    featuredBadge: string;
  };
  about: {
    title: string;
    description: string;
    bannerTitle: string;
    breadcrumbCurrent: string;
    historyHeading: string;
    lead: string;
    historyP2: string;
    disciplinesHeading: string;
    disciplinesBody: string;
    facultyHeading: string;
    facultyBody: string;
    campusAlt: string;
    campusCaption: string;
    visionHeading: string;
    visionBody: string;
    sidebarTitle: string;
    sidebarLinks: ReadonlyArray<{ id: string; label: string }>;
    contactTitle: string;
    addressLabel: string;
    phoneLabel: string;
  };
  research: {
    title: string;
    description: string;
    bannerTitle: string;
    breadcrumbCurrent: string;
    overviewHeading: string;
    overviewBody: string;
    areasHeading: string;
    labsHeading: string;
    sidebarTitle: string;
    sidebarLinks: ReadonlyArray<SidebarNavLink>;
  };
  faculty: {
    title: string;
    description: string;
    bannerTitle: string;
    breadcrumbCurrent: string;
    heading: string;
    lead: string;
    viewBio: string;
    backToList: string;
    otherFacultyTitle: string;
    researchTagsLabel: string;
    departmentLabel: string;
    officeLabel: string;
    emailLabel: string;
    joinTeamTitle: string;
    joinTeamDesc: string;
    applyCta: string;
    emptyText: string;
    searchTitle: string;
    searchPlaceholder: string;
    searchAria: string;
    searchBtnAria: string;
    categoryTitle: string;
    categories: ReadonlyArray<FacultyCategoryOption>;
  };
  admissions: {
    title: string;
    description: string;
    bannerTitle: string;
    breadcrumbCurrent: string;
    planHeading: string;
    planIntro: string;
    tableHeaders: ReadonlyArray<string>;
    employmentHeading: string;
    employmentIntro: string;
    sidebarTitle: string;
    sidebarLinks: ReadonlyArray<SidebarNavLink>;
    consultTitle: string;
    hotlineLabel: string;
    hotlineNumber: string;
    emailLabel: string;
    emailAddress: string;
    applyCta: string;
  };
  news: {
    title: string;
    description: string;
    bannerTitle: string;
    breadcrumbCurrent: string;
    categoryPrefix: string;
    readFull: string;
    backToList: string;
    prevArticle: string;
    nextArticle: string;
    articleNavAria: string;
    latestNewsTitle: string;
    authorPrefix: string;
    emptyText: string;
    paginationAria: string;
    prevPage: string;
    nextPage: string;
    pageLabelPrefix: string;
    pageLabelSuffix: string;
    pageOfSeparator: string;
    categorySubtitlePrefix: string;
    sidebarTitle: string;
    rssSubscribe: string;
    categories: ReadonlyArray<NewsCategoryOption>;
  };
  apply: {
    title: string;
    description: string;
    bannerTitle: string;
    bannerSubtitle: string;
    breadcrumbParent: string;
    breadcrumbCurrent: string;
    noticePrefix: string;
    noticeText: string;
    personalSection: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    birthDateLabel: string;
    genderLabel: string;
    genderPlaceholder: string;
    genderOptions: ReadonlyArray<SelectOption>;
    idNumberLabel: string;
    idNumberPlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneTitle: string;
    programSection: string;
    degreeLabel: string;
    degreeOptions: ReadonlyArray<SelectOption>;
    collegeLabel: string;
    collegeOptions: ReadonlyArray<SelectOption>;
    statementLabel: string;
    statementPlaceholder: string;
    privacyConsentLabel: string;
    submitBtn: string;
    successTitle: string;
    successIdPrefix: string;
    successEmailBefore: string;
    successEmailAfter: string;
    returnHome: string;
  };
  notFound: {
    title: string;
    description: string;
    heading: string;
    desc: string;
    secondaryDesc: string;
    primaryLabel: string;
    secondaryLabel: string;
  };
}
