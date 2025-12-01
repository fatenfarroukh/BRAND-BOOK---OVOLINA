
import type { BrandBookData, Language } from './types';

export const localizedBrandBookStructure: Record<Language, BrandBookData> = {
    fr: [
        {
            id: 'info_generales',
            title: "I. Identité & Contexte",
            description: "Les fondations de votre entreprise en un coup d'œil.",
            questions: [
                { id: 'q1', text: "Identité, Historique et Chiffres (Nom, Forme, Date, Ville, Parcours clé, Effectif)" },
            ]
        },
        {
            id: 'analyse_marche',
            title: "II. Marché & Positionnement",
            description: "Votre terrain de jeu et vos atouts.",
            questions: [
                { id: 'q1', text: "Contexte Marché & Concurrence (Cible, Tendances, Concurrents directs/indirects)" },
                { id: 'q2', text: "Positionnement Stratégique & SWOT (Avantage unique, Forces, Faiblesses, Opportunités)" },
            ]
        },
        {
            id: 'produits_services',
            title: "III. L'Offre",
            description: "Ce que vous vendez et à quel prix.",
            questions: [
                { id: 'q1', text: "Offre & Pricing (Produits phares, USP, Bénéfices, Stratégie de prix)" },
            ]
        },
        {
            id: 'strategie_marque',
            title: "IV. Stratégie de Marque (Cœur du Brand Book)",
            description: "L'âme et la personnalité de votre marque.",
            questions: [
                { id: 'q1', text: "ADN de Marque (Mission, Vision, Valeurs, Promesse)" },
                { id: 'q2_identity', text: "Identité (Nom, Tranche d'âge, Genre, Situation familiale)", subSection: "Portrait du Persona" },
                { id: 'q2_socio', text: "Profil Socio-Pro (Métier, Niveau de revenus, Éducation)", subSection: "Portrait du Persona" },
                { id: 'q2_psycho', text: "Psychologie (Centres d'intérêt, Hobbies, Objectifs)", subSection: "Portrait du Persona" },
                { id: 'q2_pains', text: "Défis & Choix (Pain Points, Facteurs de décision)", subSection: "Portrait du Persona" },
                { id: 'q2_channels', text: "Canaux préférés (Où s'informent-ils ?)", subSection: "Portrait du Persona" },
                { id: 'q3', text: "Image illustrant le Persona (Optionnel)", type: 'file', accept: 'image/*', subSection: "Portrait du Persona" },
                { id: 'q4', text: "Personnalité & Storytelling (Ton, Archétype, Histoire fondatrice)" },
            ]
        },
        {
            id: 'clients_relations',
            title: "V. Preuve Sociale",
            description: "Vos clients actuels et leur satisfaction.",
            questions: [
                { id: 'q1', text: "Clients & Témoignages (Profil actuel, Références clés, Avis)" },
            ]
        },
        {
            id: 'objectifs_strategiques',
            title: "VI. Cap & Ambitions",
            description: "Où vous voulez aller.",
            questions: [
                { id: 'q1', text: "Objectifs Stratégiques (Court, Moyen et Long terme)" },
            ]
        },
        {
            id: 'communication_anterieures',
            title: "VII. Audit de Communication",
            description: "L'existant et les leçons apprises.",
            questions: [
                { id: 'q1', text: "Bilan Communication & Digital (Réussites, Échecs, Site web, Réseaux)" },
            ]
        },
        {
            id: 'ressources_contraintes',
            title: "VIII. Cadre du Projet",
            description: "Les moyens et les limites.",
            questions: [
                { id: 'q1_year', text: "Année concernée" },
                { id: 'q1_budget', text: "Budget alloué" },
                { id: 'q1_messages', text: "Messages clés obligatoires" },
                { id: 'q1_forbidden', text: "Interdits (Ce qu'il ne faut jamais faire/dire)" },
                { id: 'q1_legal', text: "Contraintes légales & Mentions obligatoires" },
            ]
        },
        {
            id: 'elements_visuels',
            title: "IX. Identité Visuelle",
            description: "L'image de votre marque.",
            questions: [
                { id: 'q2', text: "Fichier du logo", type: 'file', accept: '.svg,image/*', subSection: "Logotype" },
                { id: 'q2_rules', text: "Règles d'usage du Logo (Interdits, variantes, espace de sécurité)", subSection: "Logotype" },
                { id: 'q1_typo', text: "Typographie (Polices principales, secondaires, hiérarchie)" },
                { id: 'q1_photo', text: "Style Photographique (Ambiance, filtres, type de sujets)" },
                { id: 'q3', text: "Fichier de la charte graphique", type: 'file', accept: '.pdf,image/*,.ai,.eps,.svg' },
                { id: 'q4', text: "Palette de couleurs", type: 'color' },
                { id: 'q5', text: "Moodboard ou inspiration", type: 'file', accept: '.pdf,image/*' }
            ]
        }
    ],
    en: [
        {
            id: 'info_generales',
            title: "I. Identity & Context",
            description: "Your structure's foundations at a glance.",
            questions: [
                { id: 'q1', text: "Identity, History & Stats (Name, Legal, Date, Location, Key milestones, Size)" },
            ]
        },
        {
            id: 'analyse_marche',
            title: "II. Market & Positioning",
            description: "Your playing field and assets.",
            questions: [
                { id: 'q1', text: "Market Context & Competition (Target, Trends, Direct/Indirect competitors)" },
                { id: 'q2', text: "Strategic Positioning & SWOT (Unique Advantage, Strengths, Weaknesses, Opportunities)" },
            ]
        },
        {
            id: 'produits_services',
            title: "III. The Offer",
            description: "What you sell and at what price.",
            questions: [
                { id: 'q1', text: "Offer & Pricing (Flagship products, USP, Benefits, Pricing strategy)" },
            ]
        },
        {
            id: 'strategie_marque',
            title: "IV. Brand Strategy (Heart of the Brand Book)",
            description: "Your brand's soul and personality.",
            questions: [
                { id: 'q1', text: "Brand DNA (Mission, Vision, Values, Promise)" },
                { id: 'q2_identity', text: "Identity (Name, Age Range, Gender, Family Status)", subSection: "Persona Portrait" },
                { id: 'q2_socio', text: "Socio-Pro Profile (Occupation, Income Level, Education)", subSection: "Persona Portrait" },
                { id: 'q2_psycho', text: "Psychology (Interests, Hobbies, Goals)", subSection: "Persona Portrait" },
                { id: 'q2_pains', text: "Challenges & Choices (Pain Points, Decision Factors)", subSection: "Persona Portrait" },
                { id: 'q2_channels', text: "Preferred Channels", subSection: "Persona Portrait" },
                { id: 'q3', text: "Image representing the Persona (Optional)", type: 'file', accept: 'image/*', subSection: "Persona Portrait" },
                { id: 'q4', text: "Personality & Storytelling (Tone, Archetype, Founding story)" },
            ]
        },
        {
            id: 'clients_relations',
            title: "V. Social Proof",
            description: "Current customers and their satisfaction.",
            questions: [
                { id: 'q1', text: "Clients & Testimonials (Current profile, Key references, Feedback)" },
            ]
        },
        {
            id: 'objectifs_strategiques',
            title: "VI. Direction & Ambitions",
            description: "Where you want to go.",
            questions: [
                { id: 'q1', text: "Strategic Objectives (Short, Medium, and Long term)" },
            ]
        },
        {
            id: 'communication_anterieures',
            title: "VII. Communication Audit",
            description: "Current status and lessons learned.",
            questions: [
                { id: 'q1', text: "Comms & Digital Review (Successes, Failures, Website, Social links)" },
            ]
        },
        {
            id: 'ressources_contraintes',
            title: "VIII. Project Framework",
            description: "Resources and boundaries.",
            questions: [
                { id: 'q1_year', text: "Target Year" },
                { id: 'q1_budget', text: "Allocated Budget" },
                { id: 'q1_messages', text: "Mandatory Key Messages" },
                { id: 'q1_forbidden', text: "Don'ts (What to never do/say)" },
                { id: 'q1_legal', text: "Legal Constraints & Mandatory Disclaimers" },
            ]
        },
        {
            id: 'elements_visuels',
            title: "IX. Visual Identity",
            description: "Your brand's image.",
            questions: [
                { id: 'q2', text: "Logo File", type: 'file', accept: '.svg,image/*', subSection: "Logotype" },
                { id: 'q2_rules', text: "Logo Usage Rules (Do's & Don'ts, variations, clear space)", subSection: "Logotype" },
                { id: 'q1_typo', text: "Typography (Primary, secondary fonts, hierarchy)" },
                { id: 'q1_photo', text: "Photographic Style (Mood, filters, subject types)" },
                { id: 'q3', text: "Graphic Charter File", type: 'file', accept: '.pdf,image/*,.ai,.eps,.svg' },
                { id: 'q4', text: "Color Palette", type: 'color' },
                { id: 'q5', text: "Moodboard or inspiration", type: 'file', accept: '.pdf,image/*' }
            ]
        }
    ],
    ar: [
        {
            id: 'info_generales',
            title: "I. الهوية والسياق",
            description: "أسس مؤسستك في لمحة.",
            questions: [
                { id: 'q1', text: "الهوية والتاريخ والأرقام (الاسم، القانوني، التاريخ، الموقع، المحطات الرئيسية، الحجم)" },
            ]
        },
        {
            id: 'analyse_marche',
            title: "II. السوق والتموضع",
            description: "ساحة اللعب وميزاتك.",
            questions: [
                { id: 'q1', text: "سياق السوق والمنافسة (الهدف، الاتجاهات، المنافسون المباشرون/غير المباشرين)" },
                { id: 'q2', text: "التموضع الاستراتيجي و SWOT (الميزة الفريدة، نقاط القوة، الضعف، الفرص)" },
            ]
        },
        {
            id: 'produits_services',
            title: "III. العرض",
            description: "ما تبيعه وبأي سعر.",
            questions: [
                { id: 'q1', text: "العرض والتسعير (المنتجات الرائدة، USP، الفوائد، استراتيجية التسعير)" },
            ]
        },
        {
            id: 'strategie_marque',
            title: "IV. استراتيجية العلامة التجارية (قلب الكتاب)",
            description: "روح وشخصية علامتك التجارية.",
            questions: [
                { id: 'q1', text: "الحمض النووي للعلامة (المهمة، الرؤية، القيم، الوعد)" },
                { id: 'q2_identity', text: "الهوية (الاسم، العمر، الجنس، الحالة العائلية)", subSection: "ملف الشخصية (Persona)" },
                { id: 'q2_socio', text: "الملف المهني والاجتماعي (المهنة، الدخل، التعليم)", subSection: "ملف الشخصية (Persona)" },
                { id: 'q2_psycho', text: "علم النفس (الاهتمامات، الهوايات، الأهداف)", subSection: "ملف الشخصية (Persona)" },
                { id: 'q2_pains', text: "التحديات والقرارات (نقاط الألم، عوامل القرار)", subSection: "ملف الشخصية (Persona)" },
                { id: 'q2_channels', text: "القنوات المفضلة", subSection: "ملف الشخصية (Persona)" },
                { id: 'q3', text: "صورة تمثل العميل المثالي (اختياري)", type: 'file', accept: 'image/*', subSection: "ملف الشخصية (Persona)" },
                { id: 'q4', text: "الشخصية وسرد القصص (النبرة، النموذج الأصلي، قصة التأسيس)" },
            ]
        },
        {
            id: 'clients_relations',
            title: "V. الدليل الاجتماعي",
            description: "عملاؤك الحاليون ورضاهم.",
            questions: [
                { id: 'q1', text: "العملاء والشهادات (الملف الشخصي الحالي، المراجع الرئيسية، الملاحظات)" },
            ]
        },
        {
            id: 'objectifs_strategiques',
            title: "VI. الاتجاه والطموحات",
            description: "إلى أين تريد أن تذهب.",
            questions: [
                { id: 'q1', text: "الأهداف الاستراتيجية (قصيرة، متوسطة، وطويلة المدى)" },
            ]
        },
        {
            id: 'communication_anterieures',
            title: "VII. تدقيق الاتصال",
            description: "الوضع الحالي والدروس المستفادة.",
            questions: [
                { id: 'q1', text: "مراجعة الاتصال والرقمية (النجاحات، الإخفاقات، الموقع الإلكتروني، الروابط)" },
            ]
        },
        {
            id: 'ressources_contraintes',
            title: "VIII. إطار المشروع",
            description: "الموارد والحدود.",
            questions: [
                { id: 'q1_year', text: "السنة المعنية" },
                { id: 'q1_budget', text: "الميزانية المخصصة" },
                { id: 'q1_messages', text: "الرسائل الرئيسية الإلزامية" },
                { id: 'q1_forbidden', text: "المحظورات (ما لا يجب فعله/قوله أبدًا)" },
                { id: 'q1_legal', text: "القيود القانونية وإخلاء المسؤولية الإلزامي" },
            ]
        },
        {
            id: 'elements_visuels',
            title: "IX. الهوية البصرية",
            description: "صورة علامتك التجارية.",
            questions: [
                { id: 'q2', text: "ملف الشعار", type: 'file', accept: '.svg,image/*', subSection: "Logotype" },
                { id: 'q2_rules', text: "قواعد استخدام الشعار (المسموح والممنوع، المتغيرات، مساحة الأمان)", subSection: "Logotype" },
                { id: 'q1_typo', text: "الخطوط والطباعة (الخطوط الرئيسية، الثانوية، التسلسل الهرمي)" },
                { id: 'q1_photo', text: "النمط الفوتوغرافي (المزاج، الفلاتر، نوع المواضيع)" },
                { id: 'q3', text: "ملف الميثاق الرسومي", type: 'file', accept: '.pdf,image/*,.ai,.eps,.svg' },
                { id: 'q4', text: "لوحة الألوان", type: 'color' },
                { id: 'q5', text: "لوحة الإلهام أو أمثلة", type: 'file', accept: '.pdf,image/*' }
            ]
        }
    ]
};
