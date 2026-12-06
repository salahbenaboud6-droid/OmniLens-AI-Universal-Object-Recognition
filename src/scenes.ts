import type { SampleScene } from './types';

export const SAMPLE_SCENES: SampleScene[] = [
  {
    id: 'tech-desk',
    imageUrl: '/src/assets/images/scene_tech_desk_1796587519106.jpg',
    title: {
      en: 'Creator Workstation',
      fr: 'Poste de Création',
      ar: 'مكتب العمل والتقنية',
    },
    subtitle: {
      en: 'Laptop · Headphones · Keyboard · Smartphone · Plant',
      fr: 'Ordinateur · Casque · Clavier · Smartphone · Plante',
      ar: 'حاسوب محمول · سماعات · لوحة مفاتيح · هاتف · نبتة',
    },
    focusHint: 'electronics',
  },
  {
    id: 'culinary-table',
    imageUrl: '/src/assets/images/scene_culinary_table_1796587519362.jpg',
    title: {
      en: 'Kitchen & Espresso Bar',
      fr: 'Comptoir Culinaire',
      ar: 'ركن المطبخ والقهوة',
    },
    subtitle: {
      en: 'Espresso Machine · Croissant · Avocados · Olive Oil',
      fr: 'Machine Espresso · Croissant · Avocats · Huile d’Olive',
      ar: 'آلة إسبريسو · كرواسون · أفوكادو · زيت زيتون',
    },
    focusHint: 'food',
  },
  {
    id: 'living-toys',
    imageUrl: '/src/assets/images/scene_living_toys_1796587520774.jpg',
    title: {
      en: 'Living Room & Toys',
      fr: 'Salon & Jouets',
      ar: 'غرفة المعيشة والألعاب',
    },
    subtitle: {
      en: 'Leather Chair · Books · Wooden Train · Monstera',
      fr: 'Fauteuil Cuir · Livres · Train en Bois · Monstera',
      ar: 'كرسي جلدي · كتب · قطار خشبي · نبتة مونستيرا',
    },
    focusHint: 'furniture',
  },
  {
    id: 'street-mobility',
    imageUrl: '/src/assets/images/scene_street_mobility_1796587520715.jpg',
    title: {
      en: 'Urban Street & Mobility',
      fr: 'Rue & Mobilité',
      ar: 'الشارع والمركبات',
    },
    subtitle: {
      en: 'E-Bike · Hatchback Car · Parking Sign · Backpack',
      fr: 'Vélo Électrique · Voiture · Panneau · Sac à Dos',
      ar: 'دراجة كهربائية · سيارة · لافتة مرور · حقيبة ظهر',
    },
    focusHint: 'vehicles',
  },
];
