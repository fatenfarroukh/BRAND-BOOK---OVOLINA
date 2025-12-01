
import { GoogleGenAI } from "@google/genai";
import type { Answers, Language, ColorEntry, FileDetail, Question } from '../types';
import { localizedBrandBookStructure } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const formatAnswersForPrompt = (answers: Answers, language: Language): string => {
    let formattedString = "";
    const brandBookStructure = localizedBrandBookStructure[language];
    brandBookStructure.forEach(section => {
        formattedString += `## ${section.title}\n\n`;
        const sectionAnswers = answers[section.id];
        if (sectionAnswers) {
            section.questions.forEach(question => {
                const answer = sectionAnswers[question.id];
                if (answer) {
                    formattedString += `### ${question.text}\n`;
                    if (typeof answer === 'string') {
                        formattedString += `${answer}\n\n`;
                    } else if (Array.isArray(answer)) {
                        // Handle array of colors or files
                        if (answer.length > 0) {
                            if ('hex' in answer[0]) {
                                // ColorEntry[]
                                const colorAnswer = answer as ColorEntry[];
                                const colorLines = colorAnswer.map(c => `- ${c.hex}: ${c.meaning}`).join('\n');
                                formattedString += `${colorLines}\n\n`;
                            } else if ('name' in answer[0]) {
                                // FileDetail[]
                                const files = answer as FileDetail[];
                                const names = files.map(f => f.name).join(', ');
                                formattedString += `Files provided: ${names}\n\n`;
                            }
                        }
                    } else if (typeof answer === 'object' && 'name' in answer) {
                        // Single FileDetail
                        formattedString += `File provided: ${(answer as FileDetail).name}\n\n`;
                    }
                }
            });
        }
    });
    return formattedString;
};

