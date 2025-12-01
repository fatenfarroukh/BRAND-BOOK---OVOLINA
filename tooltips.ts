
import type { Language } from './types';

type TooltipData = Record<string, Record<string, string>>;

export const tooltips: Record<Language, TooltipData> = {
  fr: {
    info_generales: {
      q1: "Rassemblez ici les fondamentaux : Nom légal, date de création, ville du siège, bref historique des moments clés et taille de l'équipe.",
    },
    analyse_marche: {
        q1: "Décrivez votre marché (taille, tendances), qui vous visez, et listez vos principaux concurrents.",
        q2: "Pourquoi vous et pas eux ? Détaillez votre avantage unique et faites une synthèse SWOT (Forces/Faiblesses/Opportunités/Menaces).",
    },
    produits_services: {
        q1: "Présentez vos produits/services clés, ce qui les rend uniques (USP) et votre positionnement prix (Premium, Low-cost...).",
    },
    strategie_marque: {
        q1: "Le cœur du sujet : Pourquoi existez-vous (Mission) ? Où allez-vous (Vision) ? Quelles sont vos Valeurs et votre Promesse client ?",
        q2_identity: "Donnez un Nom fictif (ex: Julie), son Âge, son Genre et sa Situation (ex: Mariée, 2 enfants).",
        q2_socio: "Que fait-il/elle dans la vie ? Quel est son métier, son niveau d'études et son niveau de revenus ?",
        q2_psycho: "Qu'est-ce qui l'anime ? Listez ses centres d'intérêt, ses hobbies et ses objectifs personnels ou pro.",
        q2_pains: "De quoi souffre-t-il/elle ? (Pain Points). Quels critères utilise-t-il/elle pour décider d'acheter ?",
        q2_channels: "Sur quels canaux peut-on le/la toucher ? (Instagram, LinkedIn, Email, Événements physiques...)",
        q3: "Téléchargez une photo qui représente votre cœur de cible.",
        q4: "Si votre marque était une personne : Quel est son ton ? Son caractère ? Racontez aussi votre histoire fondatrice.",
    },
    clients_relations: {
        q1: "Qui sont vos clients actuels ? Citez des références prestigieuses ou des témoignages marquants.",
    },
    objectifs_strategiques: {
        q1: "Vos ambitions chiffrées ou d'image à 1 an, 3 ans et 10 ans.",
    },
    communication_anterieures: {
        q1: "Qu'est-ce qui a marché ou échoué par le passé ? Listez vos liens actuels (Site, Réseaux sociaux).",
    },
    ressources_contraintes: {
        q1_year: "Pour quelle année fiscale ou civile ce Brand Book est-il valide ?",
        q1_budget: "Quelle est l'enveloppe budgétaire globale pour ce projet ou cette année ?",
        q1_messages: "Quels sont les points non-négociables à communiquer ?",
        q1_forbidden: "Erreurs fatales à éviter absolument (ton, images, sujets).",
        q1_legal: "Mentions légales, copyrights, normes spécifiques à respecter.",
    },
    elements_visuels: {
        q1_logo: "Précisez comment le logo doit (ou ne doit pas) être utilisé.",
        q1_typo: "Quelles polices utilisez-vous pour les titres, les sous-titres et le corps de texte ?",
        q1_photo: "Décrivez l'ambiance visuelle de vos images (ex: lumineux, authentique, noir & blanc).",
        q4: "Associez vos couleurs principales à des émotions.",
    }
  },
  en: {
    info_generales: {
        q1: "Gather the basics here: Legal name, founding date, HQ city, brief history of key moments, and team size.",
    },
    analyse_marche: {
        q1: "Describe your market (size, trends), who you target, and list your main competitors.",
        q2: "Why you and not them? Detail your unique advantage and summarize SWOT (Strengths/Weaknesses/Opportunities/Threats).",
    },
    produits_services: {
        q1: "Present your key products/services, what makes them unique (USP), and your price positioning (Premium, Low-cost...).",
    },
    strategie_marque: {
        q1: "The core: Why do you exist (Mission)? Where are you going (Vision)? What are your Values and Promise?",
        q2_identity: "Give a fictional Name (e.g., John), Age, Gender, and Family Status (e.g., Single, Parent).",
        q2_socio: "What do they do? Occupation, Income Level, and Education background.",
        q2_psycho: "What drives them? List their Interests, Hobbies, and personal/professional Goals.",
        q2_pains: "What keeps them up at night? (Pain Points). What factors influence their buying decisions?",
        q2_channels: "Where can you reach them? (Instagram, LinkedIn, Email, Offline events...)",
        q3: "Upload a photo representing your core target.",
        q4: "If your brand were a person: What is its tone? Character? Also tell your founding story.",
    },
    clients_relations: {
        q1: "Who are your current customers? Mention prestigious references or key testimonials.",
    },
    objectifs_strategiques: {
        q1: "Your numeric or image ambitions for 1 year, 3 years, and 10 years.",
    },
    communication_anterieures: {
        q1: "What worked or failed in the past? List your current links (Website, Social Media).",
    },
    ressources_contraintes: {
        q1_year: "For which fiscal or calendar year is this Brand Book valid?",
        q1_budget: "What is the global budget allocated for this project or year?",
        q1_messages: "What are the non-negotiable points to communicate?",
        q1_forbidden: "Fatal errors to absolutely avoid (tone, images, topics).",
        q1_legal: "Legal disclaimers, copyrights, specific standards to respect.",
    },
    elements_visuels: {
        q1_logo: "Specify how the logo should (or should not) be used.",
        q1_typo: "Which fonts do you use for headings, subheadings, and body text?",
        q1_photo: "Describe the visual mood of your images (e.g., bright, authentic, black & white).",
        q4: "Associate your main colors with emotions.",
    }
  },
  ar: {
    info_generales: {
        q1: "اجمع الأساسيات هنا: الاسم القانوني، تاريخ التأسيس، مدينة المقر، تاريخ موجز للمحطات الرئيسية، وحجم الفريق.",
    },
    analyse_marche: {
        q1: "صف سوقك (الحجم، الاتجاهات)، من تستهدف، واذكر منافسيك الرئيسيين.",
        q2: "لماذا أنت وليس هم؟ فصل ميزتك الفريدة ولخص SWOT (نقاط القوة/الضعف/الفرص/التهديدات).",
    },
    produits_services: {
        q1: "اعرض منتجاتك/خدماتك الرئيسية، ما يجعلها فريدة (USP)، وتموضعك السعري (فاخر، منخفض التكلفة...).",
    },
    strategie_marque: {
        q1: "الجوهر: لماذا أنتم موجودون (المهمة)؟ إلى أين تتجهون (الرؤية)؟ ما هي قيمكم ووعدكم؟",
        q2_identity: "أعط اسمًا خياليًا (مثل: أحمد)، العمر، الجنس، والحالة العائلية.",
        q2_socio: "ماذا يعملون؟ المهنة، مستوى الدخل، والخلفية التعليمية.",
        q2_psycho: "ما الذي يحركهم؟ اذكر اهتماماتهم، هواياتهم، وأهدافهم.",
        q2_pains: "ما هي مشاكلهم؟ (نقاط الألم). ما هي العوامل التي تؤثر على قرارات الشراء لديهم؟",
        q2_channels: "أين يمكن الوصول إليهم؟ (انستجرام، لينكد إن، البريد الإلكتروني، الفعاليات...)",
        q3: "قم بتحميل صورة تمثل هدفك الأساسي.",
        q4: "إذا كانت علامتك التجارية شخصًا: ما هي نبرتها؟ شخصيتها؟ احكِ أيضًا قصة التأسيس.",
    },
    clients_relations: {
        q1: "من هم عملاؤك الحاليون؟ اذكر مراجع مرموقة أو شهادات رئيسية.",
    },
    objectifs_strategiques: {
        q1: "طموحاتك الرقمية أو المتعلقة بالصورة لعام واحد، 3 سنوات، و 10 سنوات.",
    },
    communication_anterieures: {
        q1: "ما الذي نجح أو فشل في الماضي؟ اذكر روابطك الحالية (الموقع الإلكتروني، وسائل التواصل الاجتماعي).",
    },
    ressources_contraintes: {
        q1_year: "ما هي السنة المالية أو التقويمية التي يسري عليها هذا الكتاب؟",
        q1_budget: "ما هي الميزانية الإجمالية المخصصة لهذا المشروع أو السنة؟",
        q1_messages: "ما هي النقاط غير القابلة للتفاوض التي يجب إيصالها؟",
        q1_forbidden: "أخطاء فادحة يجب تجنبها تمامًا (النبرة، الصور، المواضيع).",
        q1_legal: "إخلاء المسؤولية القانونية، حقوق النشر، المعايير المحددة التي يجب احترامها.",
    },
    elements_visuels: {
        q1_logo: "حدد كيف يجب (أو لا يجب) استخدام الشعار.",
        q1_typo: "ما هي الخطوط التي تستخدمها للعناوين والعناوين الفرعية والنص الأساسي؟",
        q1_photo: "صف المزاج البصري لصورك (مثال: مشرق، أصلي، أبيض وأسود).",
        q4: "اربط ألوانك الرئيسية بالعواطف.",
    }
  }
};
