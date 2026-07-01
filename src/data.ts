/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MenuItem, Review } from './types';

export const GENTS_MENU_ITEMS: MenuItem[] = [
  // Hair Treatments
  {
    id: 'g-ht-1',
    name: 'Anti-Dandruff Treatment',
    price: 449,
    category: 'Hair Treatments',
    gender: 'gents',
    description: 'Targeted scaling and deep purification with active herbal extracts to eliminate dandruff flakes and soothe itchy scalp.',
    duration: '45 mins',
    ingredients: ['Tea Tree Oil', 'Neem', 'Lemon Peel'],
    isPhysicalProduct: false,
    rating: 4.8
  },
  {
    id: 'g-ht-2',
    name: 'Hair Fall Control Treatment',
    price: 549,
    category: 'Hair Treatments',
    gender: 'gents',
    description: 'Root-strengthening therapeutic application designed to minimize hair breakage, nourish hair follicles and boost circulation.',
    duration: '50 mins',
    ingredients: ['Bhringraj', 'Amla', 'Brahmi'],
    isPhysicalProduct: false,
    rating: 4.7
  },
  {
    id: 'g-ht-3',
    name: 'Dry & Frizzy Hair Smoothening Pack',
    price: 449,
    category: 'Hair Treatments',
    gender: 'gents',
    description: 'Intense moisture lock-in formula that conditions rough shafts, smoothing out frizz for manageable, sleek, healthy looking hair.',
    duration: '40 mins',
    ingredients: ['Aloe Vera', 'Coconut Milk', 'Hibiscus'],
    isPhysicalProduct: false,
    rating: 4.6
  },
  {
    id: 'g-ht-4',
    name: 'Scalp Detox (Neem + Aloe)',
    price: 399,
    category: 'Hair Treatments',
    gender: 'gents',
    description: 'Deep cleansing and calming treatment that removes buildup, unclogs pores, and restores natural pH balance to your scalp.',
    duration: '35 mins',
    ingredients: ['Neem Leaves', 'Fresh Aloe Vera', 'Tulsi'],
    isPhysicalProduct: false,
    rating: 4.9
  },
  {
    id: 'g-ht-5',
    name: 'Hair Growth Booster Pack',
    price: 699,
    category: 'Hair Treatments',
    gender: 'gents',
    description: 'High-potency multi-herb formulation loaded with nutrients to revitalize dormant hair roots and accelerate healthy growth.',
    duration: '60 mins',
    ingredients: ['Jatamansi', 'Shikakai', 'Fenugreek Seeds'],
    isPhysicalProduct: false,
    rating: 4.9
  },

  // Herbal Hair Colour
  {
    id: 'g-hc-1',
    name: 'Natural Brown / Black',
    price: 499,
    category: 'Herbal Hair Colour',
    gender: 'gents',
    description: 'Chemical-free coloring utilizing organic henna and indigo leaves. Provides custom natural-looking brown or rich deep black shades.',
    duration: '90 mins',
    ingredients: ['Pure Rajasthani Henna', 'Organic Indigo Powder'],
    isPhysicalProduct: false,
    rating: 4.8
  },
  {
    id: 'g-hc-2',
    name: 'Premature Greying Herbal Control',
    price: 549,
    category: 'Herbal Hair Colour',
    gender: 'gents',
    description: 'Specialized pigment-retention therapy that works naturally to retard the spread of grey hair while thickening existing shafts.',
    duration: '60 mins',
    ingredients: ['Curry Leaves', 'Black Sesame Oil', 'Amla'],
    isPhysicalProduct: false,
    rating: 4.5
  },
  {
    id: 'g-hc-3',
    name: 'Shine & Conditioning Henna Pack',
    price: 349,
    category: 'Herbal Hair Colour',
    gender: 'gents',
    description: 'Non-coloring structural henna application focused solely on conditioning, volume enhancement, and creating a dazzling outer sheen.',
    duration: '45 mins',
    ingredients: ['Neutral Henna (Cassia)', 'Yogurt', 'Methi'],
    isPhysicalProduct: false,
    rating: 4.7
  },

  // Hair Spa & Massage
  {
    id: 'g-sm-1',
    name: 'Herbal Hair Spa (Amla + Hibiscus)',
    price: 699,
    category: 'Hair Spa & Massage',
    gender: 'gents',
    description: 'Premium luxury spa treatment incorporating herbal steaming, botanical shampooing, and a deeply relaxing, nourishing cream mask.',
    duration: '60 mins',
    ingredients: ['Amla Extract', 'Red Hibiscus Petals', 'Argan Oil'],
    isPhysicalProduct: false,
    rating: 4.9
  },
  {
    id: 'g-sm-2',
    name: 'Deep Nourishing Spa (Aloe + Jatamansi)',
    price: 799,
    category: 'Hair Spa & Massage',
    gender: 'gents',
    description: 'Ultra-luxurious therapy addressing chronic dryness. Infuses deep moisture into structural cortical layers of the hair.',
    duration: '70 mins',
    ingredients: ['Fresh Aloe Pulp', 'Jatamansi Roots', 'Shea Butter'],
    isPhysicalProduct: false,
    rating: 4.8
  },
  {
    id: 'g-sm-3',
    name: 'Hot Oil Therapy (Sesame + Castor)',
    price: 299,
    category: 'Hair Spa & Massage',
    gender: 'gents',
    description: 'Traditional absolute relaxation treatment using warm high-grade botanical oils to relieve stress and intensely condition the scalp.',
    duration: '30 mins',
    ingredients: ['Sesame Oil', 'Cold-pressed Castor Oil', 'Camphor'],
    isPhysicalProduct: false,
    rating: 4.7
  },
  {
    id: 'g-sm-4',
    name: 'Scalp Massage (15 mins)',
    price: 199,
    category: 'Hair Spa & Massage',
    gender: 'gents',
    description: 'Invigorating localized pressure-point acupressure scalp massage using customized herbal oils to trigger deep mental relaxation.',
    duration: '15 mins',
    ingredients: ['Peppermint Oil', 'Eucalyptus Oil', 'Almond Oil'],
    isPhysicalProduct: false,
    rating: 4.9
  },

  // Premium Powder Packs (Physical products that can be bought)
  {
    id: 'g-pp-1',
    name: '13-Ingredient Premium Hair Pack',
    price: 799,
    category: 'Premium Powder Packs',
    gender: 'gents',
    description: 'The ultimate blend of 13 miraculous dry herbs for at-home paste preparation. Strengthens, conditions, prevents grey, and stops hair fall.',
    ingredients: ['Amla', 'Bhringraj', 'Shikakai', 'Brahmi', 'Neem', 'Tulsi', 'Methi', 'Hibiscus', 'Reetha', 'Jatamansi', 'Aloe', 'Indigo', 'Henna'],
    isPhysicalProduct: true,
    rating: 5.0
  },
  {
    id: 'g-pp-2',
    name: 'Anti-Dandruff Premium Mix (100g)',
    price: 129,
    category: 'Premium Powder Packs',
    gender: 'gents',
    description: 'Concentrated natural dry-powder mix. Formulated to control dandruff recurrence, soothe dermatitis, and absorb excessive scalp oils.',
    ingredients: ['Neem Bark', 'Lemon Peel Powder', 'Camphor Essential Powder', 'Tea Tree Powder'],
    isPhysicalProduct: true,
    rating: 4.6
  },
  {
    id: 'g-pp-3',
    name: 'Hair Growth Powder Mix (100g)',
    price: 149,
    category: 'Premium Powder Packs',
    gender: 'gents',
    description: 'Potent dry-herb micro-ground mix containing root rejuvenators. Perfect for mixing with water, yogurt, or tea water for a weekly pack.',
    ingredients: ['Jatamansi', 'Fenugreek Seed Powder', 'Rosemary Leaves', 'Ginseng Root'],
    isPhysicalProduct: true,
    rating: 4.8
  }
];

