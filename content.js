// آخر نشر من لوحة التحكم: 2026-12-29T17:41:52.139Z
/* ============================================================
   ده الملف الوحيد اللي بتعدل فيه
   ============================================================ */

// 1) بيانات التواصل (اللي فاضي مش بيظهر في الموقع)
const CONTACT = {
  whatsapp: "201021410677",   // الرقم بكود الدولة من غير +
  facebook: "https://www.facebook.com/share/1JbPGqQdTR/",
  instagram: "https://www.instagram.com/graphic_designer11200/"
};

// 2) الأسعار: اكتب الرقم بس بالجنيه بين العلامتين، مثال: posters: "150"
//    اللي فاضي بيظهر مكانه "اعرف السعر" وبيفتح واتساب
const PRICES = {
  team: "",
  posters: "",
  flyers: "",
  brochures: "",
  cards: "",
  boxes: "",
  slides: "",
  research: "",
  video: "",
  logos: ""
};

// 3) تفاصيل الطلب (اللي فاضي مش بيظهر في الموقع)
const ORDER = {
  time:    { ar: "", en: "" },   // مدة التسليم
  payment: { ar: "", en: "" }    // طريقة الدفع
};

// بتتغير لوحدها لما صورة تتبدل من لوحة التحكم، عشان المتصفح يجيب الصورة الجديدة
const VERSIONS = {
  "brochure-onswik": 1797707100000,
  "onswik": 1797707000000,
  "home/research": 1798137481166,
  "home/posters": 1798563642963,
  "home/flyers": 1798563642963,
  "home/brochures": 1798563642963,
  "home/cards": 1798563642963,
  "fashion": 1797684822552,
  "ion-chromatography": 1797684822552,
  "khodralab": 1797684822552,
  "ammonium": 1797684822552,
  "mulberry": 1797684822552,
  "green-damietta": 1797684822552,
  "eucalyptus": 1797684822552,
  "sahha": 1797684822552,
  "hypertension": 1797684822552,
  "pre-operative": 1797684822552,
  "dna-fingerprinting": 1797684822552,
  "drop-of-blood": 1797684822552,
  "buscopan": 1797684822552,
  "cefiderocol": 1797684822552,
  "cefixime": 1797684822552,
  "cefotaxime": 1797684822552,
  "ceftriaxone-sodium": 1797684822552,
  "ceftriaxone": 1797684822552,
  "constipation-drugs": 1797684822552,
  "fatty-liver": 1797684822552,
  "lidocaine-procaine": 1797684822552,
  "natural-anti-inflammatory": 1797684822552,
  "noscapine": 1797684822552,
  "penicillin-v": 1797684822552,
  "rushton-turbine": 1797684822552,
  "silent-witness": 1797684822552,
  "vaccines": 1797684822552,
  "zerbaxa": 1797684822552,
  "dental": 1798131995785,
  "organic-farming": 1798131995785,
  "home/team": 1798563642963,
  "home/slides": 1798132035286,
  "home/labels": 1797691012619,
  "home/boxes": 1797691012619,
  "home/video": 1797691012619,
  "home/logos": 1797691012619,
  "site/share": 1797699591612,
  "site/icon": 1797699591612,
  "high-dam": 1797699591612,
  "myasthenia-gravis": 1798137452433,
  "team-brufen": 1798566111625,
  "poster-brufen": 1798128694747,
  "flyer-brufen": 1798128694894,
  "brochure-brufen": 1798128695022,
  "cards-brufen": 1798128695157
};

