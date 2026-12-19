export const categories = [
  {
    name: "Technology",
    slug: "technology",
    youtubeCategoryId: "28",
    query: "technology gadgets artificial intelligence"
  },
  {
    name: "Education",
    slug: "education",
    youtubeCategoryId: "27",
    query: "education explainers learning"
  },
  {
    name: "Gaming",
    slug: "gaming",
    youtubeCategoryId: "20",
    query: "gaming gameplay reviews"
  },
  {
    name: "Music",
    slug: "music",
    youtubeCategoryId: "10",
    query: "music official live"
  },
  {
    name: "Sports",
    slug: "sports",
    youtubeCategoryId: "17",
    query: "sports highlights analysis"
  },
  {
    name: "Movies",
    slug: "movies",
    youtubeCategoryId: "1",
    query: "movie trailers cinema"
  },
  {
    name: "News",
    slug: "news",
    youtubeCategoryId: "25",
    query: "world news explainers"
  },
  {
    name: "Science",
    slug: "science",
    youtubeCategoryId: "28",
    query: "science space physics biology"
  },
  {
    name: "Comedy",
    slug: "comedy",
    youtubeCategoryId: "23",
    query: "comedy standup sketches"
  },
  {
    name: "Travel",
    slug: "travel",
    youtubeCategoryId: "19",
    query: "travel guides destinations"
  },
  {
    name: "Programming",
    slug: "programming",
    youtubeCategoryId: "27",
    query: "programming web development tutorials"
  },
  {
    name: "Business",
    slug: "business",
    youtubeCategoryId: "27",
    query: "business startups finance strategy"
  }
];

export const getCategory = (value = "") => {
  const normalized = value.toString().trim().toLowerCase();
  return categories.find(
    (category) =>
      category.slug === normalized ||
      category.name.toLowerCase() === normalized
  );
};

export const getCategoryByYoutubeId = (categoryId) =>
  categories.find((category) => category.youtubeCategoryId === String(categoryId));
