const newlyUploadedVideos = [
  {
    id: 19,
    title: "Tirupati Vlog – Season 2 | Ep 1",
    category: "Devotional",
    series: "TIRUPATI VLOG",
    season: 2,
    totalSeasons: 2,
    episode: 1,
    totalEpisodes: 2,
    featured: false,
    mostViewed: false,
    views: "57",
    searchTerms: "Tirupati Vaikunta Dwara Darshan Season 2 Episode 1",
    thumbnail: "https://res.cloudinary.com/dbo0t5d3t/image/upload/v1796368712/Golden-hour_Tirupati_Darshan_poster_ydx2mt.png",
    youtube: "https://youtu.be/FPd-X7hl5BU",
    description: `“They say you can visit Tirupati only when Lord Venkateswara calls you.”

As 2026 draws to a close, a group of students unexpectedly receive tickets for the sacred Vaikunta Dwara Darshan. For them, the tickets feel like a blessing. Their final trip of the year will take them to Tirupati, together, for a darshan none of them saw coming.

Maybe this is what it feels like when Swami calls.`,
    dateAdded: "2026-12-29"
  },
  {
    id: 20,
    title: "Avengers: Doomsday – Fan Review",
    category: "Reviews",
    series: "MOVIE REVIEWS",
    episode: 3,
    totalEpisodes: 3,
    featured: false,
    mostViewed: false,
    views: "15",
    searchTerms: "Avengers Doomsday Fan Review Marvel Movie Review",
    duration: "8:50",
    thumbnail: "https://res.cloudinary.com/dbo0t5d3t/image/upload/v1796812409/Avengers-Doomsday-Fan-Review_s4pvlb.jpg",
    youtube: "https://youtu.be/8L3ZsEYvk_w",
    description: `Prapancha Yatrikudu gears up for an honest fan review of Avengers: Doomsday!
As Doctor Doom steps into the MCU spotlight and the multiverse faces its biggest collision yet, we break down the story, surprises, fan-favorite moments, and everything that makes Doomsday worth the hype.`,
    dateAdded: "2026-12-23"
  },
  {
    id: 16,
    title: "Mangalgiri Vlog – Season 2",
    category: "Devotional",
    series: "MANGALAGIRI VLOG",
    season: 2,
    totalSeasons: 2,
    episode: 1,
    totalEpisodes: 1,
    featured: false,
    mostViewed: false,
    views: "45",
    searchTerms: "Karthika Deepostavam Karthika Deepotsavam",
    duration: "33:10",
    thumbnail: "https://res.cloudinary.com/dbo0t5d3t/image/upload/v1795446971/Karthika_Deepostavam_2026_Temple_Keepsake_qv5qrr.png",
    youtube: "https://youtu.be/KcpbZ0FK3LQ?si=wFgk9JmaG1HE01Iq",
    description: `A group of final-year friends sets out on a memorable journey to Mangalagiri for their college-organized Karthika Deepotsavam, marking their first last event of college life. Amidst celebrations, friendship, and nostalgia, the occasion holds a special meaning for a vlogger returning to the very temple where his journey first began.
Same Place. Same Temple. Where It All Began, and a New Chapter Unfolds.`,
    dateAdded: "2026-11-23"
  }
];

// Automatically merge into global videos list if available without duplicating
if (typeof videos !== 'undefined' && Array.isArray(videos)) {
  newlyUploadedVideos.forEach(nv => {
    if (!videos.some(v => v.id === nv.id)) {
      videos.push(nv);
    }
  });
}

// Export standard for both ES Modules and script tag inclusion
if (typeof module !== 'undefined' && module.exports) {
  module.exports = newlyUploadedVideos;
}