// 4) الأعمال — الترتيب هنا هو ترتيب الظهور في الموقع
//    كل شغل له فولدر جوه img/work باسم الـ id، وفيه:
//      cover.webp         الصورة اللي بتظهر في الكارت (cover.avif نفس الصورة أخف، اختياري)
//      1.webp, 2.webp ... الصفحات اللي بتظهر لما تدوس عليه
//    cat: team | posters | research | flyers | brochures | cards | labels | boxes | slides | video | logos
//    pages: عدد الصفحات     ar / en: الاسم     arNote / enNote: سطر الوصف (اختياري)
//    src + use: ياخد صفحات معينة من فولدر شغل تاني، عشان القطعة تظهر في مكانين من غير ما تترفع مرتين
//    parts: قطع شغل التيم وأرقام صفحات كل قطعة (البوستر هو الطويل 80×200، والفلاير مقاس A4)
//    كل بريزنتيشن ليه فيديو عرض في video/<id>.mp4 بيظهر فوق الشرايح
//    feature: true  يعني الكارت ياخد مكان كارتين
//    صور الأقسام في الصفحة الرئيسية جوه img/home باسم القسم
//    الفيديو بيتكتب له video: true وملفه في فولدر video باسم id.mp4
const WORKS = [
  // ── شغل تيم كامل ──
  { id: "team-brufen", cat: "team", parts: { poster: [1], flyer: [2], brochure: [3, 4], cards: [5] }, ar: "بروفين", en: "Brufen", arNote: "بوستر، فلاير، بروشور، كروت، بريزنتيشن", enNote: "Poster, flyer, brochure, cards, presentation", deck: "brufen-8" },
  { id: "team-onswik", cat: "team", src: "onswik", parts: { poster: [1], flyer: [2], brochure: [3, 4], cards: [5] }, ar: "Onswik", en: "Onswik", arNote: "بوستر، فلاير، بروشور، كارت شكر", enNote: "Poster, flyer, brochure, thank-you card" },
  { id: "team-foundayo", cat: "team", src: "foundayo", parts: { poster: [4], flyer: [2], brochure: [3], photopoint: [1], stickers: ["foundayo-stickers/1"] }, ar: "Foundayo", en: "Foundayo", arNote: "بوستر، فلاير، بروشور، فوتو بوينت، ستيكرات", enNote: "Poster, flyer, brochure, photo point, stickers" },
  { id: "team-hbv", cat: "team", src: "hbv", parts: { poster: [6], flyer: [1], cards: [2, 3, 4, 5] }, ar: "Hepatitis B", en: "Hepatitis B", arNote: "بوستر، فلاير، كروت عربي وإنجليزي", enNote: "Poster, flyer, cards in Arabic and English" },
  { id: "team-zika", cat: "team", src: "zika", parts: { poster: [1], brochure: [2, 3], cards: [4] }, ar: "Zika Virus", en: "Zika Virus", arNote: "بوستر، بروشور، كارت شكر", enNote: "Poster, brochure, thank-you card" },
  { id: "team-cmv", cat: "team", src: "cmv", parts: { poster: [1], flyer: [2], brochure: [3, 4] }, ar: "Cytomegalovirus", en: "Cytomegalovirus", arNote: "بوستر، فلاير، بروشور", enNote: "Poster, flyer, brochure" },
  { id: "team-dengue", cat: "team", src: "dengue", parts: { flyer: [1, 2], brochure: [3, 4] }, ar: "Dengue Fever", en: "Dengue Fever", arNote: "فلايرين A4، بروشور", enNote: "Two A4 flyers, brochure" },
  { id: "team-pertussis", cat: "team", src: "pertussis", parts: { poster: [3], flyer: [2, 1], cards: [4] }, ar: "Bordetella pertussis", en: "Bordetella pertussis", arNote: "بوستر، فلايرين A4، كارت شكر", enNote: "Poster, two A4 flyers, thank-you card" },

  // ── بوسترات ──
  { id: "poster-brufen", cat: "posters", src: "team-brufen", use: [1], ar: "بروفين", en: "Brufen" },
  { id: "onswik", cat: "posters", use: [1], ar: "Onswik", en: "Onswik" },
  { id: "hbv", cat: "posters", use: [6], ar: "Hepatitis B", en: "Hepatitis B" },
  { id: "zika", cat: "posters", use: [1], ar: "Zika Virus", en: "Zika Virus" },
  { id: "foundayo", cat: "posters", use: [4], ar: "Foundayo", en: "Foundayo" },
  { id: "pertussis", cat: "posters", use: [3], ar: "Bordetella pertussis", en: "Bordetella pertussis" },
  { id: "cmv", cat: "posters", use: [1], ar: "Cytomegalovirus", en: "Cytomegalovirus" },
  { id: "electrodiagnosis", cat: "posters", pages: 1, ar: "Electrodiagnosis", en: "Electrodiagnosis" },
  { id: "used-cooking-oil", cat: "posters", pages: 1, ar: "Used Cooking Oil", en: "Used Cooking Oil" },
  { id: "mec233", cat: "posters", pages: 1, ar: "Human and Equipment Safety", en: "Human and Equipment Safety" },
  { id: "food-borne-infections", cat: "posters", pages: 1, ar: "Food-Borne Infections", en: "Food-Borne Infections" },
  { id: "forensic-dentistry", cat: "posters", pages: 1, ar: "Forensic Dentistry", en: "Forensic Dentistry" },
  { id: "microorganisms-cancer", cat: "posters", pages: 1, ar: "Microorganisms as a Novel Therapy Against Cancer", en: "Microorganisms as a Novel Therapy Against Cancer" },

  // ── أبحاث وتقارير ──
  { id: "grassland", cat: "research", pages: 6, ar: "Biomes: Grassland", en: "Biomes: Grassland" },
  { id: "myasthenia-gravis", cat: "research", pages: 6, ar: "Myasthenia Gravis", en: "Myasthenia Gravis" },
  { id: "high-dam", cat: "research", pages: 15, ar: "الأهمية الاقتصادية والتاريخية للسد العالي", en: "The High Dam: Economic and Historical Importance" },
  { id: "proteins", cat: "research", pages: 10, ar: "Proteins", en: "Proteins" },
  { id: "cefa-storm", cat: "research", pages: 12, feature: true, ar: "Cefa Storm", en: "Cefa Storm", arNote: "كتيب على شكل ملف قضية، 12 صفحة", enNote: "A booklet designed as a case file, 12 pages" },
  { id: "thermometers-red", cat: "research", pages: 6, ar: "Thermometers", en: "Thermometers" },
  { id: "lenses-violet", cat: "research", pages: 6, ar: "Convex & Concave Lenses", en: "Convex & Concave Lenses" },
  { id: "clinical-pharmacy-conference", cat: "research", pages: 4, ar: "Clinical Pharmacy Conference Report", en: "Clinical Pharmacy Conference Report" },
  { id: "thermometers-modern", cat: "research", pages: 6, ar: "Thermometers", en: "Thermometers" },
  { id: "thermometers-navy", cat: "research", pages: 6, ar: "Thermometers", en: "Thermometers" },
  { id: "denture-occlusion", cat: "research", pages: 4, ar: "Concepts of Complete Denture Occlusion", en: "Concepts of Complete Denture Occlusion" },
  { id: "chirality", cat: "research", pages: 4, ar: "Chirality & Racemic Mixtures", en: "Chirality & Racemic Mixtures" },
  { id: "pilocarpine", cat: "research", pages: 7, ar: "Pilocarpine", en: "Pilocarpine" },
  { id: "thermometers-orange", cat: "research", pages: 6, ar: "Thermometers", en: "Thermometers" },
  { id: "dentifrices-mouthwashes", cat: "research", pages: 4, ar: "Dentifrices & Mouthwashes", en: "Dentifrices & Mouthwashes" },
  { id: "proline", cat: "research", pages: 3, ar: "Proline", en: "Proline" },
  { id: "thermometers-teal", cat: "research", pages: 6, ar: "Thermometers", en: "Thermometers" },
  { id: "dental-porcelain", cat: "research", pages: 5, ar: "Dental Porcelain", en: "Dental Porcelain" },
  { id: "ai-national-security", cat: "research", pages: 15, ar: "الذكاء الاصطناعي والأمن القومي", en: "Artificial Intelligence and National Security" },
  { id: "trypanosoma", cat: "research", pages: 5, ar: "Trypanosoma", en: "Trypanosoma" },
  { id: "nak-atpase", cat: "research", pages: 7, ar: "Na⁺/K⁺ ATPase", en: "Na⁺/K⁺ ATPase" },
  { id: "lenses", cat: "research", pages: 6, ar: "Convex and Concave Lenses", en: "Convex and Concave Lenses" },
  { id: "fasciola", cat: "research", pages: 5, ar: "Fasciola", en: "Fasciola" },
  { id: "ascaris", cat: "research", pages: 5, ar: "Ascaris lumbricoides", en: "Ascaris lumbricoides" },
  { id: "scabies", cat: "research", pages: 5, ar: "اكتيفيتي Scabies", en: "Scabies activity" },
  { id: "article-covers", cat: "research", pages: 4, ar: "أغلفة مقالات Parasitology", en: "Parasitology article covers" },
  { id: "nanotech-report", cat: "research", pages: 4, ar: "Nanotechnology Drug Delivery Report", en: "Nanotechnology Drug Delivery Report" },
  { id: "nursing-english", cat: "research", pages: 7, ar: "Nursing English Topics", en: "Nursing English Topics" },
  { id: "dental-amalgam", cat: "research", pages: 7, ar: "Dental Amalgam", en: "Dental Amalgam" },

  // ── بريزنتيشن ──
  { id: "brufen-8", cat: "slides", ar: "بروفين", en: "Brufen", wait: true },
  { id: "brufen-7", cat: "slides", ar: "بروفين", en: "Brufen", wait: true },
  { id: "brufen-6", cat: "slides", ar: "بروفين", en: "Brufen", wait: true },
  { id: "brufen-5", cat: "slides", ar: "بروفين", en: "Brufen", wait: true },
  { id: "brufen-4", cat: "slides", ar: "بروفين", en: "Brufen", wait: true },
  { id: "brufen-3", cat: "slides", ar: "بروفين", en: "Brufen", wait: true },
  { id: "brufen-2", cat: "slides", ar: "بروفين", en: "Brufen", wait: true },
  { id: "brufen", cat: "slides", ar: "بروفين", en: "Brufen", wait: true },
  { id: "fashion", cat: "slides", pages: 5, ar: "Fashion & Style", en: "Fashion & Style" },
  { id: "silent-witness", cat: "slides", pages: 9, ar: "Silent Witness", en: "Silent Witness" },
  { id: "ion-chromatography", cat: "slides", pages: 18, ar: "Ion Chromatography", en: "Ion Chromatography" },
  { id: "dental", cat: "slides", pages: 9, ar: "Mummifying and Bleaching Agents", en: "Mummifying and Bleaching Agents" },
  { id: "khodralab", cat: "slides", pages: 12, ar: "KhodraLab", en: "KhodraLab", arNote: "عرض مشروع، 12 شريحة", enNote: "Investor pitch, 12 slides" },
  { id: "ammonium", cat: "slides", pages: 15, ar: "Ammonium Chloride", en: "Ammonium Chloride" },
  { id: "buscopan", cat: "slides", pages: 13, ar: "Buscopan", en: "Buscopan" },
  { id: "mulberry", cat: "slides", pages: 18, ar: "Mulberry Leaf", en: "Mulberry Leaf" },
  { id: "green-damietta", cat: "slides", pages: 17, ar: "دمياط الخضراء", en: "Green Damietta" },
  { id: "eucalyptus", cat: "slides", pages: 17, ar: "Eucalyptus Leaf", en: "Eucalyptus Leaf" },
  { id: "lidocaine-procaine", cat: "slides", pages: 15, ar: "Lidocaine and Procaine", en: "Lidocaine and Procaine" },
  { id: "cefotaxime", cat: "slides", pages: 14, ar: "Cefotaxime", en: "Cefotaxime" },
  { id: "constipation-drugs", cat: "slides", pages: 23, ar: "Constipation Drugs", en: "Constipation Drugs" },
  { id: "organic-farming", cat: "slides", pages: 8, ar: "الزراعة العضوية", en: "Organic Farming" },
  { id: "fatty-liver", cat: "slides", pages: 15, ar: "Fatty Liver", en: "Fatty Liver" },
  { id: "rushton-turbine", cat: "slides", pages: 20, ar: "Rushton Turbine", en: "Rushton Turbine" },
  { id: "vaccines", cat: "slides", pages: 9, ar: "Vaccines and Immunization", en: "Vaccines and Immunization" },
  { id: "ceftriaxone-sodium", cat: "slides", pages: 8, ar: "Ceftriaxone Sodium", en: "Ceftriaxone Sodium" },
  { id: "cefiderocol", cat: "slides", pages: 8, ar: "Cefiderocol", en: "Cefiderocol" },
  { id: "sahha", cat: "slides", pages: 13, ar: "Sahha", en: "Sahha", arNote: "عرض للمستثمرين، 13 شريحة", enNote: "Investor pitch, 13 slides" },
  { id: "hypertension", cat: "slides", pages: 10, ar: "Hypertension", en: "Hypertension" },
  { id: "pre-operative", cat: "slides", pages: 19, ar: "Pre-operative Health Assessment", en: "Pre-operative Health Assessment" },
  { id: "dna-fingerprinting", cat: "slides", pages: 15, ar: "DNA Fingerprinting", en: "DNA Fingerprinting" },
  { id: "drop-of-blood", cat: "slides", pages: 16, ar: "What Can a Drop of Blood Tell Us?", en: "What Can a Drop of Blood Tell Us?" },
  { id: "natural-anti-inflammatory", cat: "slides", pages: 16, ar: "Natural Anti-inflammatory Agents", en: "Natural Anti-inflammatory Agents" },
  { id: "noscapine", cat: "slides", pages: 12, ar: "Noscapine", en: "Noscapine" },
  { id: "cefixime", cat: "slides", pages: 8, ar: "Cefixime", en: "Cefixime" },
  { id: "ceftriaxone", cat: "slides", pages: 8, ar: "Ceftriaxone", en: "Ceftriaxone" },
  { id: "zerbaxa", cat: "slides", pages: 8, ar: "Zerbaxa", en: "Zerbaxa" },
  { id: "penicillin-v", cat: "slides", pages: 8, ar: "Penicillin V", en: "Penicillin V" },

  // ── فلاير A4 ──
  { id: "flyer-brufen", cat: "flyers", src: "team-brufen", use: [2], ar: "بروفين", en: "Brufen" },
  { id: "flyer-onswik", cat: "flyers", src: "onswik", use: [2], ar: "Onswik", en: "Onswik" },
  { id: "hip-tests", cat: "flyers", pages: 1, ar: "Hip Joint Special Tests", en: "Hip Joint Special Tests" },
  { id: "dysmenorrhea", cat: "flyers", pages: 1, ar: "Dysmenorrhea", en: "Dysmenorrhea" },
  { id: "flyer-metformin", cat: "flyers", pages: 1, ar: "Metformin", en: "Metformin" },
  { id: "flyer-contafever", cat: "flyers", pages: 1, ar: "Contafever N", en: "Contafever N" },
  { id: "rtpcr", cat: "flyers", pages: 1, ar: "Reverse Transcriptase PCR", en: "Reverse Transcriptase PCR" },
  { id: "flyer-voltaren", cat: "flyers", pages: 1, ar: "Voltaren", en: "Voltaren" },
  { id: "dengue", cat: "flyers", use: [1, 2], ar: "Dengue Fever", en: "Dengue Fever", arNote: "تصميمين", enNote: "Two designs" },
  { id: "flyer-hbv", cat: "flyers", src: "hbv", use: [1], ar: "Hepatitis B", en: "Hepatitis B" },
  { id: "flyer-foundayo", cat: "flyers", src: "foundayo", use: [2], ar: "Foundayo", en: "Foundayo" },
  { id: "flyer-pertussis", cat: "flyers", src: "pertussis", use: [2, 1], ar: "Bordetella pertussis", en: "Bordetella pertussis", arNote: "تصميمين", enNote: "Two designs" },
  { id: "flyer-cmv", cat: "flyers", src: "cmv", use: [2], ar: "Cytomegalovirus", en: "Cytomegalovirus" },
  { id: "animal-protein", cat: "flyers", pages: 3, ar: "Animal Protein", en: "Animal Protein", arNote: "3 أشكال", enNote: "3 styles" },

  // ── بروشورات ──
  { id: "brochure-brufen", cat: "brochures", src: "team-brufen", use: [3, 4], ar: "بروفين", en: "Brufen" },
  { id: "brochure-onswik", cat: "brochures", src: "onswik", use: [3, 4], ar: "Onswik", en: "Onswik" },
  { id: "brochure-zika", cat: "brochures", src: "zika", use: [2, 3], ar: "Zika Virus", en: "Zika Virus" },
  { id: "brochure-dengue", cat: "brochures", src: "dengue", use: [3, 4], ar: "Dengue Fever", en: "Dengue Fever" },
  { id: "brochure-bruxism", cat: "brochures", pages: 2, ar: "Bruxism", en: "Bruxism" },
  { id: "brochure-foundayo", cat: "brochures", src: "foundayo", use: [3], ar: "Foundayo", en: "Foundayo" },
  { id: "brochure-gout", cat: "brochures", pages: 2, ar: "Gout", en: "Gout" },
  { id: "colistimethate", cat: "brochures", pages: 2, ar: "Colistimethate Sodium", en: "Colistimethate Sodium" },
  { id: "brochure-cmv", cat: "brochures", src: "cmv", use: [3, 4], ar: "Cytomegalovirus", en: "Cytomegalovirus" },
  { id: "brochure-ppe", cat: "brochures", pages: 2, ar: "PPE for COVID-19", en: "PPE for COVID-19" },
  { id: "fosfomycin", cat: "brochures", pages: 2, ar: "Fosfomycin", en: "Fosfomycin" },
  { id: "medication-error", cat: "brochures", pages: 2, ar: "Medication Error Reporting", en: "Medication Error Reporting" },
  { id: "tobramycin", cat: "brochures", pages: 2, ar: "Tobramycin", en: "Tobramycin" },
  { id: "silver-sulfadiazine", cat: "brochures", pages: 2, ar: "Silver Sulfadiazine", en: "Silver Sulfadiazine" },
  { id: "meropenem", cat: "brochures", pages: 2, ar: "Meropenem", en: "Meropenem" },
  { id: "brochure-antiseptics", cat: "brochures", pages: 2, ar: "Antiseptics", en: "Antiseptics" },
  { id: "clotrimazole", cat: "brochures", pages: 2, ar: "Clotrimazole", en: "Clotrimazole" },
  { id: "fluconazole", cat: "brochures", pages: 2, ar: "Fluconazole", en: "Fluconazole" },

  // ── كروت ──
  { id: "cards-brufen", cat: "cards", src: "team-brufen", use: [5], ar: "كروت بروفين", en: "Brufen cards" },
  { id: "card-onswik", cat: "cards", src: "onswik", use: [5], ar: "كارت شكر Onswik", en: "Onswik thank-you card" },
  { id: "thank-you-nmu", cat: "cards", pages: 1, ar: "كروت شكر PharmD", en: "PharmD thank-you cards" },
  { id: "card-hbv", cat: "cards", src: "hbv", use: [2, 3, 4, 5], ar: "كروت توعية Hepatitis B", en: "Hepatitis B awareness cards" },
  { id: "card-pertussis", cat: "cards", src: "pertussis", use: [4], ar: "كارت شكر Bordetella pertussis", en: "Bordetella pertussis thank-you card", arNote: "مقاس A6", enNote: "A6 size" },
  { id: "card-zika", cat: "cards", src: "zika", use: [4], ar: "كارت شكر Zika Virus", en: "Zika Virus thank-you card" },
  { id: "januvia", cat: "cards", pages: 2, ar: "كروت شكر Januvia", en: "Januvia thank-you cards" },
  { id: "crafted-smiles", cat: "cards", pages: 1, ar: "كارت Crafted Smiles", en: "Crafted Smiles card" },
  { id: "macrolide", cat: "cards", pages: 6, ar: "كروت لعبة Macrolides", en: "Macrolides game cards" },
  { id: "lab-safety", cat: "cards", pages: 2, ar: "كروت Lab Safety", en: "Lab safety cards" },
  { id: "ciprocin", cat: "cards", pages: 1, ar: "كروت شوكولاتة Ciprocin", en: "Ciprocin chocolate cards" },

  // ── ليبل وستيكرات ──
  { id: "green-tea", cat: "labels", pages: 1, ar: "ليبل Green Tea Serum", en: "Green Tea Serum label", bg: "#ffffff", fit: true },
  { id: "foundayo-stickers", cat: "labels", pages: 1, ar: "ستيكرات Foundayo", en: "Foundayo stickers" },
  { id: "zestora-labels", cat: "labels", pages: 3, ar: "ليبلات Zestora", en: "Zestora labels", bg: "#f6f1e7" },

  // ── علب الأدوية ──
  { id: "onswik-box", cat: "boxes", pages: 2, ar: "علبة Onswik", en: "Onswik box" },
  { id: "januvia-box", cat: "boxes", pages: 2, ar: "علبة Januvia", en: "Januvia box" },
  { id: "foundayo-box", cat: "boxes", pages: 2, ar: "علبة Foundayo", en: "Foundayo box" },
  { id: "xigduo-box", cat: "boxes", pages: 3, ar: "علبتين Xigduo XR", en: "Xigduo XR boxes" },

  // ── فيديوهات ──
  { id: "ozempic-video", cat: "video", pages: 1, video: true, ar: "Ozempic في دقيقة", en: "Ozempic in one minute" },

  // ── لوجوهات ──
  { id: "logo-icon", cat: "logos", pages: 1, ar: "أيقونة البروفايل", en: "Profile icon", arNote: "Smart Design", enNote: "Smart Design" },
  { id: "logo-main", cat: "logos", pages: 1, ar: "اللوجو الأساسي", en: "Main logo", arNote: "Smart Design", enNote: "Smart Design" },
  { id: "logo-dark", cat: "logos", pages: 1, ar: "النسخة الغامقة", en: "Dark version", arNote: "Smart Design", enNote: "Smart Design" }
];

