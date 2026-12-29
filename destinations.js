/**
 * Vlog Destinations Registry & Dynamic Video Resolver
 *
 * Connects geographical destinations to the existing `videos` array without
 * duplicating or modifying video records. Future vlogs can also specify
 * `destination: "Kerala"` or `destinations: ["Ahobilam", "Mahanandi"]`
 * directly on the video object to be automatically mapped.
 */

const vlogDestinations = [
  {
    id: 'vijayawada',
    name: 'Vijayawada',
    state: 'Andhra Pradesh',
    types: ['Devotional Places'],
    coords: [16.5062, 80.6480],
    markerIcon: 'fa-om',
    markerColor: '#E50914',
    description:
      'Along the banks of the Krishna River and home to Kanaka Durga Temple, Vijayawada hosts the iconic 36 km National Youth Day D2D Walk from Guntur.',
    matchRules: {
      videoIds: [9, 17],
      series: ['VIJAYAWADA VLOG'],
      keywords: ['vijayawada', 'd2d walk']
    }
  },
  {
    id: 'mangalagiri',
    name: 'Mangalagiri',
    state: 'Andhra Pradesh',
    types: ['Devotional Places'],
    coords: [16.4307, 80.5525],
    markerIcon: 'fa-om',
    markerColor: '#f39c12',
    description:
      'Famous for the sacred Panakala Lakshmi Narasimha Swamy Temple nestled on a hill, Mangalagiri is where the vlogging journey began and returned for Karthika Deepotsavam.',
    matchRules: {
      videoIds: [2, 16],
      series: ['MANGALAGIRI VLOG'],
      keywords: ['mangalagiri', 'mangalgiri']
    }
  },
  {
    id: 'srisailam',
    name: 'Srisailam',
    state: 'Andhra Pradesh',
    types: ['Devotional Places', 'Travel Destinations'],
    coords: [16.0737, 78.8687],
    markerIcon: 'fa-om',
    markerColor: '#e67e22',
    description:
      'Set deep within the Nallamala forest hills by the Krishna River, Srisailam is one of the twelve sacred Jyotirlinga shrines of Lord Mallikarjuna.',
    matchRules: {
      videoIds: [3, 4],
      series: ['SRISAILAM VLOG'],
      keywords: ['srisailam']
    }
  },
  {
    id: 'ahobilam',
    name: 'Ahobilam',
    state: 'Andhra Pradesh',
    types: ['Devotional Places', 'Travel Destinations'],
    coords: [15.1342, 78.6725],
    markerIcon: 'fa-mountain',
    markerColor: '#ff4757',
    description:
      'Nestled in the rugged Nallamala hills, Ahobilam is the sacred abode of the Nava Narasimha temples and the challenging trek to the legendary Ugra Stambham.',
    matchRules: {
      videoIds: [12, 13],
      series: ['MAHANANDI AND AHOBILAM'],
      keywords: ['ahobilam', 'ugra stambham']
    }
  },
  {
    id: 'mahanandi',
    name: 'Mahanandi',
    state: 'Andhra Pradesh',
    types: ['Devotional Places', 'Travel Destinations'],
    coords: [15.4716, 78.6258],
    markerIcon: 'fa-om',
    markerColor: '#1abc9c',
    description:
      'Surrounded by lush Nallamala forests in Nandyal district, Mahanandi is renowned for its crystal-clear perennial springs and ancient Shiva temple.',
    matchRules: {
      videoIds: [12],
      series: [],
      keywords: ['mahanandi']
    }
  },
  {
    id: 'kerala',
    name: 'Kerala',
    state: 'Kerala',
    types: ['Travel Destinations'],
    coords: [10.1632, 76.6413],
    markerIcon: 'fa-mountain',
    markerColor: '#2ecc71',
    description:
      'God’s Own Country—an unforgettable out-of-state CSE branch industrial tour filled with misty hills, backwaters, beaches, and lifelong memories.',
    matchRules: {
      videoIds: [5, 6],
      series: ['KERALA VLOG'],
      keywords: ['kerala']
    }
  },
  {
    id: 'tirupati',
    name: 'Tirupati',
    state: 'Andhra Pradesh',
    types: ['Devotional Places'],
    coords: [13.6288, 79.4192],
    markerIcon: 'fa-om',
    markerColor: '#9b59b6',
    description:
      'The sacred hills of Tirumala and Tirupati, home to Lord Venkateswara—where the very first group trip sparked countless vlogs and returned in Season 2 for the sacred Vaikunta Dwara Darshan.',
    matchRules: {
      videoIds: [7, 19, 21],
      series: ['TIRUPATI VLOG'],
      keywords: ['tirupati', 'tirumala']
    }
  },
  {
    id: 'kondaveedu',
    name: 'Kondaveedu',
    state: 'Andhra Pradesh',
    types: ['Travel Destinations'],
    coords: [16.2591, 80.2647],
    markerIcon: 'fa-mountain',
    markerColor: '#3498db',
    description:
      'Historic hilltop fort in Guntur district offering panoramic valley views, stone trails, and our very first trekking adventure.',
    matchRules: {
      videoIds: [8],
      series: ['KONDAVEEDU VLOG'],
      keywords: ['kondaveedu']
    }
  },
  {
    id: 'ponnur',
    name: 'Ponnur',
    state: 'Andhra Pradesh',
    types: ['Devotional Places', 'Travel Destinations'],
    coords: [16.0667, 80.5500],
    markerIcon: 'fa-om',
    markerColor: '#e84393',
    description:
      'A scenic and spiritual town in Guntur district, Andhra Pradesh, featured in the UCSR Vlogs photo gallery.',
    image: 'https://apisgp1.pcloud.com/getpubthumb?code=XZsm0sJZvojtW5NQ8JyeWuEpibOguVOE75dk&fileid=96994414482&size=1600x1200&crop=0&type=jpg',
    photos: [
      'https://apisgp1.pcloud.com/getpubthumb?code=XZsm0sJZvojtW5NQ8JyeWuEpibOguVOE75dk&fileid=96994414482&size=1600x1200&crop=0&type=jpg',
      'https://apisgp1.pcloud.com/getpubthumb?code=XZQh0sJZcD2fjgubJoJs3FBoCG1lHu3t0IWk&fileid=96994975241&size=1600x1200&crop=0&type=jpg',
      'https://apisgp1.pcloud.com/getpubthumb?code=XZbh0sJZloY7BL43SeSRbv1wP8q59Fug0Uz7&fileid=96994974945&size=1600x1200&crop=0&type=jpg'
    ],
    matchRules: {
      videoIds: [],
      series: [],
      keywords: ['ponnur']
    }
  },
  {
    id: 'annavaram',
    name: 'Annavaram',
    state: 'Andhra Pradesh',
    types: ['Devotional Places'],
    coords: [17.2999, 82.4024],
    markerIcon: 'fa-om',
    markerColor: '#ff6b35',
    description:
      'Home to the sacred Sri Veera Venkata Satyanarayana Swamy Temple atop Ratnagiri Hill in Andhra Pradesh, featured in the UCSR Vlogs photo gallery.',
    image: 'https://apisgp1.pcloud.com/getpubthumb?code=XZfsKsJZNgdUTGGL5uSDtsF9zgGfVXm4fv5y&fileid=97083966472&size=1600x1200&crop=0&type=jpg',
    photos: [
      'https://apisgp1.pcloud.com/getpubthumb?code=XZfsKsJZNgdUTGGL5uSDtsF9zgGfVXm4fv5y&fileid=97083966472&size=1600x1200&crop=0&type=jpg'
    ],
    matchRules: {
      videoIds: [],
      series: [],
      keywords: ['annavaram']
    }
  },
  {
    id: 'amaravati',
    name: 'Amaravati',
    state: 'Andhra Pradesh',
    types: ['Devotional Places', 'Travel Destinations'],
    coords: [16.5809, 80.3589],
    markerIcon: 'fa-om',
    markerColor: '#00a8ff',
    description:
      'Situated along the Krishna River in Andhra Pradesh, Amaravati is home to the sacred Amareswara Swamy Temple (one of the Pancharama Kshetras) and historic heritage, featured in the UCSR Vlogs photo gallery.',
    image: 'https://apisgp1.pcloud.com/getpubthumb?code=XZdtfDJZ5MeQiTrtLoLPMcIvtY9fUubGFKsk&fileid=97314785064&size=3280x1476&crop=0&type=jpg',
    photos: [
      'https://apisgp1.pcloud.com/getpubthumb?code=XZdtfDJZ5MeQiTrtLoLPMcIvtY9fUubGFKsk&fileid=97314785064&size=3280x1476&crop=0&type=jpg'
    ],
    matchRules: {
      videoIds: [],
      series: [],
      keywords: ['amaravati', 'amaravathi']
    }
  }
];

