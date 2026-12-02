import { GoogleGenAI, Type } from '@google/genai';
import { db } from './db.ts';
import type {
  Course,
  CourseLevel,
  LangCode,
  RoadmapResult,
  RoadmapWeek,
  StudentProfile,
  Track,
} from './types.ts';

interface RuleAssignment {
  track: Track;
  level: CourseLevel;
  weekCount: number;
}

export function computeRuleAssignment(profile: StudentProfile): RuleAssignment {
  let track: Track;
  if (profile.interest !== 'not_sure') {
    track = profile.interest;
  } else if (profile.basicsMath >= 3 && profile.basicsComputer >= 3) {
    track = 'coding';
  } else if (profile.basicsMath >= 3 && profile.basicsComputer >= 2) {
    track = 'data';
  } else if (profile.basicsEnglish >= 2 && profile.basicsComputer >= 2) {
    track = 'marketing';
  } else {
    track = 'design';
  }

  const avgScore =
    (profile.basicsComputer + profile.basicsEnglish + profile.basicsMath) / 3;

  let level: CourseLevel = 'beginner';
  if (
    profile.basicsComputer <= 2 ||
    profile.educationLevel === 'Class 8-10' ||
    avgScore < 2.25
  ) {
    level = 'beginner';
  } else if (
    avgScore >= 3.2 &&
    (profile.educationLevel === 'Undergraduate' || profile.educationLevel === 'Diploma')
  ) {
    level = 'job-ready';
  } else {
    level = 'intermediate';
  }

  let weekCount = 6;
  if (profile.weeklyHours >= 8) {
    weekCount = 4;
  } else if (profile.weeklyHours >= 6) {
    weekCount = 5;
  } else if (profile.weeklyHours >= 4) {
    weekCount = 6;
  } else {
    weekCount = 8;
  }

  return { track, level, weekCount };
}

export function getCuratedCoursesForProfile(
  track: Track,
  level: CourseLevel,
  deviceAccess: StudentProfile['deviceAccess'],
  lang: LangCode,
  basicsEnglish: number,
): Course[] {
  const allTrackCourses = db
    .prepare('SELECT * FROM courses WHERE is_active = 1 AND track = ?')
    .all(track) as Course[];

  const preferHindi = lang === 'hi' || basicsEnglish <= 2;
  const preferMobile = deviceAccess === 'phone_only';

  const levelRank: Record<CourseLevel, number> =
    level === 'beginner'
      ? { beginner: 0, intermediate: 1, 'job-ready': 2 }
      : level === 'intermediate'
        ? { intermediate: 0, beginner: 1, 'job-ready': 2 }
        : { 'job-ready': 0, intermediate: 1, beginner: 2 };

  return [...allTrackCourses].sort((a, b) => {
    let scoreA = levelRank[a.level] * 10;
    let scoreB = levelRank[b.level] * 10;

    if (preferMobile) {
      scoreA += a.mobile_friendly ? 0 : 8;
      scoreB += b.mobile_friendly ? 0 : 8;
    }
    if (preferHindi) {
      const aHindi = a.language.toLowerCase().includes('hindi') ? 0 : 4;
      const bHindi = b.language.toLowerCase().includes('hindi') ? 0 : 4;
      scoreA += aHindi;
      scoreB += bHindi;
    }
    if (a.has_certificate !== b.has_certificate) {
      scoreA += a.has_certificate ? 0 : 1;
      scoreB += b.has_certificate ? 0 : 1;
    }
    return scoreA - scoreB;
  });
}

