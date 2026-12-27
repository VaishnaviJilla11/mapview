/* Stay data across India. 60 stays in 27 destinations, grouped into 6 regions. */

const CATEGORIES = [
  { id: 'All', label: 'All stays', icon: 'grid' },
  { id: 'Amazing views', label: 'Amazing views', icon: 'mountain' },
  { id: 'Beaches', label: 'Beach & water', icon: 'beach' },
  { id: 'Hills', label: 'Hills & forests', icon: 'trees' },
  { id: 'Heritage', label: 'Heritage', icon: 'building' },
  { id: 'Design', label: 'Design', icon: 'sparkle' },
  { id: 'Pools', label: 'Pools', icon: 'pool' },
  { id: 'Family', label: 'Family', icon: 'users' },
];

const DESTINATIONS = {
  leh: { name: 'Leh', state: 'Ladakh' },
  spiti: { name: 'Spiti', state: 'Himachal Pradesh' },
  manali: { name: 'Manali', state: 'Himachal Pradesh' },
  rishikesh: { name: 'Rishikesh', state: 'Uttarakhand' },
  corbett: { name: 'Jim Corbett', state: 'Uttarakhand' },
  jaipur: { name: 'Jaipur', state: 'Rajasthan' },
  udaipur: { name: 'Udaipur', state: 'Rajasthan' },
  jaisalmer: { name: 'Jaisalmer', state: 'Rajasthan' },
  pushkar: { name: 'Pushkar', state: 'Rajasthan' },
  agra: { name: 'Agra', state: 'Uttar Pradesh' },
  varanasi: { name: 'Varanasi', state: 'Uttar Pradesh' },
  goa: { name: 'Goa', state: 'Goa' },
  mumbai: { name: 'Mumbai', state: 'Maharashtra' },
  pune: { name: 'Pune', state: 'Maharashtra' },
  hampi: { name: 'Hampi', state: 'Karnataka' },
  coorg: { name: 'Coorg', state: 'Karnataka' },
  bengaluru: { name: 'Bengaluru', state: 'Karnataka' },
  ooty: { name: 'Ooty', state: 'Tamil Nadu' },
  munnar: { name: 'Munnar', state: 'Kerala' },
  alleppey: { name: 'Alleppey', state: 'Kerala' },
  kochi: { name: 'Kochi', state: 'Kerala' },
  darjeeling: { name: 'Darjeeling', state: 'West Bengal' },
  sikkim: { name: 'Sikkim', state: 'Sikkim' },
  meghalaya: { name: 'Meghalaya', state: 'Meghalaya' },
  tawang: { name: 'Tawang', state: 'Arunachal Pradesh' },
  pondicherry: { name: 'Pondicherry', state: 'Puducherry' },
  andaman: { name: 'Andaman', state: 'Andaman & Nicobar' },
  pachmarhi: { name: 'Pachmarhi', state: 'Madhya Pradesh' },
  orchha: { name: 'Orchha', state: 'Madhya Pradesh' },
  kutch: { name: 'Rann of Kutch', state: 'Gujarat' },
  gir: { name: 'Gir', state: 'Gujarat' },
  lonavala: { name: 'Lonavala', state: 'Maharashtra' },
  mahabaleshwar: { name: 'Mahabaleshwar', state: 'Maharashtra' },
  puri: { name: 'Puri', state: 'Odisha' },
  amritsar: { name: 'Amritsar', state: 'Punjab' },
  hyderabad: { name: 'Hyderabad', state: 'Telangana' },
  araku: { name: 'Araku Valley', state: 'Andhra Pradesh' },
  kolkata: { name: 'Kolkata', state: 'West Bengal' },
  bodhgaya: { name: 'Bodh Gaya', state: 'Bihar' },
  kaziranga: { name: 'Kaziranga', state: 'Assam' },
  srinagar: { name: 'Srinagar', state: 'Jammu & Kashmir' },
  gulmarg: { name: 'Gulmarg', state: 'Jammu & Kashmir' },
  auli: { name: 'Auli', state: 'Uttarakhand' },
  nainital: { name: 'Nainital', state: 'Uttarakhand' },
  dharamshala: { name: 'Dharamshala', state: 'Himachal Pradesh' },
  lucknow: { name: 'Lucknow', state: 'Uttar Pradesh' },
  mandawa: { name: 'Mandawa', state: 'Rajasthan' },
  diu: { name: 'Diu', state: 'Diu' },
  khajuraho: { name: 'Khajuraho', state: 'Madhya Pradesh' },
  bhopal: { name: 'Bhopal', state: 'Madhya Pradesh' },
  kanha: { name: 'Kanha', state: 'Madhya Pradesh' },
  tadoba: { name: 'Tadoba', state: 'Maharashtra' },
  chikmagalur: { name: 'Chikmagalur', state: 'Karnataka' },
  wayanad: { name: 'Wayanad', state: 'Kerala' },
  kodaikanal: { name: 'Kodaikanal', state: 'Tamil Nadu' },
  shantiniketan: { name: 'Shantiniketan', state: 'West Bengal' },
  majuli: { name: 'Majuli', state: 'Assam' },
  digha: { name: 'Digha', state: 'West Bengal' },
  lakshadweep: { name: 'Lakshadweep', state: 'Lakshadweep' },
};