export const LADIES_MENU_ITEMS: MenuItem[] = [
  // Hair Treatments
  {
    id: 'l-ht-1',
    name: 'Anti-Dandruff Treatment',
    price: 549,
    category: 'Hair Treatments',
    gender: 'ladies',
    description: 'Specialized deep-scaling treatment for women’s hair lengths. Eradicates stubborn dandruff, flake scaling, and cures localized dry itching.',
    duration: '50 mins',
    ingredients: ['Tea Tree Concentrate', 'Holy Basil (Tulsi)', 'Neem'],
    isPhysicalProduct: false,
    rating: 4.8
  },
  {
    id: 'l-ht-2',
    name: 'Hair Fall Control Treatment',
    price: 649,
    category: 'Hair Treatments',
    gender: 'ladies',
    description: 'High-density protein and herbal root infusion targeting follicular weakness in long hair, dramatically reducing daily shedding.',
    duration: '55 mins',
    ingredients: ['Bhringraj', 'Amla Extract', 'Hibiscus Leaf Paste'],
    isPhysicalProduct: false,
    rating: 4.7
  },
  {
    id: 'l-ht-3',
    name: 'Dry & Frizzy Hair Smoothening Pack',
    price: 549,
    category: 'Hair Treatments',
    gender: 'ladies',
    description: 'Luxurious lipid-restoring deep conditioner that envelops long hair strands, eliminating dry split-ends and adding glossy flow.',
    duration: '45 mins',
    ingredients: ['Virgin Coconut Milk', 'Aloe Vera Pulp', 'Avocado Butter'],
    isPhysicalProduct: false,
    rating: 4.9
  },
  {
    id: 'l-ht-4',
    name: 'Scalp Detox (Neem + Aloe)',
    price: 499,
    category: 'Hair Treatments',
    gender: 'ladies',
    description: 'Purifying therapeutic mask that clears grease, styling product buildup, and scalp pollutants while moisturizing dense hair roots.',
    duration: '40 mins',
    ingredients: ['Neem Bark Extract', 'Pure Aloe Gel', 'Mint Crystals'],
    isPhysicalProduct: false,
    rating: 4.6
  },
  {
    id: 'l-ht-5',
    name: 'Hair Growth Booster Pack',
    price: 799,
    category: 'Hair Treatments',
    gender: 'ladies',
    description: 'Intense micro-circulation and nourishing herbal treatment designed to stimulate follicles, increasing overall hair volume and density.',
    duration: '65 mins',
    ingredients: ['Jatamansi Extract', 'Shikakai Bark', 'Spirulina'],
    isPhysicalProduct: false,
    rating: 4.9
  },

  // Herbal Hair Colour
  {
    id: 'l-hc-1',
    name: 'Natural Brown / Black',
    price: 599,
    category: 'Herbal Hair Colour',
    gender: 'ladies',
    description: 'Fully natural chemical-free coloring. Uses high-grade triple-sifted Rajasthani Henna and Indigo leaves to safely hide grey hairs.',
    duration: '110 mins',
    ingredients: ['Henna Leaf Powder', 'Indigo Leaf Extract', 'Beetroot Juice'],
    isPhysicalProduct: false,
    rating: 4.8
  },
  {
    id: 'l-hc-2',
    name: 'Premature Greying Herbal Control',
    price: 649,
    category: 'Herbal Hair Colour',
    gender: 'ladies',
    description: 'Weekly pigment restoration and preventative scalp wrap loaded with antioxidants that retard hair silvering while restoring core color.',
    duration: '75 mins',
    ingredients: ['Black Tea Brew', 'Curry Leaf Extract', 'Brahmi Powder'],
    isPhysicalProduct: false,
    rating: 4.7
  },
  {
    id: 'l-hc-3',
    name: 'Shine & Conditioning Henna Pack',
    price: 449,
    category: 'Herbal Hair Colour',
    gender: 'ladies',
    description: 'Non-dye conditioning mask that acts as a structural glaze. Plumps up individual long strands and creates an intensely reflective shine.',
    duration: '50 mins',
    ingredients: ['Cassia Obovata (Senna)', 'Yogurt Culture', 'Honey'],
    isPhysicalProduct: false,
    rating: 4.8
  },

  // Hair Spa & Massage
  {
    id: 'l-sm-1',
    name: 'Herbal Hair Spa (Amla + Hibiscus)',
    price: 799,
    category: 'Hair Spa & Massage',
    gender: 'ladies',
    description: 'Ultimate luxury hair therapy for women. Includes botanical hot steam, deep-penetrating cream massage, and organic herbal hair wash.',
    duration: '70 mins',
    ingredients: ['Amla Fruit Juice', 'Red Hibiscus Extract', 'Sweet Almond Oil'],
    isPhysicalProduct: false,
    rating: 4.9
  },
  {
    id: 'l-sm-2',
    name: 'Deep Nourishing Spa (Aloe + Jatamansi)',
    price: 899,
    category: 'Hair Spa & Massage',
    gender: 'ladies',
    description: 'Ultra-rehydrating spa focused on restructuring highly dry, color-treated, or heat-damaged long hair back to its silk-like texture.',
    duration: '80 mins',
    ingredients: ['Aloe Gel Concentrate', 'Jatamansi Powder', 'Raw Shea Butter'],
    isPhysicalProduct: false,
    rating: 5.0
  },
  {
    id: 'l-sm-3',
    name: 'Hot Oil Therapy (Sesame + Castor)',
    price: 399,
    category: 'Hair Spa & Massage',
    gender: 'ladies',
    description: 'Comforting deep hot-oil treatment utilizing cold-pressed ayurvedic oils. Re-hydrates dried out scalps and boosts blood circulation.',
    duration: '35 mins',
    ingredients: ['Sesame Seed Oil', 'Organic Castor Oil', 'Ashwagandha Roots'],
    isPhysicalProduct: false,
    rating: 4.6
  },
  {
    id: 'l-sm-4',
    name: 'Scalp Massage (16 mins)',
    price: 249,
    category: 'Hair Spa & Massage',
    gender: 'ladies',
    description: 'Invigorating 16-minute acupressure head massage. Perfect for quick stress relief and follicle stimulation using cooling herbal oils.',
    duration: '16 mins',
    ingredients: ['Peppermint Essential Oil', 'Camphor Oil', 'Coconut Oil'],
    isPhysicalProduct: false,
    rating: 4.8
  },

  // Herbal Hair Wash
  {
    id: 'l-hw-1',
    name: 'Reeta + Shikakai Wash',
    price: 179,
    category: 'Herbal Hair Wash',
    gender: 'ladies',
    description: 'Classic chemical-free foam wash. Utilizes natural saponins of Reetha and Shikakai to thoroughly cleanse without stripping natural sebum.',
    duration: '20 mins',
    ingredients: ['Reetha Nut Shells', 'Shikakai Pods', 'Dried Amla'],
    isPhysicalProduct: false,
    rating: 4.7
  },
  {
    id: 'l-hw-2',
    name: 'Anti-Dandruff Wash',
    price: 229,
    category: 'Herbal Hair Wash',
    gender: 'ladies',
    description: 'Deeply refreshing botanical cleanse targeting scalp flakes. Relieves instantaneous itching while disinfecting the scalp pores.',
    duration: '20 mins',
    ingredients: ['Neem Liquid Extract', 'Lemon Peel Squeeze', 'Rosemary Oil'],
    isPhysicalProduct: false,
    rating: 4.6
  },
  {
    id: 'l-hw-3',
    name: 'Quick Conditioning Wash',
    price: 119,
    category: 'Herbal Hair Wash',
    gender: 'ladies',
    description: 'Gentle quick cleansing wash followed by a botanical hair-shaft rinse that adds immediate bounce, untangles knots, and leaves hair soft.',
    duration: '15 mins',
    ingredients: ['Hibiscus Flower Petals', 'Fenugreek Mucilage', 'Aloe Juice'],
    isPhysicalProduct: false,
    rating: 4.5
  }
];