const getLocalizedPrompt = (brandName: string, formattedAnswers: string, language: Language): string => {
    const prompts: Record<Language, string> = {
        fr: `
            Vous êtes un stratège de marque et un rédacteur de classe mondiale. Votre tâche est de synthétiser les notes brutes suivantes d'un utilisateur en un document Business Brand Book soigné, professionnel et complet pour une marque spécifique : **${brandName}**.

            L'utilisateur a fourni des informations générales sur sa société mère et ses différentes catégories de produits, mais ce Brand Book doit être entièrement axé sur la seule marque spécifiée ci-dessus. Le document final doit être rédigé exclusivement en **français**.

            Instructions :
            1. Le sujet principal de ce document est la marque **${brandName}**. Tout le contenu doit être formulé du point de vue de cette marque.
            2. Utilisez les informations générales sur l'entreprise (informations légales, historique, analyse de marché) comme contexte de base, mais reliez-les toujours à la manière dont elles soutiennent ou affectent **${brandName}**.
            3. Structurez le résultat de manière claire, en utilisant les titres de section originaux comme titres principaux.
            4. La section "IV. Éléments de stratégie de marque" doit être entièrement consacrée à **${brandName}** (sa mission, sa vision, ses valeurs, sa persona, etc.), même si certains de ces éléments sont partagés avec la société mère. Indiquez clairement que ceci concerne la marque **${brandName}**.
            5. Pour toutes les autres sections, transformez les notes de l'utilisateur en paragraphes bien écrits et cohérents, pertinents pour **${brandName}**.
            6. Maintenez un ton professionnel, confiant et inspirant tout au long du document.
            7. Ne vous contentez pas de lister les réponses ; intégrez-les dans un récit convaincant qui raconte l'histoire de la marque **${brandName}**.
            8. Formatez le résultat en utilisant Markdown pour des titres, des listes et des mises en évidence claires.
            9. Le résultat final doit être un document de Brand Book complet et prêt à l'emploi pour **${brandName}**, basé *uniquement* sur les informations fournies.

            Voici les données brutes de l'utilisateur :
            ---
            ${formattedAnswers}
            ---

            Maintenant, générez le Business Brand Book complet pour la marque : **${brandName}**.
        `,
        en: `
            You are a world-class brand strategist and copywriter. Your task is to synthesize the following raw notes from a user into a polished, professional, and comprehensive Business Brand Book document for a specific brand: **${brandName}**.

            The user has provided general information about their parent company and its various product categories, but this brand book must be sharply focused on the single brand specified above. The final document must be written exclusively in **English**.

            Instructions:
            1. The primary subject of this document is the brand **${brandName}**. All content should be framed from this brand's perspective.
            2. Use the general company information (legal info, history, market analysis) as the foundational context, but always relate it back to how it supports or affects **${brandName}**.
            3. Structure the output clearly, using the original section titles as main headings.
            4. The section "IV. Brand Strategy Elements" must be entirely dedicated to **${brandName}** (its mission, vision, values, persona, etc.), even if some of these elements are shared with the parent company. Clearly state this is for the brand **${brandName}**.
            5. For all other sections, transform the user's notes into well-written, coherent paragraphs that are relevant to **${brandName}**.
            6. Maintain a professional, confident, and inspiring tone throughout the document.
            7. Do not just list the answers; weave them into a compelling narrative that tells the story of the brand **${brandName}**.
            8. Format the output using Markdown for clear headings, lists, and emphasis.
            9. The final output should be a complete, ready-to-use brand book document for **${brandName}**, based *only* on the provided information.

            Here is the user's raw data:
            ---
            ${formattedAnswers}
            ---

            Now, generate the complete Business Brand Book for the brand: **${brandName}**.
        `,
        ar: `
            أنت استراتيجي علامات تجارية وكاتب إعلانات عالمي المستوى. مهمتك هي تجميع الملاحظات الأولية التالية من مستخدم في وثيقة كتاب علامة تجارية للأعمال (Business Brand Book) مصقولة واحترافية وشاملة لعلامة تجارية معينة: **${brandName}**.

            قدم المستخدم معلومات عامة عن شركته الأم وفئات منتجاتها المختلفة، ولكن يجب أن يركز كتاب العلامة التجارية هذا بشكل حاد على العلامة التجارية المحددة أعلاه فقط. يجب كتابة المستند النهائي حصريًا باللغة **العربية**.

            التعليمات:
            1. الموضوع الرئيسي لهذه الوثيقة هو العلامة التجارية **${brandName}**. يجب تأطير كل المحتوى من منظور هذه العلامة التجارية.
            2. استخدم المعلومات العامة عن الشركة (المعلومات القانونية، التاريخ، تحليل السوق) ك سياق أساسي، ولكن اربطها دائمًا بكيفية دعمها أو تأثيرها على **${brandName}**.
            3. قم بهيكلة المخرجات بوضوح، باستخدام عناوين الأقسام الأصلية كعناوين رئيسية.
            4. يجب أن يكون قسم "IV. عناصر استراتيجية العلامة التجارية" مخصصًا بالكامل لـ **${brandName}** (مهمتها، رؤيتها، قيمها، شخصيتها، إلخ)، حتى لو تمت مشاركة بعض هذه العناصر مع الشركة الأم. اذكر بوضوح أن هذا مخصص للعلامة التجارية **${brandName}**.
            5. بالنسبة لجميع الأقسام الأخرى، قم بتحويل ملاحظات المستخدم إلى فقرات متماسكة ومكتوبة جيدًا وذات صلة بـ **${brandName}**.
            6. حافظ على نبرة احترافية وواثقة وملهمة في جميع أنحاء الوثيقة.
            7. لا تكتفِ بسرد الإجابات؛ بل قم بنسجها في سرد مقنع يروي قصة العلامة التجارية **${brandName}**.
            8. قم بتنسيق المخرجات باستخدام Markdown للعناوين والقوائم والتأكيدات الواضحة.
            9. يجب أن يكون الناتج النهائي وثيقة كتاب علامة تجارية كاملة وجاهزة للاستخدام لـ **${brandName}**، بناءً على المعلومات المقدمة *فقط*.

            إليك البيانات الأولية للمستخدم:
            ---
            ${formattedAnswers}
            ---

            الآن، قم بإنشاء كتاب العلامة التجارية الكامل للأعمال للعلامة التجارية: **${brandName}**.
        `
    };
    return prompts[language];
}


export const generateBrandBook = async (answers: Answers, brandName: string, language: Language): Promise<string> => {
    const formattedAnswers = formatAnswersForPrompt(answers, language);
    const prompt = getLocalizedPrompt(brandName, formattedAnswers, language);

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
        });
        
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate brand book. Please check your API key and try again.");
    }
};