const REGION_DEFS = [
  { id: 'all', name: 'All India', destinations: null },
  { id: 'himalayas', name: 'Himalayas & Ladakh', destinations: ['leh', 'spiti', 'manali', 'rishikesh', 'corbett', 'srinagar', 'gulmarg', 'auli', 'nainital', 'dharamshala'] },
  { id: 'north', name: 'North India', destinations: ['jaipur', 'udaipur', 'jaisalmer', 'pushkar', 'agra', 'varanasi', 'amritsar', 'lucknow', 'mandawa'] },
  { id: 'west', name: 'West India', destinations: ['goa', 'mumbai', 'pune', 'lonavala', 'mahabaleshwar', 'kutch', 'gir', 'diu'] },
  { id: 'central', name: 'Central India', destinations: ['pachmarhi', 'orchha', 'hyderabad', 'araku', 'khajuraho', 'bhopal', 'kanha', 'tadoba'] },
  { id: 'south', name: 'South India', destinations: ['hampi', 'coorg', 'bengaluru', 'ooty', 'munnar', 'alleppey', 'kochi', 'chikmagalur', 'wayanad', 'kodaikanal'] },
  { id: 'east', name: 'East & Northeast', destinations: ['darjeeling', 'sikkim', 'meghalaya', 'tawang', 'kolkata', 'puri', 'bodhgaya', 'kaziranga', 'shantiniketan', 'majuli', 'digha'] },
  { id: 'islands', name: 'Islands & Pondicherry', destinations: ['pondicherry', 'andaman', 'lakshadweep'] },
];