export const ALL_MENU_ITEMS: MenuItem[] = [...GENTS_MENU_ITEMS, ...LADIES_MENU_ITEMS];

export const CLINIC_LOCATION = {
  address: "Street Opp. Chodavaram Bus Stop, Beside Head Post Office, Woodpeta, ANAKAPALLE.",
  phone: "7396199777",
  whatsapp: "917396199777",
  googleMapsUrl: "https://maps.google.com/?q=Chodavaram+Bus+Stop,+Anakapalle,+Andhra+Pradesh,+India",
  latitude: 17.6896,
  longitude: 82.9975
};

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Venkata Rao K.',
    rating: 5,
    comment: 'The Hair Fall Control treatment here is absolutely miraculous. Visited them near the Anakapalle bus stop last month. Within 3 sessions, my hair shedding reduced considerably! The herbal formulation is so soothing, and there is no strong chemical smell.',
    date: '2026-06-25',
    category: 'Hair Fall Control Treatment',
    verifiedPurchase: true
  },
  {
    id: 'rev-2',
    author: 'Sireesha M.',
    rating: 5,
    comment: 'I highly recommend their 13-Ingredient Premium Hair Pack. I bought the pack to use at home and it made my hair incredibly soft and shiny. It is 100% natural. Excellent customer service too on WhatsApp!',
    date: '2026-06-18',
    category: '13-Ingredient Premium Hair Pack',
    verifiedPurchase: true
  },
  {
    id: 'rev-3',
    author: 'Rajesh Naidu',
    rating: 4,
    comment: 'Had the Gents Anti-Dandruff Treatment and Scalp Massage. Extremely relaxing experience. The therapist knew exactly what they were doing. The place is hygienic and very organic. Definitely coming back.',
    date: '2026-06-10',
    category: 'Anti-Dandruff Treatment',
    verifiedPurchase: true
  },
  {
    id: 'rev-4',
    author: 'Priya Dharshini',
    rating: 5,
    comment: 'Their Natural Brown Henna + Indigo coloring for ladies is perfect! No ammonia or dangerous dyes. My scalp is very sensitive, but this didn’t cause any allergy or burning. Best unisex hair care place in Woodpeta.',
    date: '2026-06-02',
    category: 'Natural Brown / Black',
    verifiedPurchase: true
  }
];
