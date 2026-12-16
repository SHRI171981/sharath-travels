// "Nearby" add-ons: things close to a stop that a traveller can add to it, like adding fries to a meal.
// km and hours are what the add-on adds to the trip. cost is per person and includes the add-on's own
// transport, entry and (for nights > 0) the stay. Sample numbers.

export interface Addon {
  id: string;
  dest: string; // destination slug it belongs to
  name: string;
  blurb: string;
  km: number; // extra distance, round trip
  hours: number; // extra time, travel plus visit
  cost: number; // per person, INR
  nights: number; // extra nights away from the base (0 = day trip)
}

const a = (dest: string, key: string, name: string, blurb: string, km: number, hours: number, cost: number, nights = 0): Addon => ({
  id: `${dest}-${key}`,
  dest,
  name,
  blurb,
  km,
  hours,
  cost,
  nights,
});

export const addons: Addon[] = [
  // Ladakh
  a("ladakh", "nubra", "Nubra Valley and Khardung La", "Sand dunes, double-humped camels and the high pass", 250, 40, 9500, 2),
  a("ladakh", "pangong", "Pangong Lake overnight", "Camp by the lake that changes colour all day", 320, 24, 6800, 1),
  a("ladakh", "monasteries", "Hemis and Thiksey monasteries", "Two of Ladakh's grandest monasteries in one day", 90, 6, 1400),
  a("ladakh", "magnetic", "Magnetic Hill and Sangam", "Where the Indus and Zanskar rivers meet", 70, 4, 900),
  // Spiti
  a("spiti", "chandratal", "Chandratal Lake camp", "A night beside the moon-shaped lake", 180, 24, 5200, 1),
  a("spiti", "langza", "Langza, Hikkim and Komic", "Fossil village and the highest post office", 50, 5, 1200),
  a("spiti", "kibber", "Kibber and Chicham bridge", "One of Asia's highest villages and bridges", 60, 5, 1100),
  a("spiti", "pin", "Pin Valley and Dhankar", "Cliff-top monastery and a green valley", 110, 7, 1800),
  // Manali
  a("manali", "solang", "Solang Valley snow activities", "Snow play, zorbing and paragliding", 30, 4, 1500),
  a("manali", "atal", "Atal Tunnel and Sissu", "Drive through the world's longest high-altitude tunnel", 80, 5, 1800),
  a("manali", "kasol", "Kasol and Manikaran night", "Cafes, hot springs and the Parvati river", 150, 24, 4800, 1),
  a("manali", "rohtang", "Rohtang Pass", "Snow at 13,000 feet (permit needed)", 100, 7, 2400),
  // Srinagar & Gulmarg
  a("kashmir", "gulmarg", "Gulmarg gondola", "Asia's highest cable car, with snow views", 100, 6, 2600),
  a("kashmir", "pahalgam", "Pahalgam night", "Pine valleys, the Lidder river and Betaab Valley", 190, 24, 4600, 1),
  a("kashmir", "sonamarg", "Sonamarg day trip", "The meadow of gold and the Thajiwas glacier", 160, 8, 2200),
  a("kashmir", "gardens", "Mughal gardens and shikara", "Nishat, Shalimar and a dawn ride on Dal Lake", 20, 4, 900),
  // Rishikesh
  a("rishikesh", "haridwar", "Haridwar Ganga aarti", "The evening aarti at Har Ki Pauri", 50, 4, 900),
  a("rishikesh", "neelkanth", "Neelkanth Mahadev temple", "A hill temple above the valley", 70, 4, 1000),
  a("rishikesh", "mussoorie", "Mussoorie night", "Queen of the Hills with Kempty Falls", 160, 24, 4500, 1),
  a("rishikesh", "bungee", "Bungee and giant swing", "India's highest bungee platform", 60, 4, 3500),
  // Jaipur
  a("jaipur", "ranthambore", "Ranthambore tiger safari", "Jeep safari with a night near the park", 360, 24, 6500, 1),
  a("jaipur", "pushkar", "Pushkar day trip", "The holy lake and its bazaar", 300, 8, 2400),
  a("jaipur", "chokhi", "Chokhi Dhani evening", "Folk dance, puppets and a thali dinner", 30, 4, 1600),
  a("jaipur", "abhaneri", "Abhaneri stepwell", "A thousand-year-old geometric stepwell", 190, 6, 1500),
  // Jodhpur
  a("jodhpur", "osian", "Osian desert camp", "Dunes, camels and a night under the stars", 130, 24, 5800, 1),
  a("jodhpur", "bishnoi", "Bishnoi village safari", "Village life and blackbuck at dusk", 50, 4, 1800),
  a("jodhpur", "zipline", "Mehrangarh zipline", "Fly across the fort walls", 5, 2, 2000),
  a("jodhpur", "ranakpur", "Ranakpur and Kumbhalgarh", "A marble Jain temple and a great fort", 320, 9, 3200),
  // Udaipur
  a("udaipur", "kumbhalgarh", "Kumbhalgarh and Ranakpur", "The Great Wall of India and a Jain temple", 200, 8, 3000),
  a("udaipur", "chittorgarh", "Chittorgarh fort", "Rajasthan's largest fort", 220, 7, 2400),
  a("udaipur", "haldighati", "Haldighati and Nathdwara", "Battlefield, rose valley and the Shrinathji temple", 90, 5, 1500),
  a("udaipur", "cruise", "Lake Pichola sunset cruise", "Palaces glowing as the sun goes down", 5, 2, 1200),
  // Varanasi
  a("varanasi", "sarnath", "Sarnath day trip", "Where the Buddha gave his first sermon", 20, 3, 800),
  a("varanasi", "boat", "Private Ganga aarti boat", "Watch the aarti from the water", 5, 2, 1200),
  a("varanasi", "prayagraj", "Prayagraj Sangam", "Where three rivers meet", 250, 8, 2800),
  a("varanasi", "ramnagar", "Ramnagar Fort and silk weavers", "A riverside fort and the loom lanes", 15, 3, 700),
  // Gangtok & North Sikkim
  a("sikkim", "tsomgo", "Tsomgo Lake and Baba Mandir", "A glacial lake at 12,000 feet", 80, 6, 2000),
  a("sikkim", "nathula", "Nathu La border pass", "India-China border pass (permit needed)", 110, 8, 2800),
  a("sikkim", "yumthang", "Lachung and Yumthang Valley", "Rhododendron valley and hot springs", 340, 48, 12000, 2),
  a("sikkim", "pelling", "Pelling and Pemayangtse night", "Monastery views of Kanchenjunga", 230, 24, 5200, 1),
  // Darjeeling
  a("darjeeling", "toytrain", "Toy train joy ride", "A steam train to Ghum and the Batasia Loop", 8, 2, 1500),
  a("darjeeling", "tigerhill", "Tiger Hill sunrise", "Sunrise over Kanchenjunga", 25, 3, 700),
  a("darjeeling", "kalimpong", "Kalimpong day trip", "Orchid nurseries and monasteries", 100, 6, 2000),
  a("darjeeling", "peshok", "Peshok tea estate and Teesta", "A tea tasting where two rivers meet", 70, 5, 1400),
  // Kaziranga
  a("kaziranga", "elephant", "Elephant-back safari", "Dawn ride through the elephant grass", 10, 2, 1600),
  a("kaziranga", "majuli", "Majuli river island", "The world's largest river island", 320, 24, 6500, 1),
  a("kaziranga", "shillong", "Shillong and Cherrapunji", "Living root bridges and waterfalls", 500, 48, 12500, 2),
  a("kaziranga", "orang", "Orang National Park", "A smaller park with fewer crowds", 260, 9, 3800),
  // Hampi
  a("hampi", "anegundi", "Anegundi and Pampa Sarovar", "Sunrise across the river and a lotus lake", 25, 4, 900),
  a("hampi", "badami", "Badami, Aihole and Pattadakal", "Cave temples and rock-cut art", 260, 24, 5200, 1),
  a("hampi", "daroji", "Daroji sloth bear sanctuary", "Spot sloth bears from a watchtower", 60, 4, 1000),
  a("hampi", "coracle", "Coracle ride and sunset", "Round boats on the Tungabhadra", 5, 3, 800),
  // Mysuru
  a("mysuru", "kabini", "Kabini wildlife safari", "Boat and jeep safaris, with a night by the river", 160, 24, 8500, 1),
  a("mysuru", "srirangapatna", "Srirangapatna and Ranganathittu", "Tipu's fort and a bird sanctuary", 40, 4, 900),
  a("mysuru", "coorg", "Coorg night", "Coffee estates and misty hills", 240, 24, 5800, 1),
  a("mysuru", "chamundi", "Chamundi Hill and Brindavan Gardens", "Hilltop temple and a musical fountain", 30, 3, 700),
  // Alleppey
  a("kerala", "kumarakom", "Kumarakom bird sanctuary", "Migratory birds by the lake", 50, 4, 1400),
  a("kerala", "marari", "Marari beach", "A quiet fishing-village beach", 30, 3, 800),
  a("kerala", "kochi", "Kochi fort and Kathakali", "Chinese nets, spice markets and a dance show", 110, 7, 2200),
  a("kerala", "periyar", "Periyar and Thekkady night", "Spice plantations and a boat safari", 260, 24, 5400, 1),
  // Munnar
  a("munnar", "eravikulam", "Eravikulam and Top Station", "Nilgiri tahr and the highest viewpoint", 70, 6, 1800),
  a("munnar", "mattupetty", "Mattupetty Dam and Echo Point", "Boating and a famous echo", 40, 4, 1100),
  a("munnar", "chinnar", "Chinnar sanctuary trek", "A forest trek in the rain shadow", 100, 6, 2200),
  a("munnar", "kolukkumalai", "Kolukkumalai sunrise jeep", "The world's highest tea estate at dawn", 80, 5, 2000),
  // Goa
  a("goa", "dudhsagar", "Dudhsagar Falls", "A four-tier waterfall in the forest", 140, 6, 2200),
  a("goa", "oldgoa", "Old Goa and Fontainhas", "Churches and the Latin Quarter", 50, 4, 900),
  a("goa", "gokarna", "Gokarna beaches night", "Quiet coves and Om Beach", 280, 24, 4800, 1),
  a("goa", "cruise", "Mandovi sunset cruise", "Music and dance on the river", 10, 2, 1100),
  a("goa", "dolphin", "Dolphin spotting and Butterfly Beach", "A boat ride to a hidden cove", 60, 4, 1500),
  // Andaman
  a("andaman", "neil", "Neil Island day trip", "Ferry to Bharatpur beach and the natural bridge", 80, 9, 3200),
  a("andaman", "elephant", "Elephant Beach snorkelling", "Coral reefs a short boat ride away", 25, 5, 2600),
  a("andaman", "baratang", "Baratang limestone caves", "Mangrove creeks and mud volcano", 200, 11, 3000),
  a("andaman", "ross", "Ross Island and North Bay", "Ruins in the forest and a coral beach", 30, 5, 2100),
  a("andaman", "scuba", "Try scuba dive", "Your first dive with an instructor", 15, 3, 4200),
];

export const addonsFor = (dest: string) => addons.filter((x) => x.dest === dest);
export const addonById = (id: string) => addons.find((x) => x.id === id);
