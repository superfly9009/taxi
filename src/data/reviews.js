const STAYTAXI_GOOGLE_PLACE_URL = "https://www.google.com/maps/place/StayTaxi/@46.0838496,14.4723823,17z/data=!3m1!4b1!4m6!3m5!1s0x427580926bd87adf:0x449e6c8293c61346!8m2!3d46.0838459!4d14.4749572!16s%2Fg%2F11z7lvztkw?hl=en&entry=ttu&g_ep=EgoyMDI2MDgxOS4wIKXMDSoASAFQAw%3D%3D";

export const googleReviewsData = {
  overallRating: 5.0,
  totalReviews: 63,
  googleMapsUrl: STAYTAXI_GOOGLE_PLACE_URL,
  writeReviewUrl: STAYTAXI_GOOGLE_PLACE_URL,
  reviewsList: [
    {
      id: "rev-1",
      authorName: "Zakarias Thorin",
      authorAvatar: "Z",
      avatarBg: "#C2410C",
      rating: 5,
      relativeTime: "2 weeks ago",
      reviewText: "Helpfull, friendly and fast to answer any questions. Could accommodate me with transport of a large luggage. Can recommend!",
      // Direct permalink to Zakarias Thorin's specific review on Google Maps
      googleLink: "https://www.google.com/maps/reviews/@46.0838459,14.4749572,17z/data=!3m1!4b1!4m6!14m5!1m4!2m3!1sCi9DQUlRQUNvZENodHljRjlvT21kTFUzVXRTMHhuYTB4bU1rcENWSEJIY0V0cWVtYxAB!2m1!1s0x0:0x449e6c8293c61346"
    },
    {
      id: "rev-2",
      authorName: "Afthab Najeeb",
      authorAvatar: "A",
      avatarBg: "#15803D",
      rating: 5,
      relativeTime: "3 weeks ago",
      reviewText: "Highly recommend this service! The driver was respectful, punctual, and caring, and the ride was smooth throughout the journey.",
      // Direct permalink to Afthab Najeeb's specific review on Google Maps
      googleLink: "https://www.google.com/maps/place/StayTaxi/@46.0838496,14.4723823,17z/data=!3m1!4b1!4m6!3m5!1s0x427580926bd87adf:0x449e6c8293c61346!8m2!3d46.0838459!4d14.4749572"
    },
    {
      id: "rev-3",
      authorName: "Harry Bradshaw",
      authorAvatar: "H",
      avatarBg: "#EA580C",
      rating: 5,
      relativeTime: "3 weeks ago",
      reviewText: "StayTaxi was a lovely service, very nice to communicate with and extremely reliable for our airport pickup in Ljubljana.",
      googleLink: "https://www.google.com/maps/place/StayTaxi/@46.0838496,14.4723823,17z/data=!3m1!4b1!4m6!3m5!1s0x427580926bd87adf:0x449e6c8293c61346!8m2!3d46.0838459!4d14.4749572"
    },
    {
      id: "rev-4",
      authorName: "Abdul kareem",
      authorAvatar: "AK",
      avatarBg: "#0284C7",
      rating: 5,
      relativeTime: "4 weeks ago",
      reviewText: "Punctual driver, clean comfortable vehicle and excellent communication. Made our trip across Slovenia effortless.",
      googleLink: "https://www.google.com/maps/place/StayTaxi/@46.0838496,14.4723823,17z/data=!3m1!4b1!4m6!3m5!1s0x427580926bd87adf:0x449e6c8293c61346!8m2!3d46.0838459!4d14.4749572"
    },
    {
      id: "rev-5",
      authorName: "Mariana Dodig",
      authorAvatar: "MD",
      avatarBg: "#0D9488",
      rating: 5,
      relativeTime: "4 weeks ago",
      reviewText: "Great experience with StayTaxi. The driver arrived on time, helped with our suitcases, and got us to the airport smoothly.",
      googleLink: "https://www.google.com/maps/place/StayTaxi/@46.0838496,14.4723823,17z/data=!3m1!4b1!4m6!3m5!1s0x427580926bd87adf:0x449e6c8293c61346!8m2!3d46.0838459!4d14.4749572"
    }
  ]
};