/**
 * Resolve all videos from the global `videos` list that belong to a destination.
 * Supports explicit `video.destination` / `video.destinations` fields on video
 * records as well as `matchRules` (IDs, series, keywords) for dynamic integration.
 */
function getVideosForDestination(destination, allVideos) {
  if (!destination || !Array.isArray(allVideos)) return [];

  const destIdLower = destination.id.toLowerCase();
  const destNameLower = destination.name.toLowerCase();
  const rules = destination.matchRules || {};
  const idSet = new Set(rules.videoIds || []);
  const seriesSet = new Set((rules.series || []).map(s => s.toLowerCase()));
  const keywords = (rules.keywords || []).map(k => k.toLowerCase());

  const seenIds = new Set();
  const matched = [];

  for (const video of allVideos) {
    if (!video || seenIds.has(video.id)) continue;

    let isMatch = false;

    // 1. Explicit destination property on video record (for future/admin-tagged vlogs)
    if (typeof video.destination === 'string') {
      const vd = video.destination.trim().toLowerCase();
      if (vd === destIdLower || vd === destNameLower) isMatch = true;
    }
    if (!isMatch && Array.isArray(video.destinations)) {
      isMatch = video.destinations.some(d => {
        const vd = String(d).trim().toLowerCase();
        return vd === destIdLower || vd === destNameLower;
      });
    }

    // 2. Configured video IDs
    if (!isMatch && idSet.has(video.id)) {
      isMatch = true;
    }

    // 3. Configured series match
    if (!isMatch && video.series && seriesSet.has(video.series.toLowerCase())) {
      isMatch = true;
    }

    // 4. Keyword match on title / searchTerms
    if (!isMatch && keywords.length > 0) {
      const text = `${video.title || ''} ${video.searchTerms || ''}`.toLowerCase();
      if (keywords.some(kw => text.includes(kw))) {
        isMatch = true;
      }
    }

    if (isMatch) {
      seenIds.add(video.id);
      matched.push(video);
    }
  }

  return matched;
}

/**
 * Parse view count strings (e.g., "142", "1.1k", "Uploading Soon") into a number.
 */
function parseViewCount(viewsValue) {
  if (typeof viewsValue === 'number' && !Number.isNaN(viewsValue)) return viewsValue;
  if (typeof viewsValue !== 'string') return 0;

  const trimmed = viewsValue.trim().toLowerCase();
  if (!trimmed || trimmed === 'uploading soon') return 0;

  if (trimmed.endsWith('k')) {
    const num = parseFloat(trimmed.slice(0, -1));
    return Number.isNaN(num) ? 0 : Math.round(num * 1000);
  }
  if (trimmed.endsWith('m')) {
    const num = parseFloat(trimmed.slice(0, -1));
    return Number.isNaN(num) ? 0 : Math.round(num * 1000000);
  }

  const parsed = parseInt(trimmed.replace(/,/g, ''), 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