// 5) آراء الناس فينا: صور المحادثات في فولدر img/reviews بالترتيب (1.webp و 2.webp …)
//    الاسم متغطي في كل صورة، وبيظهر بس الطلب وسؤال «رايك؟» والرد
const REVIEWS = [2, 3, 4, 13, 5, 6, 16, 7, 19, 8, 14, 9, 10, 20, 17, 11, 15, 12, 18, 1];

// 6) الأقسام — الترتيب هنا هو ترتيب الظهور في القايمة اللي فوق والصفحة الرئيسية وفورم الطلب
//    ar / en: الاسم     orderAr / orderEn: زرار الطلب في صفحة القسم     chipAr / chipEn: اسمه في فورم الطلب
//    descAr / descEn: سطر تحت اسمه في الصفحة الرئيسية (اختياري)     icon: الأيقونة
//    tile: شكل كارته في الرئيسية: big كبير، tall طويل، long عريض، normal عادي
//    unit: بيتعد بإيه: designs تصميمات، pages صفحات، slides شرايح، sides وشوش، box علبة، images صور، videos فيديوهات
//    cols: عدد الكروت في الصف [على الكمبيوتر، على الموبايل]     hidden: true يعني القسم مستخبي (شغله بيفضل محفوظ)
const SECTIONS = [
  { id: "team", ar: "شغل تيم كامل", en: "Full team packages", orderAr: "اطلب الباكدج", orderEn: "Order a full package", chipAr: "شغل تيم كامل", chipEn: "Team package", descAr: "بوستر وفلاير وبروشور وكروت، وكمان بريزنتيشن وفيديو وويب سايت، لنفس الموضوع", descEn: "Poster, flyer, brochure and cards, plus slides, a video and a website, for one topic", tile: "big", icon: "team", unit: "designs", cols: [3, 1] },
  { id: "posters", ar: "بوسترات", en: "Posters", orderAr: "اطلب بوستر", orderEn: "Order a poster", chipAr: "بوستر", chipEn: "Poster", tile: "tall", icon: "posters", unit: "designs", cols: [4, 2] },
  { id: "research", ar: "أبحاث وتقارير", en: "Papers and reports", orderAr: "اطلب بحث", orderEn: "Order a paper", chipAr: "بحث أو تقرير", chipEn: "Paper", tile: "tall", icon: "research", unit: "pages", cols: [4, 2] },
  { id: "slides", ar: "بريزنتيشن", en: "Presentations", orderAr: "اطلب بريزنتيشن", orderEn: "Order a presentation", chipAr: "بريزنتيشن", chipEn: "Slides", tile: "long", icon: "slides", unit: "slides", cols: [3, 1] },
  { id: "flyers", ar: "فلاير A4", en: "A4 flyers", orderAr: "اطلب فلاير", orderEn: "Order a flyer", chipAr: "فلاير", chipEn: "Flyer", tile: "normal", icon: "flyers", unit: "designs", cols: [5, 2] },
  { id: "brochures", ar: "بروشورات", en: "Brochures", orderAr: "اطلب بروشور", orderEn: "Order a brochure", chipAr: "بروشور", chipEn: "Brochure", tile: "normal", icon: "brochures", unit: "sides", cols: [4, 1] },
  { id: "cards", ar: "كروت", en: "Cards", orderAr: "اطلب كروت", orderEn: "Order cards", chipAr: "كروت", chipEn: "Cards", tile: "normal", icon: "cards", unit: "designs", cols: [4, 2] },
  { id: "labels", ar: "ليبل وستيكرات", en: "Labels and stickers", orderAr: "اطلب ليبل", orderEn: "Order a label", chipAr: "ليبل", chipEn: "Label", tile: "normal", icon: "labels", unit: "designs", cols: [4, 2] },
  { id: "boxes", ar: "علب الأدوية", en: "Medicine boxes", orderAr: "اطلب علبة", orderEn: "Order a box", chipAr: "علبة دوا", chipEn: "Box", tile: "normal", icon: "boxes", unit: "box", cols: [4, 2] },
  { id: "video", ar: "فيديوهات", en: "Videos", orderAr: "اطلب فيديو", orderEn: "Order a video", chipAr: "فيديو", chipEn: "Video", tile: "normal", icon: "video", unit: "videos", cols: [2, 1] },
  { id: "logos", ar: "لوجوهات", en: "Logos", orderAr: "اطلب لوجو", orderEn: "Order a logo", chipAr: "لوجو", chipEn: "Logo", tile: "long", icon: "logos", unit: "designs", cols: [3, 1] }
];

