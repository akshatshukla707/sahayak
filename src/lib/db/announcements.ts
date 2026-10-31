// Announcements data — separate from route.ts to avoid Next.js route-export constraints
export interface SystemAnnouncement {
  id: string;
  titleEn: string;
  titleHi: string;
  messageEn: string;
  messageHi: string;
  priority: 'CRITICAL' | 'IMPORTANT' | 'INFO';
  category: 'DEADLINE' | 'RULE_CHANGE' | 'NEW_SCHEME' | 'VERIFICATION';
  schemeId?: string;
  schemeName?: string;
  effectiveDate: string;
  actionUrl?: string;
  publishedAt: string;
}

export const SYSTEM_ANNOUNCEMENTS: SystemAnnouncement[] = [
  {
    id: 'ann-pmk-19',
    titleEn: 'PM-KISAN: 19th Installment e-KYC Verification Deadline',
    titleHi: 'पीएम-किसान: 19वीं किस्त ई-केवाईसी सत्यापन अंतिम तिथि',
    messageEn: 'Mandatory Aadhaar-bank account linkage and biometric e-KYC must be completed to receive the ₹2,000 installment.',
    messageHi: '₹2,000 की किस्त प्राप्त करने के लिए अनिवार्य आधार-बैंक खाता लिंकेज और बायोमेट्रिक ई-केवाईसी पूरा करें।',
    priority: 'CRITICAL',
    category: 'DEADLINE',
    schemeId: 'pm-kisan',
    schemeName: 'PM-KISAN Samman Nidhi',
    effectiveDate: '2026-11-15',
    actionUrl: '/schemes/pm-kisan/assistant',
    publishedAt: '2026-10-30T10:00:00Z',
  },
  {
    id: 'ann-abpmjay-70',
    titleEn: 'Ayushman Bharat: Universal Health Coverage for Seniors 70+ Now Active',
    titleHi: 'आयुष्मान भारत: 70 वर्ष से अधिक वरिष्ठ नागरिकों हेतु सार्वभौमिक स्वास्थ्य सुरक्षा सक्रिय',
    messageEn: 'All citizens aged 70 and above receive dedicated ₹5 Lakh yearly free treatment irrespective of income.',
    messageHi: '70 वर्ष या उससे अधिक आयु के सभी नागरिकों को आय सीमा के बिना प्रति वर्ष ₹5 लाख का मुफ्त उपचार मिलेगा।',
    priority: 'IMPORTANT',
    category: 'RULE_CHANGE',
    schemeId: 'ab-pmjay',
    schemeName: 'Ayushman Bharat PM-JAY',
    effectiveDate: '2026-10-25',
    actionUrl: '/schemes/ab-pmjay',
    publishedAt: '2026-10-28T08:30:00Z',
  },
  {
    id: 'ann-mp-lb-dbt',
    titleEn: 'MP Ladli Behna Yojana: NPCI Active Bank Seeding Update',
    titleHi: 'म.प्र. लाड़ली बहना योजना: एनपीसीआई बैंक खाता सक्रियता सूचना',
    messageEn: 'Ensure your DBT-enabled bank account is linked with Aadhaar to avoid monthly allowance interruptions.',
    messageHi: 'मासिक किस्त में रुकावट से बचने के लिए सुनिश्चित करें कि आपका डीबीटी बैंक खाता आधार से लिंक है।',
    priority: 'IMPORTANT',
    category: 'VERIFICATION',
    schemeId: 'mp-ladli-behna',
    schemeName: 'Mukhyamantri Ladli Behna Yojana',
    effectiveDate: '2026-11-10',
    actionUrl: '/applications/readiness/mp-ladli-behna',
    publishedAt: '2026-10-29T14:15:00Z',
  },
  {
    id: 'ann-pmfby-rabi',
    titleEn: 'PM Fasal Bima Yojana: Rabi Season 2026-27 Enrollment Open',
    titleHi: 'पीएम फसल बीमा योजना: रबी सीजन 2026-27 फसल बीमा नामांकन शुरू',
    messageEn: 'Enroll before the state cut-off date to protect wheat, gram, and mustard crops against natural risks.',
    messageHi: 'प्राकृतिक आपदाओं से गेहूं, चना और सरसों की सुरक्षा के लिए अंतिम तिथि से पहले नामांकन करें।',
    priority: 'INFO',
    category: 'NEW_SCHEME',
    schemeId: 'pmfby',
    schemeName: 'Pradhan Mantri Fasal Bima Yojana',
    effectiveDate: '2026-12-31',
    actionUrl: '/schemes/pmfby',
    publishedAt: '2026-10-31T06:00:00Z',
  },
];
