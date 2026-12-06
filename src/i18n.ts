import type { LanguageCode } from './types';

export interface Translations {
  brandName: string;
  navLiveScanner: string;
  navInspector: string;
  navCompare: string;
  navAssistant: string;
  primaryScanCta: string;
  scanningLabel: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubline: string;
  sourceCamera: string;
  sourceUpload: string;
  sourceSamples: string;
  autoScanOn: string;
  autoScanOff: string;
  startCamera: string;
  stopCamera: string;
  flipCamera: string;
  freezeFrame: string;
  resumeFrame: string;
  uploadPrompt: string;
  uploadHint: string;
  cameraUnavailable: string;
  cameraPermissionDenied: string;
  detectObjectsNow: string;
  overlayBoxes: string;
  overlayOcr: string;
  detectedItemsTitle: string;
  noObjectsYet: string;
  noObjectsHint: string;
  clickBoxHint: string;
  confidenceLabel: string;
  addToCompare: string;
  addedToCompare: string;
  removeFromCompare: string;
  tabInspect: string;
  tabCompare: string;
  tabAssistant: string;
  tabOcr: string;
  inspectEmptyTitle: string;
  inspectEmptyBody: string;
  inspectingLoading: string;
  estimatedPriceTitle: string;
  marketTierLabel: string;
  specificationsTitle: string;
  visibleTextTitle: string;
  careTipsTitle: string;
  alternativesTitle: string;
  readAloud: string;
  stopSpeaking: string;
  compareTitle: string;
  compareEmptyTitle: string;
  compareEmptyBody: string;
  compareRunBtn: string;
  compareRunning: string;
  compareClearBtn: string;
  compareBestValue: string;
  compareHighestUtility: string;
  compareStandout: string;
  compareRecommendation: string;
  assistantTitle: string;
  assistantGreeting: string;
  assistantPlaceholder: string;
  assistantSend: string;
  voiceListen: string;
  voiceListening: string;
  voiceAutoSpeak: string;
  voiceUnsupported: string;
  ocrEmptyTitle: string;
  ocrEmptyBody: string;
  ocrCopy: string;
  ocrCopied: string;
  sceneOverviewLabel: string;
  quickPrompts: string[];
  errorPrefix: string;
  categoryFocusLabel: string;
  kindObject: string;
  kindHuman: string;
  itemsSuffix: string;
  itemSuffix: string;
  categories: Array<{ id: string; label: string }>;
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    brandName: 'OptiScan Vision',
    navLiveScanner: 'Live Viewport',
    navInspector: 'Object Inspector',
    navCompare: 'Compare',
    navAssistant: 'AI Assistant',
    primaryScanCta: 'Scan Frame',
    scanningLabel: 'Scanning...',
    heroEyebrow: 'Objects & Humans Detection · OCR · Multilingual Intelligence',
    heroHeadline: 'Point your camera at any object or person. Click to inspect.',
    heroSubline:
      'Real-time detection strictly focused on physical objects and humans across electronics, food, furniture, vehicles, plants, and apparel with specs, pricing, and voice Q&A.',
    sourceCamera: 'Live Camera',
    sourceUpload: 'Upload Image',
    sourceSamples: 'Test Scenes',
    autoScanOn: 'Auto-Scan: On',
    autoScanOff: 'Auto-Scan: Off',
    startCamera: 'Enable Camera',
    stopCamera: 'Stop Camera',
    flipCamera: 'Switch Lens',
    freezeFrame: 'Freeze Frame',
    resumeFrame: 'Resume Feed',
    uploadPrompt: 'Choose a photo or drop an image here',
    uploadHint: 'Supports JPG, PNG, and WebP frames',
    cameraUnavailable: 'Camera access is unavailable in this browser context.',
    cameraPermissionDenied: 'Camera permission was declined. You can upload an image or test the curated scenes below.',
    detectObjectsNow: 'Detect Objects & Humans',
    overlayBoxes: 'Bounding Boxes',
    overlayOcr: 'OCR Text',
    detectedItemsTitle: 'Detected Objects & Humans',
    noObjectsYet: 'No scan run on this frame yet',
    noObjectsHint: 'Click "Scan Frame" or enable Auto-Scan to identify every object and person in view.',
    clickBoxHint: 'Click any bounding box on the image or choose an item below to inspect details and pricing.',
    confidenceLabel: 'Match',
    addToCompare: 'Compare',
    addedToCompare: 'In Compare',
    removeFromCompare: 'Remove',
    tabInspect: 'Inspector',
    tabCompare: 'Compare',
    tabAssistant: 'Voice & Chat',
    tabOcr: 'OCR Text',
    inspectEmptyTitle: 'Select a detected object or person',
    inspectEmptyBody: 'Click any highlighted bounding box in the viewport to generate structured details, attributes, estimated price, and practical notes.',
    inspectingLoading: 'Analyzing selection...',
    estimatedPriceTitle: 'Estimated Retail Price',
    marketTierLabel: 'Market Tier',
    specificationsTitle: 'Specifications & Attributes',
    visibleTextTitle: 'Extracted Text (OCR)',
    careTipsTitle: 'Practical Usage & Care',
    alternativesTitle: 'Comparable Alternatives',
    readAloud: 'Speak Summary',
    stopSpeaking: 'Stop Audio',
    compareTitle: 'Side-by-Side Comparison',
    compareEmptyTitle: 'Select 2 to 4 items to compare',
    compareEmptyBody: 'Use the Compare button on detected items across one or multiple scans to build a structured comparison matrix.',
    compareRunBtn: 'Run AI Comparison',
    compareRunning: 'Comparing items...',
    compareClearBtn: 'Clear Selection',
    compareBestValue: 'Best Value',
    compareHighestUtility: 'Highest Utility',
    compareStandout: 'Standout Feature',
    compareRecommendation: 'Recommendation',
    assistantTitle: 'Visual AI & Voice Assistant',
    assistantGreeting: 'Ask anything about the scene, visible text, or the item you selected. You can type or speak in English, French, or Arabic.',
    assistantPlaceholder: 'Ask about specs, price, attire, or maintenance...',
    assistantSend: 'Send',
    voiceListen: 'Voice Input',
    voiceListening: 'Listening...',
    voiceAutoSpeak: 'Read Replies',
    voiceUnsupported: 'Voice recognition is not supported in this browser.',
    ocrEmptyTitle: 'No readable text extracted yet',
    ocrEmptyBody: 'Scan a scene containing labels, screens, signs, or packaging to extract structured OCR text.',
    ocrCopy: 'Copy Text',
    ocrCopied: 'Copied',
    sceneOverviewLabel: 'Scene Context',
    quickPrompts: [
      'What is the most valuable item in this scene?',
      'Summarize all visible text and labels.',
      'Give buying advice for the selected object.',
    ],
    errorPrefix: 'Analysis failed:',
    categoryFocusLabel: 'Detect',
    kindObject: 'Object',
    kindHuman: 'Human',
    itemsSuffix: 'detected',
    itemSuffix: 'detected',
    categories: [
      { id: 'all', label: 'Objects & Humans' },
      { id: 'objects', label: 'Objects Only' },
      { id: 'human', label: 'Humans Only' },
      { id: 'electronics', label: 'Electronics' },
      { id: 'food', label: 'Food & Drink' },
      { id: 'furniture', label: 'Furniture' },
      { id: 'vehicles', label: 'Vehicles' },
      { id: 'plants', label: 'Plants' },
    ],
  },
  fr: {
    brandName: 'OptiScan Vision',
    navLiveScanner: 'Caméra Live',
    navInspector: 'Inspecteur',
    navCompare: 'Comparer',
    navAssistant: 'Assistant IA',
    primaryScanCta: 'Analyser l’image',
    scanningLabel: 'Analyse...',
    heroEyebrow: 'Détection Objets & Humains · OCR · Intelligence Multilingue',
    heroHeadline: 'Pointez votre caméra sur un objet ou une personne. Cliquez pour analyser.',
    heroSubline:
      'Détection en temps réel ciblée sur les objets physiques et les personnes (électronique, alimentation, mobilier, véhicules, plantes) avec fiches, prix et assistant vocal.',
    sourceCamera: 'Caméra Live',
    sourceUpload: 'Importer Photo',
    sourceSamples: 'Scènes Test',
    autoScanOn: 'Scan Auto : Activé',
    autoScanOff: 'Scan Auto : Désactivé',
    startCamera: 'Activer Caméra',
    stopCamera: 'Arrêter Caméra',
    flipCamera: 'Changer Caméra',
    freezeFrame: 'Figer l’image',
    resumeFrame: 'Reprendre Flux',
    uploadPrompt: 'Sélectionnez ou déposez une photo ici',
    uploadHint: 'Formats pris en charge : JPG, PNG et WebP',
    cameraUnavailable: 'L’accès caméra n’est pas disponible dans ce navigateur.',
    cameraPermissionDenied: 'Autorisation caméra refusée. Importez une photo ou utilisez les scènes de test.',
    detectObjectsNow: 'Détecter Objets & Humains',
    overlayBoxes: 'Cadres Détection',
    overlayOcr: 'Texte OCR',
    detectedItemsTitle: 'Objets & Humains Détectés',
    noObjectsYet: 'Aucune analyse sur cette image',
    noObjectsHint: 'Cliquez sur « Analyser l’image » ou activez le scan automatique pour identifier chaque objet et personne.',
    clickBoxHint: 'Cliquez sur un cadre dans l’image ou dans la liste pour afficher les spécifications et le prix.',
    confidenceLabel: 'Indice',
    addToCompare: 'Comparer',
    addedToCompare: 'Sélectionné',
    removeFromCompare: 'Retirer',
    tabInspect: 'Inspecteur',
    tabCompare: 'Comparer',
    tabAssistant: 'Voix & Chat',
    tabOcr: 'Texte OCR',
    inspectEmptyTitle: 'Sélectionnez un objet ou une personne',
    inspectEmptyBody: 'Cliquez sur un cadre dans la vue pour obtenir les détails structurés, attributs, prix estimé et conseils.',
    inspectingLoading: 'Analyse détaillée en cours...',
    estimatedPriceTitle: 'Prix Public Estimé',
    marketTierLabel: 'Gamme',
    specificationsTitle: 'Spécifications & Attributs',
    visibleTextTitle: 'Texte Extrait (OCR)',
    careTipsTitle: 'Conseils pratiques',
    alternativesTitle: 'Alternatives Comparables',
    readAloud: 'Lire à voix haute',
    stopSpeaking: 'Arrêter Audio',
    compareTitle: 'Comparaison Côte à Côte',
    compareEmptyTitle: 'Sélectionnez 2 à 4 éléments à comparer',
    compareEmptyBody: 'Utilisez le bouton Comparer sur les éléments détectés pour générer une matrice comparative structurée.',
    compareRunBtn: 'Lancer la Comparaison',
    compareRunning: 'Comparaison en cours...',
    compareClearBtn: 'Vider la sélection',
    compareBestValue: 'Meilleur Rapport Qualité/Prix',
    compareHighestUtility: 'Plus Grande Utilité',
    compareStandout: 'Point Fort',
    compareRecommendation: 'Recommandation',
    assistantTitle: 'Assistant IA Visuel & Vocal',
    assistantGreeting: 'Posez n’importe quelle question sur la scène, le texte visible ou l’élément sélectionné, par écrit ou à la voix.',
    assistantPlaceholder: 'Question sur les caractéristiques, le prix, l’entretien...',
    assistantSend: 'Envoyer',
    voiceListen: 'Dictée Vocale',
    voiceListening: 'Écoute...',
    voiceAutoSpeak: 'Lire Réponses',
    voiceUnsupported: 'La reconnaissance vocale n’est pas prise en charge par ce navigateur.',
    ocrEmptyTitle: 'Aucun texte lisible détecté',
    ocrEmptyBody: 'Analysez une image contenant des étiquettes, écrans ou panneaux pour extraire le texte OCR.',
    ocrCopy: 'Copier',
    ocrCopied: 'Copié',
    sceneOverviewLabel: 'Contexte de la scène',
    quickPrompts: [
      'Quel est l’objet le plus précieux dans cette scène ?',
      'Résume tout le texte visible sur l’image.',
      'Donne des conseils d’achat pour l’objet sélectionné.',
    ],
    errorPrefix: 'Erreur d’analyse :',
    categoryFocusLabel: 'Cible',
    kindObject: 'Objet',
    kindHuman: 'Humain',
    itemsSuffix: 'détectés',
    itemSuffix: 'détecté',
    categories: [
      { id: 'all', label: 'Objets & Humains' },
      { id: 'objects', label: 'Objets Uniquement' },
      { id: 'human', label: 'Humains Uniquement' },
      { id: 'electronics', label: 'Électronique' },
      { id: 'food', label: 'Alimentation' },
      { id: 'furniture', label: 'Mobilier' },
      { id: 'vehicles', label: 'Véhicules' },
      { id: 'plants', label: 'Plantes' },
    ],
  },
  ar: {
    brandName: 'OptiScan Vision',
    navLiveScanner: 'المعاينة المباشرة',
    navInspector: 'فاحص العناصر',
    navCompare: 'المقارنة',
    navAssistant: 'المساعد الذكي',
    primaryScanCta: 'مسح المشهد',
    scanningLabel: 'جارٍ التحليل...',
    heroEyebrow: 'كشف الأشياء والأشخاص فقط · قراءة النصوص OCR · دعم ثلاث لغات',
    heroHeadline: 'وجّه الكاميرا نحو أي غرض أو شخص واضغط عليه لمعرفة كل التفاصيل.',
    heroSubline:
      'اكتشاف فوري يقتصر على الأشياء المادية والأشخاص في الإلكترونيات والأطعمة والأثاث والمركبات والنباتات مع المواصفات والأسعار والمحادثة الصوتية.',
    sourceCamera: 'الكاميرا المباشرة',
    sourceUpload: 'رفع صورة',
    sourceSamples: 'مشاهد جاهزة',
    autoScanOn: 'المسح التلقائي: مفعل',
    autoScanOff: 'المسح التلقائي: متوقف',
    startCamera: 'تشغيل الكاميرا',
    stopCamera: 'إيقاف الكاميرا',
    flipCamera: 'تبديل العدسة',
    freezeFrame: 'تجميد الإطار',
    resumeFrame: 'استئناف البث',
    uploadPrompt: 'اختر صورة أو اسحبها إلى هنا',
    uploadHint: 'يدعم صيغ JPG و PNG و WebP',
    cameraUnavailable: 'الكاميرا غير متاحة في هذا المتصفح.',
    cameraPermissionDenied: 'تم رفض إذن الكاميرا. يمكنك رفع صورة أو تجربة المشاهد الجاهزة.',
    detectObjectsNow: 'كشف الأشياء والأشخاص',
    overlayBoxes: 'إطارات الكشف',
    overlayOcr: 'نصوص OCR',
    detectedItemsTitle: 'الأشياء والأشخاص المكتشفون',
    noObjectsYet: 'لم يتم مسح هذا المشهد بعد',
    noObjectsHint: 'اضغط على «مسح المشهد» أو فعّل المسح التلقائي للتعرف على جميع الأشياء والأشخاص.',
    clickBoxHint: 'اضغط على أي إطار في الصورة أو اختر عنصرًا من القائمة لعرض المواصفات والسعر.',
    confidenceLabel: 'الدقة',
    addToCompare: 'مقارنة',
    addedToCompare: 'في المقارنة',
    removeFromCompare: 'إزالة',
    tabInspect: 'التفاصيل',
    tabCompare: 'المقارنة',
    tabAssistant: 'الصوت والدردشة',
    tabOcr: 'النصوص OCR',
    inspectEmptyTitle: 'اختر غرضًا أو شخصًا مكتشفًا',
    inspectEmptyBody: 'اضغط على أي إطار محدد في الصورة لعرض التفاصيل والخصائص والسعر التقديري ونصائح الاستخدام.',
    inspectingLoading: 'جارٍ تحليل العنصر المحدد...',
    estimatedPriceTitle: 'السعر التقديري',
    marketTierLabel: 'الفئة السعرية',
    specificationsTitle: 'المواصفات والخصائص',
    visibleTextTitle: 'النص المستخرج (OCR)',
    careTipsTitle: 'نصائح الاستخدام والعناية',
    alternativesTitle: 'بدائل مشابهة',
    readAloud: 'قراءة صوتية',
    stopSpeaking: 'إيقاف الصوت',
    compareTitle: 'مقارنة شاملة',
    compareEmptyTitle: 'اختر من 2 إلى 4 عناصر للمقارنة',
    compareEmptyBody: 'اضغط على زر «مقارنة» بجانب العناصر المكتشفة لإنشاء جدول مقارنة ذكي.',
    compareRunBtn: 'بدء المقارنة الذكية',
    compareRunning: 'جارٍ إعداد المقارنة...',
    compareClearBtn: 'مسح القائمة',
    compareBestValue: 'أفضل قيمة',
    compareHighestUtility: 'الأكثر فائدة',
    compareStandout: 'الميزة الأبرز',
    compareRecommendation: 'التوصية',
    assistantTitle: 'المساعد البصري والصوتي',
    assistantGreeting: 'اسأل عن أي شيء في المشهد أو النص الظاهر أو العنصر المحدد عبر الكتابة أو التحدث بالعربية أو الفرنسية أو الإنجليزية.',
    assistantPlaceholder: 'اسأل عن المواصفات أو السعر أو العناية...',
    assistantSend: 'إرسال',
    voiceListen: 'تحدث الآن',
    voiceListening: 'جارٍ الاستماع...',
    voiceAutoSpeak: 'نطق الردود',
    voiceUnsupported: 'التعرف الصوتي غير مدعوم في هذا المتصفح.',
    ocrEmptyTitle: 'لا توجد نصوص مستخرجة بعد',
    ocrEmptyBody: 'قم بمسح مشهد يحتوي على ملصقات أو شاشات أو لافتات لاستخراج النصوص تلقائيًا.',
    ocrCopy: 'نسخ النص',
    ocrCopied: 'تم النسخ',
    sceneOverviewLabel: 'ملخص المشهد',
    quickPrompts: [
      'ما هو أغلى عنصر في هذا المشهد؟',
      'لخّص جميع النصوص والملصقات الظاهرة.',
      'ما نصيحتك قبل شراء العنصر المحدد؟',
    ],
    errorPrefix: 'تعذر التحليل:',
    categoryFocusLabel: 'نطاق الكشف',
    kindObject: 'غرض',
    kindHuman: 'إنسان',
    itemsSuffix: 'مكتشفة',
    itemSuffix: 'مكتشف',
    categories: [
      { id: 'all', label: 'الأشياء والأشخاص' },
      { id: 'objects', label: 'الأشياء فقط' },
      { id: 'human', label: 'الأشخاص فقط' },
      { id: 'electronics', label: 'إلكترونيات' },
      { id: 'food', label: 'أطعمة ومشروبات' },
      { id: 'furniture', label: 'أثاث' },
      { id: 'vehicles', label: 'مركبات' },
      { id: 'plants', label: 'نباتات' },
    ],
  },
};
