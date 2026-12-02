import type { LangCode, Track } from './types.ts';

export const TRACK_LABELS: Record<LangCode, Record<Track, string>> = {
  en: {
    coding: 'Coding & Web Development',
    design: 'Graphic & UI Design',
    data: 'Data Analytics',
    marketing: 'Digital Marketing',
  },
  hi: {
    coding: 'कोडिंग और वेब डेवलपमेंट',
    design: 'ग्राफिक और यूआई डिज़ाइन',
    data: 'डेटा एनालिटिक्स',
    marketing: 'डिजिटल मार्केटिंग',
  },
};

export const LEVEL_LABELS: Record<LangCode, Record<string, string>> = {
  en: {
    beginner: 'Starting Fresh',
    intermediate: 'Building Momentum',
    'job-ready': 'Job-Ready Practice',
  },
  hi: {
    beginner: 'नई शुरुआत',
    intermediate: 'अगला कदम',
    'job-ready': 'करियर के लिए तैयार',
  },
};

export const COPY = {
  en: {
    navHow: 'How it works',
    navCourses: 'Free Courses',
    navAdmin: 'Admin',
    navStart: 'Start',
    langSwitchLabel: 'हिंदी में देखें',
    heroKicker: 'Free career guide for students across India',
    heroTitle: 'Find a clear learning path from school to modern skills.',
    heroSubtitle:
      'Answer 5 simple questions about your comfort, weekly time, and phone or computer access. We build a 4-to-8-week study map using 100% free courses.',
    heroStartBtn: 'Start my path',
    heroBrowseLink: 'Browse all free courses',
    noSignupNote: 'No signup, no phone number, and no fees.',
    stepsHeading: 'Three quiet steps from confused to ready',
    step1Num: '01',
    step1Title: 'Tell us about you',
    step1Desc: 'Share your class, comfort with English and math, and how many hours you have.',
    step2Num: '02',
    step2Title: 'Get your path',
    step2Desc: 'Receive a week-by-week plan tuned to your phone or laptop and data speed.',
    step3Num: '03',
    step3Title: 'Start learning',
    step3Desc: 'Open verified free courses from NPTEL, Khan Academy, freeCodeCamp, and Google.',
    sampleCardKicker: 'Example stop from a 6-week plan',
    sampleCardTitle: 'Week 01 · Your first web page',
    sampleCardGoal: 'By Sunday, you will build a clean 1-page bio that opens on any phone.',
    sampleCardMeta: 'freeCodeCamp · 4 hrs/week · Mobile-friendly · Free certificate',

    // Pre-survey
    preKicker: 'Before we begin · 30 seconds',
    preTitle: 'How familiar are these career paths right now?',
    preSub:
      'There are no wrong answers. This helps our community team see if Raah actually makes careers clearer.',
    firstNameLabel: 'First name (optional)',
    firstNamePlaceholder: 'e.g. Priya or Aarav',
    q1Label: '1. How aware are you of careers in Coding & Tech?',
    q2Label: '2. How aware are you of careers in Graphic Design & Digital Marketing?',
    q3Label: '3. How aware are you of Data Analytics & where to find free certificates?',
    scale1to5: ['Not aware at all', 'Heard the name', 'Know a little', 'Mostly clear', 'Very clear'],
    preContinueBtn: 'Continue to 5 questions',
    privacyNote:
      'Privacy note: We never ask for your full name, email, or phone number. Your answers are saved only with a random code to improve free learning tools.',

    // Wizard
    wizardStepOf: 'Question {n} of 5',
    backBtn: 'Back',
    nextBtn: 'Next',
    generateBtn: 'Build my roadmap',
    step1Q: 'What are you studying right now?',
    step1Hint: 'This helps us pick explanations at the right pace.',
    educationOptions: [
      { value: 'Class 8-10', label: 'Class 8 to 10' },
      { value: 'Class 11-12', label: 'Class 11 or 12' },
      { value: 'Diploma', label: 'Diploma / ITI / Polytechnic' },
      { value: 'Undergraduate', label: 'College (BA / BSc / BCom / BTech)' },
      { value: 'Other', label: 'Other / Self-learning' },
    ],
    step2Q: 'Which skill path sounds most interesting to you?',
    step2Hint: 'Not sure yet is completely fine — we will match one from your strengths.',
    interestOptions: [
      { value: 'coding', label: 'Coding', desc: 'Making websites, apps, and simple programs' },
      { value: 'design', label: 'Graphic Design', desc: 'Posters, logos, and clean app screens' },
      { value: 'data', label: 'Data Analytics', desc: 'Spreadsheets, charts, and spotting patterns' },
      { value: 'marketing', label: 'Digital Marketing', desc: 'Helping shops & brands grow online' },
      { value: 'not_sure', label: 'Not sure yet', desc: 'Help me pick a starting track' },
    ],
    step3Q: 'How comfortable do you feel with these basics today?',
    step3Hint: 'Be honest — starting at level 1 just means we pick friendlier, Hindi-ready lessons.',
    computerLabel: 'Using a computer or typing',
    englishLabel: 'Reading & understanding English',
    mathLabel: 'Basic school math (percentages, ratios)',
    basicsScale: [
      { score: 1, label: 'Just starting' },
      { score: 2, label: 'Know a little' },
      { score: 3, label: 'Comfortable' },
      { score: 4, label: 'Very confident' },
    ],
    step4Q: 'How much time can you give each week?',
    step4Hint: 'Even 2 honest hours a week is enough. We adjust your plan length to match.',
    hoursOptions: [
      { value: 2, label: '2 hours / week', note: 'Gentle 8-week pace' },
      { value: 4, label: '4 hours / week', note: 'Balanced 6-week plan' },
      { value: 6, label: '6 hours / week', note: 'Steady 5-week plan' },
      { value: 8, label: '8+ hours / week', note: 'Focused 4-week sprint' },
    ],
    step5Q: 'What device and internet do you mostly use?',
    step5Hint: 'So we do not recommend heavy software you cannot open.',
    deviceLabel: 'Your main device',
    deviceOptions: [
      { value: 'phone_only', label: 'Phone only' },
      { value: 'shared_computer', label: 'Shared school / center computer' },
      { value: 'own_laptop', label: 'Own laptop or desktop' },
    ],
    internetLabel: 'Your internet connection',
    internetOptions: [
      { value: 'low_data', label: 'Limited / low mobile data' },
      { value: 'steady_data', label: 'Steady Wi-Fi or daily data' },
    ],
    loadingTitle: 'Putting your learning path together...',
    loadingDesc:
      'Checking our curated free courses and matching them to your weekly hours and device. This usually takes a few seconds.',

    // Results
    resultsKicker: 'Your personal learning trail',
    skillGapsHeading: 'Your skill gaps & starting plan',
    savePdfBtn: 'Save as PDF',
    shareWhatsappBtn: 'Share on WhatsApp',
    startOverBtn: 'Start over',
    weekLabel: 'Week',
    hoursPerWeek: 'hrs this week',
    outcomeLabel: "What you'll be able to do",
    openCourse: 'Open free course',
    freeCertYes: 'Free certificate',
    freeCertNo: 'Free course (no cert)',
    mobileYes: 'Mobile-friendly',
    mobileNo: 'Best on computer',
    fallbackNote:
      'Built using our offline-safe mentor guide from curated free courses.',

    // Post survey
    postKicker: 'One last check · Helps other students',
    postTitle: 'After seeing this path, how clear do these careers feel now?',
    helpfulLabel: 'How helpful was this roadmap for you?',
    helpfulScale: ['Not helpful', 'A little', 'Okay', 'Helpful', 'Very helpful'],
    commentLabel: 'Any note or question for us? (Optional)',
    commentPlaceholder: 'Tell us what felt clear or what is still confusing...',
    submitFeedbackBtn: 'Save feedback',
    feedbackSavedTitle: 'Thank you for sharing.',
    feedbackSavedDesc:
      'Your anonymous response helps community centers understand what students really need.',

    // Catalog
    catalogTitle: 'Curated Free Courses',
    catalogNote:
      'Every course listed here is free to learn. Links are checked periodically by community mentors.',
    allTracks: 'All tracks',
    closeBtn: 'Close',
  },
  hi: {
    navHow: 'यह कैसे काम करता है',
    navCourses: 'मुफ़्त कोर्स',
    navAdmin: 'एडमिन',
    navStart: 'शुरू करें',
    langSwitchLabel: 'Read in English',
    heroKicker: 'भारत के छात्रों के लिए मुफ़्त करियर मार्गदर्शक',
    heroTitle: 'स्कूल के बाद आधुनिक कौशल सीखने की साफ राह चुनें।',
    heroSubtitle:
      'अपनी समझ, समय और मोबाइल या कंप्यूटर की सुविधा के बारे में 5 आसान सवालों के जवाब दें। हम 100% मुफ़्त कोर्स से आपका 4 से 8 हफ़्ते का प्लान बनाएंगे।',
    heroStartBtn: 'मेरी राह शुरू करें',
    heroBrowseLink: 'सभी मुफ़्त कोर्स देखें',
    noSignupNote: 'कोई साइन-अप नहीं, कोई फ़ोन नंबर नहीं, कोई फ़ीस नहीं।',
    stepsHeading: 'उलझन से शुरुआत तक तीन आसान कदम',
    step1Num: '01',
    step1Title: 'अपने बारे में बताएं',
    step1Desc: 'अपनी कक्षा, अंग्रेजी व गणित की समझ और हफ़्ते के समय के बारे में बताएं।',
    step2Num: '02',
    step2Title: 'अपना रास्ता पाएं',
    step2Desc: 'आपके फ़ोन या लैपटॉप और डेटा के हिसाब से हफ़्ते-दर-हफ़्ते का प्लान पाएं।',
    step3Num: '03',
    step3Title: 'सीखना शुरू करें',
    step3Desc: 'NPTEL, Khan Academy, freeCodeCamp और Google के भरोसेमंद कोर्स खोलें।',
    sampleCardKicker: '6-हफ़्ते के प्लान का एक उदाहरण',
    sampleCardTitle: 'हफ़्ता 01 · आपका पहला वेब पेज',
    sampleCardGoal: 'रविवार तक आप अपने परिचय का एक साफ वेब पेज बना लेंगे जो किसी भी फ़ोन पर खुलेगा।',
    sampleCardMeta: 'freeCodeCamp · 4 घंटे/हफ़्ता · मोबाइल-अनुकूल · मुफ़्त सर्टिफिकेट',

    // Pre-survey
    preKicker: 'शुरुआत से पहले · 30 सेकंड',
    preTitle: 'अभी आप इन करियर रास्तों के बारे में कितना जानते हैं?',
    preSub:
      'यहाँ कोई सही या गलत जवाब नहीं है। इससे हमारी टीम को समझने में मदद मिलती है कि यह टूल कितना काम आया।',
    firstNameLabel: 'पहला नाम (वैकल्पिक)',
    firstNamePlaceholder: 'जैसे: प्रिया या आरव',
    q1Label: '1. कोडिंग और टेक करियर के बारे में आप कितना जानते हैं?',
    q2Label: '2. ग्राफिक डिज़ाइन और डिजिटल मार्केटिंग करियर के बारे में आप कितना जानते हैं?',
    q3Label: '3. डेटा एनालिटिक्स और मुफ़्त सर्टिफिकेट कोर्स के बारे में आप कितना जानते हैं?',
    scale1to5: ['बिल्कुल नहीं', 'नाम सुना है', 'थोड़ा पता है', 'काफ़ी पता है', 'पूरी जानकारी है'],
    preContinueBtn: '5 सवालों पर आगे बढ़ें',
    privacyNote:
      'गोपनीयता नोट: हम कभी भी आपका पूरा नाम, ईमेल या फ़ोन नंबर नहीं माँगते। आपके जवाब केवल एक रैंडम कोड के साथ सुरक्षित किए जाते हैं।',

    // Wizard
    wizardStepOf: 'सवाल {n} / 5',
    backBtn: 'पीछे',
    nextBtn: 'आगे',
    generateBtn: 'मेरा रोडमैप बनाएं',
    step1Q: 'आप अभी कौन सी पढ़ाई कर रहे हैं?',
    step1Hint: 'इससे हमें आपके स्तर के हिसाब से आसान कोर्स चुनने में मदद मिलती है।',
    educationOptions: [
      { value: 'Class 8-10', label: 'कक्षा 8 से 10' },
      { value: 'Class 11-12', label: 'कक्षा 11 या 12' },
      { value: 'Diploma', label: 'डिप्लोमा / ITI / पॉलिटेक्निक' },
      { value: 'Undergraduate', label: 'कॉलेज (BA / BSc / BCom / BTech)' },
      { value: 'Other', label: 'अन्य / स्वयं सीख रहे हैं' },
    ],
    step2Q: 'इनमें से कौन सा काम आपको सबसे ज़्यादा दिलचस्प लगता है?',
    step2Hint: 'अगर पक्का नहीं पता, तो "अभी तय नहीं" चुनें — हम आपकी ताकत के हिसाब से बताएंगे।',
    interestOptions: [
      { value: 'coding', label: 'कोडिंग', desc: 'वेबसाइट, ऐप और छोटे प्रोग्राम बनाना' },
      { value: 'design', label: 'ग्राफिक डिज़ाइन', desc: 'पोस्टर, लोगो और सुंदर स्क्रीन बनाना' },
      { value: 'data', label: 'डेटा एनालिटिक्स', desc: 'स्प्रेडशीट, चार्ट और डेटा समझना' },
      { value: 'marketing', label: 'डिजिटल मार्केटिंग', desc: 'दुकानों और काम को ऑनलाइन बढ़ाना' },
      { value: 'not_sure', label: 'अभी तय नहीं', desc: 'मेरे लिए सही रास्ता चुनने में मदद करें' },
    ],
    step3Q: 'इन बुनियादी बातों में आप आज कितने सहज हैं?',
    step3Hint: 'सच बताएं — स्तर 1 चुनने पर हम हिंदी और बिल्कुल आसान भाषा वाले कोर्स चुनेंगे।',
    computerLabel: 'कंप्यूटर चलाना और टाइपिंग',
    englishLabel: 'अंग्रेजी पढ़ना और समझना',
    mathLabel: 'साधारण गणित (प्रतिशत, अनुपात)',
    basicsScale: [
      { score: 1, label: 'बिल्कुल नए हैं' },
      { score: 2, label: 'थोड़ा आता है' },
      { score: 3, label: 'सहज हैं' },
      { score: 4, label: 'पूरा भरोसा है' },
    ],
    step4Q: 'आप हर हफ़्ते सीखने के लिए कितना समय दे सकते हैं?',
    step4Hint: 'हफ़्ते के 2 घंटे भी काफ़ी हैं। आपके समय के हिसाब से हफ़्तों की संख्या तय होगी।',
    hoursOptions: [
      { value: 2, label: '2 घंटे / हफ़्ता', note: 'आराम से 8 हफ़्ते का प्लान' },
      { value: 4, label: '4 घंटे / हफ़्ता', note: 'संतुलित 6 हफ़्ते का प्लान' },
      { value: 6, label: '6 घंटे / हफ़्ता', note: 'नियमित 5 हफ़्ते का प्लान' },
      { value: 8, label: '8+ घंटे / हफ़्ता', note: 'तेज़ 4 हफ़्ते का प्लान' },
    ],
    step5Q: 'आपके पास कौन सा डिवाइस और इंटरनेट है?',
    step5Hint: 'ताकि हम केवल वही कोर्स बताएं जो आपके डिवाइस पर आसानी से चलें।',
    deviceLabel: 'आपका मुख्य डिवाइस',
    deviceOptions: [
      { value: 'phone_only', label: 'केवल मोबाइल फ़ोन' },
      { value: 'shared_computer', label: 'स्कूल या सेंटर का साझा कंप्यूटर' },
      { value: 'own_laptop', label: 'खुद का लैपटॉप या कंप्यूटर' },
    ],
    internetLabel: 'इंटरनेट की सुविधा',
    internetOptions: [
      { value: 'low_data', label: 'सीमित / कम मोबाइल डेटा' },
      { value: 'steady_data', label: 'अच्छा डेटा या वाई-फ़ाई' },
    ],
    loadingTitle: 'आपका सीखने का रास्ता तैयार हो रहा है...',
    loadingDesc:
      'हम आपके समय और फ़ोन के हिसाब से सबसे अच्छे मुफ़्त कोर्स चुन रहे हैं। बस कुछ सेकंड लगेंगे।',

    // Results
    resultsKicker: 'आपका व्यक्तिगत सीखने का सफ़र',
    skillGapsHeading: 'आपकी कमियाँ और शुरुआत की रणनीति',
    savePdfBtn: 'PDF में सेव करें',
    shareWhatsappBtn: 'WhatsApp पर शेयर करें',
    startOverBtn: 'फिर से शुरू करें',
    weekLabel: 'हफ़्ता',
    hoursPerWeek: 'घंटे इस हफ़्ते',
    outcomeLabel: 'इस हफ़्ते के बाद आप क्या कर पाएंगे',
    openCourse: 'मुफ़्त कोर्स खोलें',
    freeCertYes: 'मुफ़्त सर्टिफिकेट',
    freeCertNo: 'मुफ़्त कोर्स (बिना सर्टिफिकेट)',
    mobileYes: 'मोबाइल-अनुकूल',
    mobileNo: 'कंप्यूटर पर बेहतर',
    fallbackNote:
      'सत्यापित मुफ़्त कोर्स की सूची से तैयार किया गया प्लान।',

    // Post survey
    postKicker: 'आखिरी सवाल · अन्य छात्रों की मदद के लिए',
    postTitle: 'यह रास्ता देखने के बाद, अब इन करियर के बारे में कितनी स्पष्टता है?',
    helpfulLabel: 'यह रोडमैप आपके लिए कितना मददगार रहा?',
    helpfulScale: ['मददगार नहीं', 'थोड़ा', 'ठीक-ठाक', 'मददगार', 'बहुत मददगार'],
    commentLabel: 'कोई सुझाव या सवाल? (वैकल्पिक)',
    commentPlaceholder: 'बताएं कि क्या अच्छा लगा या कहाँ उलझन रही...',
    submitFeedbackBtn: 'फ़ीडबैक सेव करें',
    feedbackSavedTitle: 'अपना अनुभव साझा करने के लिए धन्यवाद।',
    feedbackSavedDesc:
      'आपका जवाब सामुदायिक केंद्रों को बेहतर मुफ़्त मार्गदर्शन देने में मदद करेगा।',

    // Catalog
    catalogTitle: 'सत्यापित मुफ़्त कोर्स की सूची',
    catalogNote:
      'यहाँ दिए गए सभी कोर्स सीखने के लिए मुफ़्त हैं। मेंटर्स द्वारा लिंक समय-समय पर जाँचे जाते हैं।',
    allTracks: 'सभी विषय',
    closeBtn: 'बंद करें',
  },
} as const;