function buildFallbackRoadmap(
  profile: StudentProfile,
  assignment: RuleAssignment,
  curatedCourses: Course[],
  lang: LangCode,
): RoadmapResult {
  const { track, level, weekCount } = assignment;

  const trackNamesEn: Record<Track, string> = {
    coding: 'Coding & Web Development',
    design: 'Graphic & UI Design',
    data: 'Data Analytics & Spreadsheets',
    marketing: 'Digital Marketing',
  };
  const trackNamesHi: Record<Track, string> = {
    coding: 'कोडिंग और वेब डेवलपमेंट',
    design: 'ग्राफिक और यूआई डिज़ाइन',
    data: 'डेटा एनालिटिक्स और स्प्रेडशीट',
    marketing: 'डिजिटल मार्केटिंग',
  };

  const gapNotesEn: string[] = [];
  const gapNotesHi: string[] = [];

  if (profile.basicsComputer <= 2) {
    gapNotesEn.push('starting slowly with everyday computer and browser steps');
    gapNotesHi.push('कंप्यूटर और ब्राउज़र की बुनियादी बातों से धीरे-धीरे शुरुआत करना');
  }
  if (profile.basicsEnglish <= 2) {
    gapNotesEn.push('using Hindi and bilingual tutorials so language never slows you down');
    gapNotesHi.push('हिंदी और आसान भाषा वाले कोर्स चुनना ताकि अंग्रेजी की वजह से रुकावट न हो');
  }
  if (profile.basicsMath <= 2 && (track === 'data' || track === 'coding')) {
    gapNotesEn.push('brushing up on simple percentages and logical steps along the way');
    gapNotesHi.push('प्रतिशत और आसान लॉजिक को साथ-साथ पक्का करना');
  }
  if (profile.deviceAccess === 'phone_only') {
    gapNotesEn.push('picking mobile-friendly lessons you can watch and practice on your phone');
    gapNotesHi.push('ऐसे कोर्स चुनना जो आपके मोबाइल फोन पर आसानी से चल सकें');
  }

  const skillGapsSummary =
    lang === 'hi'
      ? `आपके जवाबों के आधार पर, ${trackNamesHi[track]} आपके लिए एक बढ़िया रास्ता है। हम ${
          gapNotesHi.length > 0
            ? gapNotesHi.join(' और ')
            : 'चरण-दर-चरण अभ्यास और असली प्रोजेक्ट बनाने'
        } पर ध्यान देंगे। हर हफ़्ते लगभग ${profile.weeklyHours} घंटे देना काफ़ी होगा।`
      : `Based on your comfort levels, ${trackNamesEn[track]} is a strong fit for you. Your plan focuses on ${
          gapNotesEn.length > 0
            ? gapNotesEn.join(', and ')
            : 'building steady practical skills step by step'
        }. About ${profile.weeklyHours} hours each week is enough to make real progress.`;

  const trackIntro =
    lang === 'hi'
      ? `यह ${weekCount}-हफ़्ते की राह आपको बिना किसी फ़ीस के बुनियादी कौशल से एक छोटे पोर्टफोलियो प्रोजेक्ट तक ले जाएगी।`
      : `This ${weekCount}-week plan takes you from your current starting point to a real mini-project using 100% free courses.`;

  const weekBlueprintsEn: Record<Track, Array<{ title: string; goal: string }>> = {
    coding: [
      {
        title: 'How the web and simple code work',
        goal: 'Understand how websites load and write your first small web page with headings and links.',
      },
      {
        title: 'Styling pages cleanly for phones',
        goal: 'Use colors, spacing, and layouts so your page looks neat on both phones and laptops.',
      },
      {
        title: 'Building your first full page',
        goal: 'Create a simple personal bio page or local shop info page from scratch.',
      },
      {
        title: 'Thinking like a programmer',
        goal: 'Learn variables, conditions, and loops using small everyday examples.',
      },
      {
        title: 'Making pages interactive',
        goal: 'Add buttons and simple actions so users can click and get responses on your page.',
      },
      {
        title: 'Solving small logic puzzles',
        goal: 'Practice breaking a bigger problem into tiny steps and testing your code.',
      },
      {
        title: 'Sharing your work online',
        goal: 'Learn how developers save code versions and share projects for free.',
      },
      {
        title: 'Mini-project & certificate finish',
        goal: 'Complete one clean project to show teachers, mentors, or first internships.',
      },
    ],
    design: [
      {
        title: 'Seeing good design in everyday life',
        goal: 'Spot why some posters and apps are easy to read while others feel crowded.',
      },
      {
        title: 'Making clean posters on phone or PC',
        goal: 'Design an event flyer or school notice with clear spacing and readable fonts.',
      },
      {
        title: 'Choosing colors & fonts that match',
        goal: 'Pick 2–3 calm colors and readable text pairs without guessing.',
      },
      {
        title: 'Layouts for social posts & resumes',
        goal: 'Create a neat 1-page resume and an informational carousel post.',
      },
      {
        title: 'Designing simple app screens',
        goal: 'Sketch a 3-screen mobile app flow on paper and in a free design tool.',
      },
      {
        title: 'Design thinking for local problems',
        goal: 'Ask people what confuses them and adjust your design to make it clearer.',
      },
      {
        title: 'Polishing your portfolio folder',
        goal: 'Gather your 3 best posters or screens with short notes on why you made them.',
      },
      {
        title: 'Final design showcase',
        goal: 'Finish one complete brand kit (logo, poster, social post) for a local small shop.',
      },
    ],
    data: [
      {
        title: 'Numbers & percentages in real life',
        goal: 'Feel confident reading tables, averages, and percentages without fear.',
      },
      {
        title: 'Your first spreadsheet',
        goal: 'Enter data cleanly, use SUM and AVERAGE, and sort lists in a spreadsheet.',
      },
      {
        title: 'Cleaning messy tables',
        goal: 'Fix spelling errors, missing rows, and organize school or shop records.',
      },
      {
        title: 'Making clear charts',
        goal: 'Turn rows of numbers into bar and line charts that tell a clear story.',
      },
      {
        title: 'Asking questions with SQL',
        goal: 'Learn how databases store records and write simple SELECT queries.',
      },
      {
        title: 'Finding patterns in data',
        goal: 'Compare groups, spot trends over months, and write 3 bullet takeaways.',
      },
      {
        title: 'Building a small dashboard',
        goal: 'Combine 2–3 charts into one summary report anyone can understand.',
      },
      {
        title: 'Final data story project',
        goal: 'Analyze a public Indian dataset (like rainfall or exam stats) and share findings.',
      },
    ],
    marketing: [
      {
        title: 'How businesses reach people online',
        goal: 'Understand how Google Search, WhatsApp, and social media bring customers.',
      },
      {
        title: 'Writing clear, honest messages',
        goal: 'Write short headlines and captions for a local shop or community event.',
      },
      {
        title: 'Designing simple promotional posts',
        goal: 'Create crisp visual posts that explain what you offer in 5 seconds.',
      },
      {
        title: 'How Google Search finds pages (SEO)',
        goal: 'Learn which words people search for and how websites show up on Google.',
      },
      {
        title: 'Planning a 1-week campaign',
        goal: 'Make a simple calendar of 4 useful posts for an imaginary local business.',
      },
      {
        title: 'Reading basic campaign numbers',
        goal: 'Understand clicks, views, and how to tell which post worked best.',
      },
      {
        title: 'Intro to search ads & analytics',
        goal: 'Learn how businesses set small budgets and measure real results.',
      },
      {
        title: 'Final marketing plan & certificate',
        goal: 'Complete your free certificate exam and build a 1-page marketing plan.',
      },
    ],
  };

  const weekBlueprintsHi: Record<Track, Array<{ title: string; goal: string }>> = {
    coding: [
      {
        title: 'वेब और कोडिंग कैसे काम करती है',
        goal: 'वेबसाइट कैसे खुलती है समझें और अपना पहला छोटा वेब पेज बनाएं।',
      },
      {
        title: 'फोन के लिए साफ डिज़ाइन और रंग',
        goal: 'पेज पर रंग और जगह सही से सेट करें ताकि वह मोबाइल पर सुंदर दिखे।',
      },
      {
        title: 'अपना पहला पूरा पेज बनाना',
        goal: 'अपने परिचय या किसी स्थानीय दुकान के लिए एक साधारण पेज तैयार करें।',
      },
      {
        title: 'प्रोग्रामिंग की सोच सीखना',
        goal: 'आसान उदाहरणों से वेरिएबल, शर्तें (if/else) और लूप समझें।',
      },
      {
        title: 'पेज को इंटरैक्टिव बनाना',
        goal: 'बटन और छोटे एक्शन जोड़ें ताकि यूज़र पेज पर क्लिक करके काम कर सकें।',
      },
      {
        title: 'छोटे लॉजिक सवाल हल करना',
        goal: 'बड़ी समस्या को छोटे हिस्सों में बाँटकर कोड टेस्ट करने की आदत डालें।',
      },
      {
        title: 'अपना काम ऑनलाइन सेव करना',
        goal: 'जानें कि डेवलपर्स अपना कोड सुरक्षित रखकर दूसरों को कैसे दिखाते हैं।',
      },
      {
        title: 'मिनी-प्रोजेक्ट और सर्टिफिकेट',
        goal: 'एक पूरा प्रोजेक्ट तैयार करें जिसे आप शिक्षक या इंटर्नशिप में दिखा सकें।',
      },
    ],
    design: [
      {
        title: 'अच्छे डिज़ाइन की पहचान',
        goal: 'समझें कि कुछ पोस्टर और ऐप पढ़ने में आसान और साफ क्यों लगते हैं।',
      },
      {
        title: 'फोन या कंप्यूटर से पहला पोस्टर',
        goal: 'साफ फ़ॉन्ट और सही जगह के साथ स्कूल या कार्यक्रम का पोस्टर बनाएं।',
      },
      {
        title: 'सही रंग और अक्षर चुनना',
        goal: '2-3 शांत रंग और पढ़ने में आसान अक्षरों की जोड़ी चुनना सीखें।',
      },
      {
        title: 'रिज़्यूमे और सोशल पोस्ट बनाना',
        goal: 'एक साफ 1-पेज रिज़्यूमे और जानकारी वाला सोशल मीडिया पोस्ट तैयार करें।',
      },
      {
        title: 'ऐप स्क्रीन की रूपरेखा बनाना',
        goal: 'कागज और फ्री टूल पर 3 स्क्रीन वाले मोबाइल ऐप का साधारण डिज़ाइन बनाएं।',
      },
      {
        title: 'लोगों की ज़रूरत के हिसाब से डिज़ाइन',
        goal: 'दूसरों से पूछकर समझें कि डिज़ाइन में क्या सुधार किया जा सकता है।',
      },
      {
        title: 'अपना पोर्टफोलियो सजाना',
        goal: 'अपने 3 सबसे अच्छे डिज़ाइन चुनें और उनके बारे में 2 लाइन लिखें।',
      },
      {
        title: 'आखिरी डिज़ाइन प्रोजेक्ट',
        goal: 'किसी स्थानीय दुकान के लिए लोगो, पोस्टर और विज़िटिंग कार्ड का सेट बनाएं।',
      },
    ],
    data: [
      {
        title: 'रोज़मर्रा के नंबर और प्रतिशत',
        goal: 'बिना घबराए टेबल, औसत (Average) और प्रतिशत को पढ़ना और समझना सीखें।',
      },
      {
        title: 'आपकी पहली स्प्रेडशीट (Excel)',
        goal: 'डेटा लिखना, SUM और AVERAGE फ़ॉर्मूला लगाना और लिस्ट सॉर्ट करना सीखें।',
      },
      {
        title: 'बिखरे हुए डेटा को साफ करना',
        goal: 'गलत नाम, खाली लाइनें ठीक करना और स्कूल या दुकान का रिकॉर्ड सजाना।',
      },
      {
        title: 'साफ चार्ट और ग्राफ़ बनाना',
        goal: 'नंबरों की टेबल को बार और लाइन चार्ट में बदलें ताकि बात तुरंत समझ आए।',
      },
      {
        title: 'SQL से डेटा में सवाल पूछना',
        goal: 'जानें कि बड़े डेटाबेस कैसे काम करते हैं और आसान SELECT कमांड लिखें।',
      },
      {
        title: 'डेटा में पैटर्न ढूँढना',
        goal: 'महीनों की तुलना करें और किसी डेटा से 3 मुख्य बातें निकालकर लिखें।',
      },
      {
        title: 'छोटा डैशबोर्ड तैयार करना',
        goal: '2-3 चार्ट को जोड़कर एक रिपोर्ट बनाएं जिसे कोई भी आसानी से समझ सके।',
      },
      {
        title: 'आखिरी डेटा प्रोजेक्ट',
        goal: 'भारत से जुड़े किसी पब्लिक डेटा (जैसे मौसम या परीक्षा) पर छोटी रिपोर्ट बनाएं।',
      },
    ],
    marketing: [
      {
        title: 'ऑनलाइन काम कैसे पहुँचता है',
        goal: 'समझें कि Google, WhatsApp और सोशल मीडिया से ग्राहकों तक कैसे पहुँचते हैं।',
      },
      {
        title: 'साफ और सच्चे संदेश लिखना',
        goal: 'किसी दुकान या कार्यक्रम के लिए छोटे और असरदार कैप्शन लिखना सीखें।',
      },
      {
        title: 'आसान प्रचार पोस्ट बनाना',
        goal: 'ऐसे पोस्ट बनाएं जिनसे 5 सेकंड में समझ आ जाए कि आप क्या बता रहे हैं।',
      },
      {
        title: 'Google पर वेबसाइट कैसे दिखती है (SEO)',
        goal: 'सीखें कि लोग क्या सर्च करते हैं और पेज ऊपर कैसे आता है।',
      },
      {
        title: '1 हफ़्ते की पोस्ट योजना बनाना',
        goal: 'किसी स्थानीय व्यवसाय के लिए 4 काम के पोस्ट का सरल कैलेंडर बनाएं।',
      },
      {
        title: 'रिपोर्ट के बेसिक नंबर समझना',
        goal: 'व्यूज़ और क्लिक को पढ़कर समझें कि कौन सा पोस्ट लोगों को ज़्यादा पसंद आया।',
      },
      {
        title: 'सर्च विज्ञापन और एनालिटिक्स की समझ',
        goal: 'जानें कि छोटे बजट में ऑनलाइन विज्ञापन और नतीजों की जांच कैसे होती है।',
      },
      {
        title: 'आखिरी मार्केटिंग प्लान और सर्टिफिकेट',
        goal: 'मुफ़्त सर्टिफिकेट कोर्स पूरा करें और 1 पेज का मार्केटिंग प्लान बनाएं।',
      },
    ],
  };

  const blueprints = lang === 'hi' ? weekBlueprintsHi[track] : weekBlueprintsEn[track];
  const weeks: RoadmapWeek[] = [];

  for (let i = 0; i < weekCount; i++) {
    const bp = blueprints[i] || blueprints[blueprints.length - 1];
    const courseA = curatedCourses[i % curatedCourses.length];
    const courseB =
      curatedCourses.length > 1 && i % 2 === 1
        ? curatedCourses[(i + 1) % curatedCourses.length]
        : null;
    const resources = courseB && courseB.id !== courseA.id ? [courseA, courseB] : [courseA];

    weeks.push({
      week: i + 1,
      title: bp.title,
      goal: bp.goal,
      hours: profile.weeklyHours,
      resources,
    });
  }

  return {
    track,
    level,
    weekCount,
    trackIntro,
    skillGapsSummary,
    weeks,
    source: 'fallback',
  };
}

