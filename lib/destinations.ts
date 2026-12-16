import type { Destination, Style, Tier, Transport } from "./types";

const d = (
  slug: string,
  name: string,
  state: string,
  tagline: string,
  blurb: string,
  styles: Style[],
  bestMonths: number[],
  suggestedNights: number,
  perNight: number,
  highlights: string[],
): Destination => ({
  slug,
  name,
  state,
  tagline,
  blurb,
  styles,
  bestMonths,
  suggestedNights,
  perNight,
  highlights,
  image: `/images/destinations/${slug}.webp`,
  imageSm: `/images/destinations/${slug}-sm.webp`,
});

export const destinations: Destination[] = [
  d("ladakh", "Ladakh", "Ladakh", "Blue lakes, high passes and monasteries on the rocks",
    "A land of lunar passes, turquoise lakes and ancient monasteries. Spend a few nights acclimatising in Leh, then ride out to Pangong, Nubra and the Khardung La.",
    ["adventure", "friends", "solo"], [5, 6, 7, 8, 9], 7, 4200,
    ["Pangong Lake at sunrise", "Nubra Valley dunes and camels", "Thiksey and Hemis monasteries"]),
  d("spiti", "Spiti Valley", "Himachal Pradesh", "A cold desert of white-washed monasteries",
    "Spiti is quiet, high and dramatic. Key Monastery sits on its hill above a braided river, with some of the clearest night skies in India.",
    ["adventure", "solo", "friends"], [5, 6, 7, 8, 9, 10], 6, 3600,
    ["Key and Tabo monasteries", "Chandratal lake camp", "Langza fossils and stargazing"]),
  d("manali", "Manali", "Himachal Pradesh", "Snow peaks, pine forests and cosy wooden stays",
    "The easy mountain trip: snowy views, cafes in Old Manali, and day trips to Solang and Atal Tunnel. Works for honeymooners, families and groups alike.",
    ["honeymoon", "family", "hills", "friends"], [3, 4, 5, 6, 12, 1, 2], 4, 3200,
    ["Solang Valley snow activities", "Old Manali cafes", "Atal Tunnel and Sissu"]),
  d("kashmir", "Srinagar & Gulmarg", "Jammu & Kashmir", "Houseboats on Dal Lake and snow at Gulmarg",
    "Shikara rides at dawn, a night on a houseboat, Mughal gardens and the gondola up to Gulmarg. Tulips in spring, snow in winter.",
    ["honeymoon", "family", "hills"], [3, 4, 5, 6, 9, 10, 12, 1, 2], 5, 4800,
    ["Dal Lake shikara and houseboat", "Gulmarg gondola", "Pahalgam and Betaab Valley"]),
  d("rishikesh", "Rishikesh", "Uttarakhand", "Rafting on the Ganga and sunrise yoga",
    "A river town for rafting, bungee, riverside cafes and the evening aarti at Triveni Ghat. Easy to pair with Mussoorie or Haridwar.",
    ["adventure", "friends", "solo", "heritage"], [9, 10, 11, 2, 3, 4, 5, 6], 3, 2800,
    ["White-water rafting", "Ganga aarti at Triveni Ghat", "Laxman Jhula and riverside cafes"]),
  d("jaipur", "Jaipur", "Rajasthan", "Forts, palaces and the Pink City bazaars",
    "Amber Fort, the City Palace, Hawa Mahal and the old bazaars. Add an elephant-village visit or a heritage hotel dinner.",
    ["heritage", "family", "friends", "honeymoon"], [10, 11, 12, 1, 2, 3], 3, 3400,
    ["Amber Fort at sunrise", "City Palace and Jantar Mantar", "Bazaars of the Pink City"]),
  d("jodhpur", "Jodhpur", "Rajasthan", "The Blue City under Mehrangarh Fort",
    "Walk the blue lanes below Mehrangarh, one of India's biggest forts. Stay in a haveli and take the zipline over the fort walls.",
    ["heritage", "honeymoon", "family"], [10, 11, 12, 1, 2, 3], 2, 3600,
    ["Mehrangarh Fort", "Blue lanes of the old city", "Umaid Bhawan and clock tower market"]),
  d("udaipur", "Udaipur", "Rajasthan", "Palaces on Lake Pichola",
    "India's most romantic city: sunset boat rides, the City Palace, and rooftop dinners facing the lake palace.",
    ["honeymoon", "heritage", "family"], [10, 11, 12, 1, 2, 3], 3, 4200,
    ["City Palace and Lake Pichola boat ride", "Sajjangarh sunset", "Rooftop dinner by the lake"]),
  d("varanasi", "Varanasi", "Uttar Pradesh", "Boats at sunrise and the Ganga aarti",
    "One of the oldest living cities. Sunrise boat rides along the ghats, the evening aarti, and lanes full of food and music.",
    ["heritage", "solo", "family"], [10, 11, 12, 1, 2, 3], 3, 2600,
    ["Sunrise boat ride on the ghats", "Dashashwamedh evening aarti", "Sarnath day trip"]),
  d("sikkim", "Gangtok & North Sikkim", "Sikkim", "Kanchenjunga, monasteries and mountain lakes",
    "Gangtok as a base for Tsomgo lake, Nathula and the high valleys of the north. Kanchenjunga shows itself on clear mornings.",
    ["adventure", "family", "hills", "honeymoon"], [3, 4, 5, 6, 9, 10, 11], 6, 3800,
    ["Tsomgo Lake and Nathu La", "Yumthang valley", "Rumtek monastery"]),
  d("darjeeling", "Darjeeling", "West Bengal", "Toy train, tea gardens and mountain sunrise",
    "Ride the toy train, walk through the tea estates and catch sunrise over the Himalaya from Tiger Hill.",
    ["hills", "family", "honeymoon", "heritage"], [3, 4, 5, 10, 11, 12], 4, 3000,
    ["Darjeeling Himalayan Railway", "Happy Valley tea estate", "Tiger Hill sunrise"]),
  d("kaziranga", "Kaziranga", "Assam", "One-horned rhinos on an elephant-grass plain",
    "Jeep safaris at dawn through the home of the one-horned rhino. Combine with Shillong and Cherrapunji for a full northeast loop.",
    ["wildlife", "family", "adventure"], [11, 12, 1, 2, 3, 4], 3, 4000,
    ["Early-morning jeep safari", "Rhino and elephant spotting", "Tea garden stay"]),
  d("hampi", "Hampi", "Karnataka", "The ruins of Vijayanagara among giant boulders",
    "A whole lost empire scattered over a boulder landscape: the stone chariot, Virupaksha temple, and sunset from Matanga Hill.",
    ["heritage", "friends", "solo", "adventure"], [10, 11, 12, 1, 2, 3], 3, 2400,
    ["Vittala Temple and stone chariot", "Sunset at Matanga Hill", "Coracle ride on the Tungabhadra"]),
  d("mysuru", "Mysuru", "Karnataka", "Palaces and a lit-up Sunday night",
    "A relaxed weekend from Bengaluru: the illuminated palace on Sundays, Chamundi Hill, and the markets. Easy to add Kabini or Coorg.",
    ["family", "heritage"], [10, 11, 12, 1, 2, 3], 2, 2600,
    ["Mysore Palace", "Chamundi Hill", "Devaraja market and filter coffee"]),
  d("kerala", "Alleppey Backwaters", "Kerala", "A night on a houseboat gliding through coconut canals",
    "Slow days on a kettuvallam houseboat, fresh fish, and canoe rides through narrow canals. Pair it with Munnar and Kochi.",
    ["honeymoon", "family", "friends", "beaches"], [9, 10, 11, 12, 1, 2, 3], 3, 3800,
    ["Overnight houseboat", "Village canoe ride", "Kerala meals on banana leaf"]),
  d("munnar", "Munnar", "Kerala", "Rolling tea gardens above the clouds",
    "Cool air and endless green hills. Visit the tea museum, Eravikulam for Nilgiri tahr, and sunrise at Top Station.",
    ["hills", "honeymoon", "family"], [9, 10, 11, 12, 1, 2, 3], 3, 3300,
    ["Tea plantation walks", "Eravikulam National Park", "Top Station sunrise"]),
  d("goa", "Goa", "Goa", "Shacks, sunsets and Portuguese lanes",
    "Beach days in the north, quiet coves in the south, and old Panjim lanes. Go between November and March for the best weather.",
    ["beaches", "friends", "honeymoon", "family"], [11, 12, 1, 2, 3], 4, 3500,
    ["Beach shacks and watersports", "Old Goa churches", "Sunset cruise on the Mandovi"]),
  d("andaman", "Andaman Islands", "Andaman & Nicobar", "White sand and glass-clear water",
    "Havelock and Neil Islands for white beaches, snorkelling and scuba. Radhanagar is regularly among Asia's best beaches.",
    ["beaches", "honeymoon", "adventure", "family"], [10, 11, 12, 1, 2, 3, 4, 5], 6, 5200,
    ["Radhanagar Beach", "Snorkelling and scuba at Elephant Beach", "Cellular Jail light and sound show"]),
];