/* [destinationId, area, title, lat, lng, price/night (INR), rating, reviews, guests, bedrooms, baths, category] */
const RAW_STAYS = [
  // Himalayas & Ladakh
  ['leh', 'Old Town', 'Ladakhi mud-brick homestay near Leh Market', 34.164, 77.584, 3600, 4.94, 186, 3, 1, 1, 'Heritage'],
  ['leh', 'Nubra Valley', 'Poplar-grove cottage in Nubra Valley', 34.63, 77.55, 5800, 4.9, 132, 4, 2, 1, 'Amazing views'],
  ['leh', 'Pangong', 'Lakeside eco-camp with a stove and star deck', 34.0, 78.4, 6800, 4.86, 97, 2, 1, 1, 'Amazing views'],
  ['spiti', 'Kaza', 'Whitewashed Spiti house with a solar kitchen', 32.226, 78.071, 2800, 4.88, 154, 4, 2, 1, 'Hills'],
  ['spiti', 'Langza', 'Fossil-village attic with a Himalayan window', 32.286, 78.09, 4200, 4.92, 76, 2, 1, 1, 'Amazing views'],
  ['manali', 'Old Manali', 'Deodar-forest cabin above the Manalsu', 32.25, 77.18, 2800, 4.9, 312, 2, 1, 1, 'Hills'],
  ['manali', 'Kasol', 'Riverside glass cabin on the Parvati', 32.01, 77.31, 3200, 4.87, 245, 3, 1, 1, 'Design'],
  ['manali', 'Tosh', 'Pine-slope cottage with a slow breakfast deck', 32.03, 77.36, 4800, 4.93, 118, 4, 2, 1, 'Hills'],
  ['rishikesh', 'Tapovan', 'Ganga-view penthouse with a private terrace', 30.132, 78.323, 3800, 4.9, 276, 2, 1, 1, 'Amazing views'],
  ['rishikesh', 'Shivpuri', 'Riverside camp resort with a lap pool', 30.12, 78.4, 5500, 4.83, 201, 4, 2, 1, 'Pools'],
  ['rishikesh', 'Bhogpur', 'Sal-forest family cottage near the Ganga', 30.04, 78.18, 4200, 4.85, 158, 5, 2, 2, 'Family'],
  ['corbett', 'Jhirna', 'Machan-style forest lodge on the park edge', 29.42, 79.18, 6800, 4.91, 142, 3, 1, 1, 'Hills'],
  ['corbett', 'Ramnagar', 'Riverstone villa with a plunge pool', 29.39, 79.13, 8500, 4.89, 86, 4, 2, 2, 'Pools'],

  // North India
  ['jaipur', 'Amer', 'Amber-view haveli room with a jharokha', 26.985, 75.851, 3600, 4.92, 298, 2, 1, 1, 'Heritage'],
  ['jaipur', 'Civil Lines', 'Pink City art-deco flat with a roof terrace', 26.91, 75.79, 4800, 4.88, 167, 3, 1, 1, 'Design'],
  ['jaipur', 'Hathroi', 'Walled-garden villa with a lap pool', 26.92, 75.8, 9200, 4.9, 121, 5, 2, 2, 'Pools'],
  ['udaipur', 'Lake Pichola', 'Haveli suite with a lake-facing balcony', 24.576, 73.68, 7800, 4.95, 256, 2, 1, 1, 'Amazing views'],
  ['udaipur', 'Sajjangarh', 'Aravalli foothill home with an infinity pool', 24.58, 73.67, 12500, 4.91, 89, 4, 2, 2, 'Pools'],
  ['udaipur', 'Old City', 'Restored haveli loft near Jagdish Temple', 24.59, 73.69, 5200, 4.87, 203, 3, 1, 1, 'Heritage'],
  ['jaisalmer', 'Golden Fort', 'Sandstone haveli inside the fort walls', 26.912, 70.912, 3200, 4.9, 188, 2, 1, 1, 'Heritage'],
  ['jaisalmer', 'Sam Dunes', 'Desert camp suite with a private dune deck', 26.86, 70.75, 6200, 4.86, 142, 4, 2, 1, 'Amazing views'],
  ['pushkar', 'Sadar Bazaar', 'Bluewashed courtyard room near the ghats', 26.489, 74.551, 2400, 4.84, 176, 2, 1, 1, 'Heritage'],
  ['agra', 'Taj Ganj', 'Taj-view terrace room in a family haveli', 27.172, 78.04, 2900, 4.82, 322, 2, 1, 1, 'Amazing views'],
  ['varanasi', 'Assi Ghat', "Ganga-facing room above a silk-weaver's home", 25.288, 82.996, 2800, 4.9, 245, 2, 1, 1, 'Heritage'],
  ['varanasi', 'Sarnath', 'Quiet garden homestay near the stupa', 25.376, 83.02, 2200, 4.85, 112, 4, 2, 1, 'Family'],

  // West India
  ['goa', 'Anjuna', 'Portuguese villa with a palm-lined pool', 15.573, 73.74, 8900, 4.93, 212, 6, 3, 2, 'Pools'],
  ['goa', 'Assagao', 'Laterite courtyard villa with a designer interior', 15.6, 73.78, 6500, 4.91, 154, 4, 2, 2, 'Design'],
  ['goa', 'Palolem', 'Beachfront cottage under coconut palms', 15.01, 74.02, 5400, 4.87, 328, 2, 1, 1, 'Beaches'],
  ['goa', 'Morjim', 'Boutique studio minutes from Morjim beach', 15.62, 73.73, 4800, 4.89, 189, 2, 1, 1, 'Beaches'],
  ['goa', 'Panjim', 'Fontainhas townhouse with a reading balcony', 15.498, 73.83, 3800, 4.86, 243, 3, 1, 1, 'Heritage'],
  ['mumbai', 'Bandra West', 'Bandra sea-breeze studio near Carter Road', 19.06, 72.83, 6200, 4.85, 214, 2, 1, 1, 'Design'],
  ['pune', 'Koregaon Park', 'Leafy bungalow flat with a garden sit-out', 18.536, 73.894, 4200, 4.84, 167, 4, 2, 1, 'Family'],

  // South India
  ['hampi', 'Hampi Bazaar', 'Stone-and-thatch cottage facing Matanga Hill', 15.335, 76.46, 2400, 4.88, 176, 2, 1, 1, 'Heritage'],
  ['hampi', 'Anegundi', 'Banana-grove farmhouse across the river', 15.35, 76.49, 3400, 4.9, 121, 4, 2, 1, 'Family'],
  ['coorg', 'Madikeri', 'Coffee-estate cottage with a misty veranda', 12.42, 75.74, 6200, 4.94, 203, 4, 2, 1, 'Hills'],
  ['coorg', 'Chiklihole', 'Timber treehouse above the coffee canopy', 12.39, 75.85, 7800, 4.91, 112, 2, 1, 1, 'Hills'],
  ['coorg', 'Virajpet', 'Plantation villa with a heated pool and cinema', 12.19, 75.8, 11800, 4.9, 78, 6, 3, 2, 'Pools'],
  ['bengaluru', 'Whitefield', 'Garden flat with a workspace and filter coffee', 12.98, 77.75, 4600, 4.86, 198, 2, 1, 1, 'Design'],
  ['ooty', 'Ooty', 'Colonial-era bungalow with a fireplace', 11.41, 76.7, 4200, 4.88, 142, 4, 2, 1, 'Hills'],
  ['ooty', 'Coonoor', 'Tea-estate cottage with valley views', 11.35, 76.8, 5200, 4.92, 108, 3, 1, 1, 'Amazing views'],
  ['munnar', 'Chithirapuram', 'Tea-view glass cottage with a private deck', 10.05, 77.03, 5800, 4.93, 231, 2, 1, 1, 'Amazing views'],
  ['munnar', 'Anachal', 'Cardamom-hill family villa with a bonfire pit', 10.01, 77.06, 7400, 4.89, 146, 6, 3, 2, 'Family'],
  ['munnar', 'Chinnakanal', 'Cloudline infinity-pool villa', 9.97, 77.08, 12500, 4.94, 89, 4, 2, 2, 'Pools'],
  ['alleppey', 'Punnamada', 'Backwater houseboat suite with a chef', 9.51, 76.35, 9800, 4.9, 176, 2, 1, 1, 'Amazing views'],
  ['alleppey', 'Marari', 'Beach-village villa with a plunge pool', 9.6, 76.35, 8600, 4.92, 132, 4, 2, 2, 'Pools'],
  ['kochi', 'Fort Kochi', 'Dutch-era warehouse loft near the Chinese nets', 9.965, 76.24, 4200, 4.88, 256, 2, 1, 1, 'Heritage'],
  ['kochi', 'Mattancherry', 'Art-filled courtyard home near Jew Town', 9.95, 76.26, 5200, 4.9, 141, 3, 1, 1, 'Design'],

  // East & Northeast
  ['darjeeling', 'Jalapahar', 'Colonial cottage with Kanchenjunga views', 27.04, 88.26, 4200, 4.92, 287, 4, 2, 1, 'Amazing views'],
  ['darjeeling', 'Lebong', 'Tea-garden bungalow above the toy train', 27.06, 88.27, 5600, 4.9, 164, 3, 1, 1, 'Hills'],
  ['darjeeling', 'Mall Road', 'Wood-panelled family suite near Chowrasta', 27.043, 88.263, 3600, 4.84, 203, 4, 2, 1, 'Family'],
  ['sikkim', 'Gangtok', 'Pine-view apartment above MG Marg', 27.33, 88.61, 3400, 4.87, 198, 3, 1, 1, 'Hills'],
  ['sikkim', 'Pelling', 'Rhododendron farmstay facing the Khangchendzonga', 27.3, 88.24, 4600, 4.92, 122, 4, 2, 1, 'Amazing views'],
  ['meghalaya', 'Shillong', 'Khasi homestay with a pine-forest porch', 25.578, 91.893, 3200, 4.88, 187, 4, 2, 1, 'Hills'],
  ['meghalaya', 'Cherrapunji', 'Cloud-edge cottage above the waterfalls', 25.27, 91.73, 4800, 4.93, 143, 2, 1, 1, 'Amazing views'],
  ['meghalaya', 'Dawki', 'Glass-clear river camp with kayaks', 25.19, 92.02, 3800, 4.86, 98, 2, 1, 1, 'Beaches'],
  ['tawang', 'Tawang Town', 'Monastery-bell guesthouse with valley views', 27.586, 91.859, 3800, 4.9, 76, 2, 1, 1, 'Heritage'],

  // Islands & Pondicherry
  ['pondicherry', 'White Town', 'French-quarter townhouse with a courtyard pool', 11.93, 79.83, 6800, 4.92, 214, 4, 2, 2, 'Pools'],
  ['pondicherry', 'Auroville', 'Earth-house villa in a quiet meadow', 12.005, 79.81, 5400, 4.89, 132, 3, 1, 1, 'Design'],
  ['andaman', 'Havelock', 'Barefoot beach cottage steps from Radhanagar', 12.03, 92.98, 9200, 4.95, 176, 3, 1, 1, 'Beaches'],
  ['andaman', 'Neil Island', 'Coral-view villa with an outdoor rain shower', 11.83, 92.82, 7600, 4.91, 94, 2, 1, 1, 'Beaches'],

  // Central India and other gaps (more sample pins)
  ['pachmarhi', 'Pachmarhi', 'Mist-and-salar forest lodge below Dhupgarh', 22.467, 78.434, 3400, 4.88, 134, 4, 2, 1, 'Hills'],
  ['pachmarhi', 'Raj Bungalow side', 'Colonial cottage with a verandah and bonfire', 22.47, 78.44, 4200, 4.86, 98, 3, 1, 1, 'Heritage'],
  ['orchha', 'Betwa riverside', 'Riverside haveli room facing the cenotaphs', 25.35, 78.64, 2800, 4.9, 146, 2, 1, 1, 'Heritage'],
  ['kutch', 'Dhordo', 'Mud-mirror bhunga suite on the white salt flats', 23.78, 69.72, 6800, 4.93, 212, 2, 1, 1, 'Design'],
  ['kutch', 'Mandvi', 'Private beach cottage at the edge of the Rann', 22.84, 69.35, 5600, 4.89, 176, 4, 2, 1, 'Beaches'],
  ['gir', 'Sasan Gir', 'Farmhouse on the edge of Gir forest', 21.13, 70.79, 5200, 4.9, 154, 4, 2, 1, 'Hills'],
  ['lonavala', 'Tiger Point', 'Glass cabin in the Sahyadri mist', 18.75, 73.41, 6800, 4.92, 276, 2, 1, 1, 'Amazing views'],
  ['mahabaleshwar', 'Old Mahabaleshwar', 'Strawberry-farm cottage with a fireplace', 17.92, 73.66, 5800, 4.9, 184, 4, 2, 1, 'Hills'],
  ['puri', 'Puri Beach', 'Sea-facing family apartment near the temple', 19.813, 85.831, 3200, 4.85, 241, 4, 2, 2, 'Beaches'],
  ['amritsar', 'Heritage Street', 'Haveli room near the Golden Temple', 31.62, 74.87, 3600, 4.91, 308, 2, 1, 1, 'Heritage'],
  ['hyderabad', 'Banjara Hills', 'Deccani courtyard villa with a plunge pool', 17.385, 78.486, 7200, 4.9, 168, 4, 2, 2, 'Pools'],
  ['araku', 'Araku Valley', 'Coffee-hill cottage in the Eastern Ghats', 18.327, 82.875, 3200, 4.87, 112, 3, 1, 1, 'Hills'],
  ['kolkata', 'Ballygunge', 'Terracotta townhouse with a reading room', 22.57, 88.36, 4200, 4.88, 214, 2, 1, 1, 'Heritage'],
  ['bodhgaya', 'Bodh Gaya', 'Quiet monastery-view guesthouse with a garden', 24.696, 84.991, 2400, 4.86, 132, 2, 1, 1, 'Heritage'],
  ['kaziranga', 'Kaziranga', 'Bamboo cottage on the edge of the national park', 26.58, 93.17, 5800, 4.9, 118, 4, 2, 1, 'Hills'],

  // More sample stays across the country, bringing the total to 100
  ['srinagar', 'Dal Lake', 'Houseboat suite on Dal Lake with a walnut-wood deck', 34.105, 74.86, 5200, 4.92, 218, 2, 1, 1, 'Amazing views'],
  ['srinagar', 'Nigeen Lake', 'Shikara-side guesthouse with a saffron garden', 34.13, 74.84, 3600, 4.88, 142, 3, 1, 1, 'Heritage'],
  ['gulmarg', 'Gulmarg', 'Pine-and-snow cabin below Apharwat peak', 34.048, 74.381, 6800, 4.93, 164, 4, 2, 1, 'Hills'],
  ['auli', 'Auli', 'Oak cottage facing the Nanda Devi range', 30.529, 79.566, 4800, 4.9, 128, 3, 1, 1, 'Amazing views'],
  ['nainital', 'Nainital', 'Lakeside colonial cottage above the mall', 29.38, 79.464, 4600, 4.89, 256, 4, 2, 1, 'Hills'],
  ['nainital', 'Bhimtal', 'Pine garden homestay near Bhimtal lake', 29.39, 79.56, 3800, 4.86, 176, 4, 2, 1, 'Family'],
  ['dharamshala', 'McLeod Ganj', 'Deodar-view studio below the monastery', 32.243, 76.32, 3200, 4.9, 202, 2, 1, 1, 'Hills'],
  ['lucknow', 'Gomti Nagar', 'Awadhi haveli suite with a chikankari studio', 26.85, 81.0, 4200, 4.9, 188, 2, 1, 1, 'Heritage'],
  ['mandawa', 'Mandawa', 'Painted haveli room in Shekhawati', 28.055, 75.149, 3200, 4.87, 132, 3, 1, 1, 'Heritage'],
  ['diu', 'Ghogla Beach', 'Portuguese fort-view villa near Ghogla beach', 20.7, 70.95, 5400, 4.88, 144, 4, 2, 2, 'Beaches'],
  ['khajuraho', 'Khajuraho', 'Temple-view garden cottage with a pool', 24.832, 79.92, 4600, 4.9, 198, 4, 2, 2, 'Pools'],
  ['bhopal', 'Old Bhopal', 'Nawab-era courtyard home near the lake', 23.26, 77.413, 3600, 4.86, 156, 3, 1, 1, 'Heritage'],
  ['kanha', 'Mukki', 'Sal-forest safari lodge at the park gate', 22.33, 80.63, 8200, 4.92, 164, 4, 2, 2, 'Hills'],
  ['kanha', 'Kisli', 'Bamboo suite with a private jungle deck', 22.37, 80.61, 9800, 4.94, 112, 2, 1, 1, 'Design'],
  ['tadoba', 'Kolara', 'Tadoba tiger-country cottage with a plunge pool', 20.23, 79.35, 7200, 4.89, 134, 4, 2, 2, 'Pools'],
  ['chikmagalur', 'Chikmagalur', 'Coffee-planter bungalow below Mullayanagiri', 13.316, 75.772, 5800, 4.92, 214, 4, 2, 1, 'Hills'],
  ['chikmagalur', 'Aldur', 'Estate cottage with a plantation walk and pool', 13.27, 75.85, 7600, 4.9, 144, 4, 2, 2, 'Pools'],
  ['wayanad', 'Vythiri', 'Treehouse suite in the Wayanad rainforest', 11.61, 76.13, 8400, 4.93, 198, 2, 1, 1, 'Hills'],
  ['wayanad', 'Sultan Bathery', 'Cardamom-estate villa with a natural pool', 11.66, 76.26, 6900, 4.89, 162, 4, 2, 2, 'Pools'],
  ['kodaikanal', 'Kodaikanal', 'Misty pine cottage above the lake', 10.238, 77.489, 4200, 4.9, 246, 3, 1, 1, 'Hills'],
  ['kodaikanal', 'Poombarai', 'Organic-farm cottage with valley views', 10.3, 77.42, 5200, 4.91, 134, 4, 2, 1, 'Amazing views'],
  ['shantiniketan', 'Shantiniketan', 'Earth-and-rose artist cottage near the campus', 23.677, 87.685, 3400, 4.88, 142, 2, 1, 1, 'Design'],
  ['majuli', 'Kamalabari', 'Bamboo satra-style cottage on Majuli island', 26.94, 94.15, 3600, 4.9, 98, 2, 1, 1, 'Heritage'],
  ['digha', 'New Digha', 'Sea-facing family flat on the Bay of Bengal', 21.62, 87.52, 3200, 4.84, 176, 4, 2, 2, 'Beaches'],
  ['lakshadweep', 'Agatti', 'Lagoon-side coral cottage on Agatti', 10.85, 72.19, 11800, 4.95, 84, 2, 1, 1, 'Beaches'],
];