export const generateSingleAnswer = async (
    question: Question, 
    allAnswers: Answers, 
    brandName: string, 
    language: Language
): Promise<string> => {
    const formattedContext = formatAnswersForPrompt(allAnswers, language);
    
    const prompts: Record<Language, string> = {
        fr: `
            Vous êtes un consultant expert en stratégie de marque.
            Votre tâche : Rédiger une réponse concise, professionnelle et pertinente pour le champ suivant du Brand Book de la marque "**${brandName}**".

            Question/Champ à remplir : "${question.text}"
            
            Contexte déjà fourni par l'utilisateur (utilisez-le pour être cohérent, mais ne répétez pas tout) :
            ${formattedContext}

            Instructions :
            - Répondez UNIQUEMENT au champ demandé.
            - Soyez direct, créatif et stratégique.
            - Pas de markdown complexe (titres, etc.), juste du texte brut prêt à être inséré dans un formulaire.
        `,
        en: `
            You are an expert brand strategy consultant.
            Your task: Write a concise, professional, and relevant answer for the following field in the Brand Book for the brand "**${brandName}**".

            Question/Field to fill: "${question.text}"
            
            Context already provided by the user (use this for consistency, but do not repeat everything):
            ${formattedContext}

            Instructions:
            - Answer ONLY the requested field.
            - Be direct, creative, and strategic.
            - No complex markdown (headers, etc.), just plain text ready for a form input.
        `,
        ar: `
            أنت مستشار خبير في استراتيجية العلامة التجارية.
            مهمتك: كتابة إجابة موجزة واحترافية وذات صلة للحقل التالي في كتاب العلامة التجارية للعلامة التجارية "**${brandName}**".

            السؤال/الحقل المطلوب ملؤه: "${question.text}"
            
            السياق المقدم بالفعل من قبل المستخدم (استخدمه للاتساق، ولكن لا تكرر كل شيء):
            ${formattedContext}

            التعليمات:
            - أجب فقط عن الحقل المطلوب.
            - كن مباشرًا ومبدعًا واستراتيجيًا.
            - لا تستخدم تنسيق ماركداون معقد (عناوين، إلخ)، فقط نص عادي جاهز للإدخال في نموذج.
        `
    };

    const prompt = prompts[language];

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating single answer:", error);
        throw new Error("Failed to generate answer.");
    }
};

export const generateDraft = async (brandName: string, language: Language): Promise<Answers> => {
    const brandBookStructure = localizedBrandBookStructure[language];
    
    // Construct a simplified skeleton of the questions we want to auto-fill (exclude files and colors)
    const skeleton: any = {};
    brandBookStructure.forEach(section => {
        const questions: any = {};
        let hasTextQuestion = false;
        section.questions.forEach(q => {
            if (!q.type || q.type === 'textarea') {
                questions[q.id] = q.text;
                hasTextQuestion = true;
            }
        });
        if (hasTextQuestion) {
            skeleton[section.id] = questions;
        }
    });

    const prompts: Record<Language, string> = {
        fr: `
            Vous êtes un stratège de marque. Je vais vous donner un nom de marque et une structure de questions.
            Votre tâche est d'imaginer une marque fictive mais réaliste et professionnelle avec ce nom, et de remplir les réponses.
            
            Nom de la marque : ${brandName}
            
            Voici la structure JSON des questions à remplir :
            ${JSON.stringify(skeleton, null, 2)}
            
            Retournez UNIQUEMENT un objet JSON valide qui correspond à cette structure, avec les réponses remplies.
            Les réponses doivent être concises (2-3 phrases max), percutantes et professionnelles.
        `,
        en: `
            You are a brand strategist. I will give you a brand name and a structure of questions.
            Your task is to imagine a fictional but realistic and professional brand with this name, and fill in the answers.
            
            Brand Name: ${brandName}
            
            Here is the JSON structure of questions to fill:
            ${JSON.stringify(skeleton, null, 2)}
            
            Return ONLY a valid JSON object matching this structure, with the answers filled in.
            Answers should be concise (2-3 sentences max), punchy, and professional.
        `,
        ar: `
            أنت استراتيجي علامة تجارية. سأعطيك اسم علامة تجارية وهيكل أسئلة.
            مهمتك هي تخيل علامة تجارية خيالية ولكنها واقعية ومحترفة بهذا الاسم، وملء الإجابات.
            
            اسم العلامة التجارية: ${brandName}
            
            إليك هيكل الأسئلة JSON المطلوب ملؤه:
            ${JSON.stringify(skeleton, null, 2)}
            
            أرجع فقط كائن JSON صالح يطابق هذا الهيكل، مع ملء الإجابات.
            يجب أن تكون الإجابات موجزة (2-3 جمل كحد أقصى)، قوية واحترافية.
        `
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompts[language],
            config: {
                responseMimeType: 'application/json'
            }
        });
        
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error generating draft:", error);
        throw new Error("Failed to generate draft.");
    }
};