export async function generatePersonalizedRoadmap(
  profile: StudentProfile,
  lang: LangCode,
): Promise<RoadmapResult> {
  const assignment = computeRuleAssignment(profile);
  const curatedCourses = getCuratedCoursesForProfile(
    assignment.track,
    assignment.level,
    profile.deviceAccess,
    lang,
    profile.basicsEnglish,
  );

  if (curatedCourses.length === 0) {
    throw new Error('No curated courses available for this track.');
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return buildFallbackRoadmap(profile, assignment, curatedCourses, lang);
  }

  const courseMap = new Map<number, Course>(curatedCourses.map((c) => [c.id, c]));
  const courseContext = curatedCourses.map((c) => ({
    id: c.id,
    title: c.title,
    provider: c.provider,
    level: c.level,
    language: c.language,
    duration: c.duration,
    mobile_friendly: Boolean(c.mobile_friendly),
    has_certificate: Boolean(c.has_certificate),
  }));

  const languageInstruction =
    lang === 'hi'
      ? 'Write all prose fields (trackIntro, skillGapsSummary, week title, week goal) in clear, friendly, everyday Hindi (Devanagari script) at a Class 8 reading level. Avoid heavy academic Sanskrit words.'
      : 'Write all prose fields (trackIntro, skillGapsSummary, week title, week goal) in simple, warm, encouraging English at a Class 8 reading level. Keep sentences short and practical.';

  const prompt = `
Student Diagnostic Profile:
- Education: ${profile.educationLevel}
- Chosen Interest: ${profile.interest} -> Assigned Track: ${assignment.track}
- Difficulty Level: ${assignment.level}
- Basics self-rating (1=Just starting, 4=Comfortable): Computer=${profile.basicsComputer}/4, English=${profile.basicsEnglish}/4, Math=${profile.basicsMath}/4
- Weekly time available: ${profile.weeklyHours} hours/week -> Plan length: ${assignment.weekCount} weeks
- Device: ${profile.deviceAccess}, Internet: ${profile.internetQuality}

Curated Free Courses Database (YOU MUST ONLY SELECT courseIds FROM THIS LIST):
${JSON.stringify(courseContext, null, 2)}

Instructions:
1. ${languageInstruction}
2. Explain their skill gaps honestly and warmly in skillGapsSummary (2-3 sentences).
3. Create exactly ${assignment.weekCount} weekly stops (week 1 to ${assignment.weekCount}).
4. Each week must have a clear title, a concrete "what you'll be able to do" goal (1-2 sentences), hours (${profile.weeklyHours}), and 1 or 2 courseIds selected ONLY from the curated list above.
5. Order courses logically from beginner-friendly / Hindi-friendly (if English <= 2 or phone_only) toward practical projects.
`;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a friendly older mentor helping students from under-resourced schools in India plan a free learning path. Never invent courses, links, or IDs. Only pick integer courseIds from the JSON list provided.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trackIntro: { type: Type.STRING },
            skillGapsSummary: { type: Type.STRING },
            weeks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  week: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  goal: { type: Type.STRING },
                  hours: { type: Type.INTEGER },
                  courseIds: {
                    type: Type.ARRAY,
                    items: { type: Type.INTEGER },
                  },
                },
              },
            },
          },
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return buildFallbackRoadmap(profile, assignment, curatedCourses, lang);
    }

    const parsed = JSON.parse(rawText) as {
      trackIntro?: string;
      skillGapsSummary?: string;
      weeks?: Array<{
        week?: number;
        title?: string;
        goal?: string;
        hours?: number;
        courseIds?: number[];
      }>;
    };

    if (
      !parsed.trackIntro ||
      !parsed.skillGapsSummary ||
      !Array.isArray(parsed.weeks) ||
      parsed.weeks.length !== assignment.weekCount
    ) {
      return buildFallbackRoadmap(profile, assignment, curatedCourses, lang);
    }

    const validatedWeeks: RoadmapWeek[] = [];
    for (let idx = 0; idx < assignment.weekCount; idx++) {
      const w = parsed.weeks[idx];
      if (!w || typeof w.title !== 'string' || !w.title.trim() || typeof w.goal !== 'string' || !w.goal.trim()) {
        return buildFallbackRoadmap(profile, assignment, curatedCourses, lang);
      }

      const validCourses: Course[] = [];
      if (Array.isArray(w.courseIds)) {
        for (const cid of w.courseIds) {
          const found = courseMap.get(Number(cid));
          if (found && !validCourses.some((vc) => vc.id === found.id)) {
            validCourses.push(found);
          }
        }
      }

      if (validCourses.length === 0) {
        validCourses.push(curatedCourses[idx % curatedCourses.length]);
      }

      validatedWeeks.push({
        week: idx + 1,
        title: w.title.trim(),
        goal: w.goal.trim(),
        hours:
          typeof w.hours === 'number' && w.hours >= 1 && w.hours <= 20
            ? Math.round(w.hours)
            : profile.weeklyHours,
        resources: validCourses.slice(0, 2),
      });
    }

    return {
      track: assignment.track,
      level: assignment.level,
      weekCount: assignment.weekCount,
      trackIntro: parsed.trackIntro.trim(),
      skillGapsSummary: parsed.skillGapsSummary.trim(),
      weeks: validatedWeeks,
      source: 'gemini',
    };
  } catch (err) {
    console.warn('Gemini roadmap generation fell back to rule-based path:', err);
    return buildFallbackRoadmap(profile, assignment, curatedCourses, lang);
  }
}