const STAYS = RAW_STAYS.map(([destId, area, title, lat, lng, price, rating, reviews, guests, beds, baths, tag], i) => {
  const dest = DESTINATIONS[destId];
  return {
    id: `stay-${i + 1}`,
    destId,
    destination: dest.name,
    state: dest.state,
    area,
    title,
    lat,
    lng,
    price,
    rating,
    reviews,
    guests,
    beds,
    baths,
    tag,
    image: `assets/stays/stay-${String((i % 36) + 1).padStart(2, '0')}.jpg`,
  };
});

function boundsForStays(list) {
  const lats = list.map((s) => s.lat);
  const lngs = list.map((s) => s.lng);
  return { south: Math.min(...lats), north: Math.max(...lats), west: Math.min(...lngs), east: Math.max(...lngs) };
}

const REGIONS = REGION_DEFS.map((def) => {
  const stays = def.destinations ? STAYS.filter((s) => def.destinations.includes(s.destId)) : STAYS.slice();
  return { ...def, stays, bounds: boundsForStays(stays) };
});

const INDIA_BOUNDS = boundsForStays(STAYS);

/* Searchable areas: whole regions, plus every destination or area name. */
const REGION_AREAS = REGIONS.map((r) => ({
  id: r.id,
  kind: 'region',
  name: r.name,
  sub: r.id === 'all' ? 'Whole country' : 'Region',
  stays: r.stays,
  bounds: r.bounds,
  image: r.id === 'all' ? STAYS[26].image : r.stays[0].image,
  maxZoom: r.id === 'all' ? 4.75 : 10.5,
}));

const DEST_AREAS = Object.entries(DESTINATIONS).map(([destId, dest]) => {
  const stays = STAYS.filter((s) => s.destId === destId);
  return {
    id: `dest:${destId}`,
    kind: 'destination',
    name: dest.name,
    sub: dest.state,
    stays,
    bounds: boundsForStays(stays),
    image: stays[0].image,
    maxZoom: 12.5,
  };
});

const AREAS = [...REGION_AREAS, ...DEST_AREAS];