// 7) فورم الطلب: الأسئلة اللي بتظهر لكل نوع تصميم، واختياراتها، والقوايم
//    كل اختيار مكتوب [عربي, English]     type: choice اختيار واحد، multi أكتر من اختيار، num رقم، dims مقاس
//    other: 1 يعني فيه اختيار «حاجة تانية» يكتب فيه     def: الاختيار اللي بيبقى متعلم من الأول
const FORM = {
  types: {
    team: [
      { id: "pieces", type: "multi", l: ["عايز إيه في الباكدج؟", "What goes in the package?"], m: ["الباكدج فيها", "The package has"], opts: [["بوستر", "Poster"], ["فلاير", "Flyer"], ["بروشور", "Brochure"], ["كروت", "Cards"], ["ليبل", "Labels"], ["لوجو", "Logo"], ["فيديو", "Video"], ["بريزنتيشن", "Presentation"], ["بحث أو تقرير", "Paper or report"], ["علبة دوا", "Medicine box"], ["فوتو بوينت", "Photo point"], ["ستيكرات", "Stickers"], ["ويب سايت", "Website"]], def: [0, 1, 2, 3], sub: { "0": [{ id: "p_size", type: "choice", l: ["مقاس البوستر", "Poster size"], opts: [["80×200 سم", "80×200 cm"], ["A3", "A3"], ["A4", "A4"]], other: 1, def: 0 }], "4": [{ id: "l_size", type: "choice", l: ["مقاس الليبل", "Label size"], opts: [["5×5 سم", "5×5 cm"], ["8×5 سم", "8×5 cm"], ["10×7 سم", "10×7 cm"], ["A6", "A6"]], other: 1, def: 0 }], "6": [{ id: "v_len", type: "choice", l: ["مدة الفيديو", "Video length"], opts: [["30 ثانية", "30 seconds"], ["دقيقة", "1 minute"], ["دقيقتين", "2 minutes"]], other: 1, def: 1 }], "7": [{ id: "s_count", type: "num", l: ["عدد السلايدات", "Number of slides"], def: 12, min: 3, max: 80 }], "8": [{ id: "r_count", type: "num", l: ["عدد صفحات البحث", "Pages in the paper"], def: 10, min: 1, max: 100 }] } }
    ],
    posters: [
      { id: "size", type: "choice", l: ["مقاس البوستر", "Poster size"], opts: [["80×200 سم", "80×200 cm"], ["A3", "A3"], ["A4", "A4"], ["60×160 سم", "60×160 cm"], ["100×200 سم", "100×200 cm"], ["A2", "A2"], ["A1", "A1"]], other: 1, def: 0 },
      { id: "count", type: "num", l: ["عدد البوسترات", "How many posters"], def: 1, min: 1, max: 20 }
    ],
    flyers: [
      { id: "size", type: "choice", l: ["المقاس", "Size"], opts: [["A4", "A4"], ["A5", "A5"]], other: 1, def: 0 },
      { id: "sides", type: "choice", l: ["الوشوش", "Sides"], opts: [["وش واحد", "One side"], ["وش وضهر", "Both sides"]], def: 0 },
      { id: "count", type: "num", l: ["عدد التصميمات", "How many designs"], def: 1, min: 1, max: 20 }
    ],
    brochures: [
      { id: "fold", type: "choice", l: ["شكل البروشور", "Brochure type"], opts: [["ثلاثي (3 طيات)", "Tri-fold"], ["ثنائي (طيتين)", "Bi-fold"]], other: 1, def: 0 },
      { id: "size", type: "choice", l: ["المقاس", "Size"], opts: [["A4", "A4"], ["A3", "A3"]], def: 0 }
    ],
    cards: [
      { id: "kind", type: "choice", l: ["نوع الكروت", "Card type"], opts: [["كارت شكر", "Thank-you card"], ["كارت شخصي", "Business card"], ["كروت لعبة", "Game cards"], ["كروت توعية", "Awareness cards"]], other: 1, def: 0 },
      { id: "size", type: "choice", l: ["المقاس", "Size"], opts: [["A6", "A6"], ["9×5 سم", "9×5 cm"], ["A5", "A5"]], other: 1, def: 0 },
      { id: "count", type: "num", l: ["عدد التصميمات", "How many designs"], def: 1, min: 1, max: 50 }
    ],
    labels: [
      { id: "size", type: "choice", l: ["مقاس الليبل", "Label size"], opts: [["5×5 سم", "5×5 cm"], ["8×5 سم", "8×5 cm"], ["10×7 سم", "10×7 cm"], ["A6", "A6"]], other: 1, def: 0 },
      { id: "use", type: "choice", l: ["الليبل لإيه؟", "What is the label for?"], m: ["الليبل هيتحط على", "The label goes on"], opts: [["علبة أو زجاجة", "A box or bottle"], ["كريم أو سيروم", "A cream or serum"], ["أكل أو شوكولاتة", "Food or chocolate"]], other: 1, def: 0 },
      { id: "count", type: "num", l: ["عدد التصميمات", "How many designs"], def: 1, min: 1, max: 50 }
    ],
    boxes: [
      { id: "dims", type: "dims", l: ["مقاس العلبة بالسنتي (لو تعرفه)", "Box size in cm (if you know it)"], ph: [["الطول", "Length"], ["العرض", "Width"], ["الارتفاع", "Height"]] },
      { id: "count", type: "num", l: ["عدد العلب", "How many boxes"], def: 1, min: 1, max: 20 }
    ],
    slides: [
      { id: "count", type: "num", l: ["عدد السلايدات", "Number of slides"], def: 12, min: 3, max: 80, quick: [8, 12, 15, 20] },
      { id: "move", type: "choice", l: ["الانتقالات بين السلايدات", "Slide transitions"], opts: [["تحويل (Morph)", "Morph"], ["عادية", "Simple"]], def: 0 },
      { id: "lang", type: "choice", l: ["لغة البريزنتيشن", "Language"], opts: [["إنجليزي", "English"], ["عربي", "Arabic"]], def: 0 }
    ],
    research: [
      { id: "count", type: "num", l: ["عدد الصفحات", "Number of pages"], def: 10, min: 1, max: 100, quick: [5, 10, 15, 20] },
      { id: "lang", type: "choice", l: ["لغة البحث", "Language"], opts: [["إنجليزي", "English"], ["عربي", "Arabic"]], def: 0 },
      { id: "cover", type: "choice", l: ["الغلاف", "Cover"], opts: [["غلاف باللوجوهات", "Cover with logos"], ["من غير غلاف", "No cover"]], def: 0 }
    ],
    video: [
      { id: "len", type: "choice", l: ["مدة الفيديو", "Length"], opts: [["30 ثانية", "30 seconds"], ["دقيقة", "1 minute"], ["دقيقتين", "2 minutes"]], other: 1, def: 1 },
      { id: "shape", type: "choice", l: ["شكل الفيديو", "Format"], opts: [["عرضي 16:9", "Landscape 16:9"], ["طولي (ريلز)", "Vertical (reels)"], ["مربع", "Square"]], def: 0 }
    ],
    logos: [
      { id: "style", type: "choice", l: ["ستايل اللوجو", "Logo style"], opts: [["بسيط", "Simple"], ["فخم", "Elegant"], ["مرح", "Playful"]], def: 0 },
      { id: "count", type: "num", l: ["عدد الأفكار", "How many ideas"], def: 2, min: 1, max: 6 }
    ]
  },
  topic: { logos: ["اسم البراند أو المشروع", "Brand or project name"] },
  examples: { labels: ["ليبل سيروم Green Tea", "A Green Tea serum label"], team: "Hepatitis B", posters: ["التوعية بمرض السكر", "Diabetes awareness"], flyers: "Dengue Fever", brochures: "Fosfomycin", cards: ["كارت شكر لدكتور المادة", "A thank-you card for the lecturer"], boxes: ["علبة Januvia", "A Januvia box"], slides: "Ion Chromatography", research: "Proteins", video: ["Ozempic في دقيقة", "Ozempic in one minute"], logos: "KhodraLab" },
  when: [["في أسرع وقت", "As soon as possible"], ["خلال 3 أيام", "Within 3 days"], ["خلال أسبوع", "Within a week"]],
  unis: ["جامعة المنصورة الجديدة", "جامعة المنصورة", "جامعة دراية", "جامعة الإسماعيلية الجديدة الأهلية"],
  facs: [["صيدلة", "Pharmacy"], ["طب بشري", "Medicine"], ["طب أسنان", "Dentistry"], ["علوم", "Science"], ["تمريض", "Nursing"], ["علاج طبيعي", "Physical therapy"], ["تكنولوجيا العلوم الصحية التطبيقية", "Applied health sciences technology"], ["هندسة", "Engineering"], ["حاسبات ومعلومات", "Computers and information"], ["تجارة وإدارة أعمال", "Business"], ["آداب", "Arts"]],
  levels: [["ليفل 1", "Level 1"], ["ليفل 2", "Level 2"], ["ليفل 3", "Level 3"], ["ليفل 4", "Level 4"], ["ليفل 5", "Level 5"], ["ليفل 6", "Level 6"], ["دراسات عليا", "Postgraduate"]]
};

// 8) كلام الموقع اللي اتغير من لوحة التحكم (اللي مش مكتوب هنا بيفضل زي ما هو)
const TEXTS = {};

// 9) الشكل: الحركة (full كتير، soft هادية، none من غير حركة) والتصميمات اللي بتلف حوالين اللوجو في الهيدر
const LOOK = { motion: "full", floaters: ["onswik", "silent-witness", "proteins", "fosfomycin", "hbv", "januvia-box", "hip-tests", "ion-chromatography", "zika", "card-onswik", "grassland", "green-tea"] };
