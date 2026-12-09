const newlyUploadedVideos = [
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
  },
  {
    id: 18,
    title: "Ramayana Part-1",
    category: "Reviews",
    series: "MOVIE REVIEWS",
    episode: 2,
    totalEpisodes: 3,
    featured: false,
    mostViewed: false,
    views: "20",
    searchTerms: "Ramayana Part-1 Ramayana Part 1 Movie Review",
    duration: "9:51",
    thumbnail: "https://res.cloudinary.com/dbo0t5d3t/image/upload/v1795930650/Ramayana_p6asau.png",
    youtube: "https://youtu.be/vQvmEQ9hbgU",
    description: `Prapancha Yatrikudu brings you an honest review of Ramayana Part-1 — my second movie review on the channel!
From the grand visual storytelling and powerful performances to the standout cinematic moments, we break down what makes this epic adaptation worth experiencing.
Have a watch and share your thoughts in the comments!`,
    dateAdded: "2026-11-05"
  },
  {
    id: 15,
    title: "PARADISE REVIEW",
    category: "Reviews",
    series: "MOVIE REVIEWS",
    episode: 1,
    totalEpisodes: 3,
    featured: false,
    mostViewed: false,
    views: "41",
    searchTerms: "Paradise Movie Review",
    duration: "5:20",
    thumbnail: "https://res.cloudinary.com/dbo0t5d3t/image/upload/v1791006507/Paradise_review_kgvmqn.png",
    youtube: "https://youtu.be/FMMexZdyPuk?si=mKvEkiClkVAVWBtV",
    description: `Prapancha Yatrikudu gives an in-depth review of the movie Paradise.
Unpacking the storyline, performances, and key cinematic highlights in this engaging video review.
Join the journey as we share honest insights and thoughts on Paradise.`,
    dateAdded: "2026-10-02"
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