export const bySlug = (slug: string) => destinations.find((x) => x.slug === slug);

export const styleLabels: Record<Style, string> = {
  honeymoon: "Honeymoon",
  adventure: "Adventure",
  family: "Family",
  solo: "Solo",
  friends: "Friends & group",
  hills: "Hill stations",
  wildlife: "Wildlife",
  beaches: "Beaches & islands",
  heritage: "Heritage & spiritual",
};

export const styleImage: Record<Style, string> = {
  honeymoon: "udaipur",
  adventure: "ladakh",
  family: "manali",
  solo: "spiti",
  friends: "goa",
  hills: "darjeeling",
  wildlife: "kaziranga",
  beaches: "andaman",
  heritage: "hampi",
};

export const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const transportLabels: Record<Transport, string> = {
  flight: "Flight",
  train: "Train",
  bus: "Bus",
  cab: "Private cab",
};

// Rough per-person price of reaching a stop, used for the builder's estimate only.
export const transportPrice: Record<Transport, number> = { flight: 6500, train: 1800, bus: 1200, cab: 2800 };

export const tierMultiplier: Record<Tier, number> = { economy: 1, comfort: 1.45, premium: 2.2 };

export const tierLabels: Record<Tier, string> = { economy: "Economy", comfort: "Comfort", premium: "Premium" };

export const tierBlurb: Record<Tier, string> = {
  economy: "Clean 3-star stays, shared transfers, the essentials done well",
  comfort: "4-star stays, private cab, a few curated experiences",
  premium: "Boutique and 5-star stays, private guide, priority access",
};
