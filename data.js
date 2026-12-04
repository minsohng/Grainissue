// GRAIN ISSUE data — photos and posts are added here when published.
// photo: { file: "<Cloudinary URL>", cap: "카메라 · 필름", tags: ["태그"] }
// 사진 원본은 Cloudinary에 저장하고, 여기에는 Cloudinary 주소만 기록한다.
// post:  { slug: "posts/파일명.html", title: "제목", date: "2026. 12. 03", excerpt: "요약", tags: ["태그"] }
window.BLOG_DATA = {
  photos: [
    {
      file: "https://res.cloudinary.com/go83epgp/image/upload/v1796340527/grainissue/l1002332.jpg",
      cap: "LEICA M11-P",
      tags: ["cat", "greece"]
    },
    {
      file: "https://res.cloudinary.com/go83epgp/image/upload/v1796347529/grainissue/E99B8D9F-C7FF-47E1-8616-7F4BB744A8F8-photo-611DB943-DC6D-47B8-8DBD-7EB59E1989F0.jpg",
      cap: "LEICA MP · KODAK EKTACOLOR 400",
      tags: ["greece", "santorini", "film"]
    },
    {
      file: "https://res.cloudinary.com/go83epgp/image/upload/v1796365981/grainissue/AC9D598E-C8CC-42CB-9C46-9C56049AD57B-photo-0E3744A1-ABF9-4B51-8472-CB35F6633610.jpg",
      cap: "LEICA MP · KODAK EKTACOLOR 400",
      tags: ["greece", "santorini", "film"]
    },
    {
      file: "https://res.cloudinary.com/go83epgp/image/upload/v1796365989/grainissue/7CE10591-75EC-4510-93C9-6261E24B1206-photo-5B45FE39-77D7-4C6B-AB59-8A626B90FC61.jpg",
      cap: "LEICA MP · KODAK EKTACOLOR 400",
      tags: ["greece", "santorini", "film"]
    }
  ],
  posts: [
    {
      slug: "posts/greece-film-trip.html",
      title: "그리스 필름 여행",
      date: "2026. 12. 03",
      excerpt: "라이카 MP로 기록한 그리스의 모습. 산토리니의 하얀 골목과 교회를 필름에 담았습니다.",
      tags: ["greece", "santorini", "film"]
    },
    {
      slug: "posts/welcome.html",
      title: "GRAIN ISSUE를 시작합니다",
      date: "2026. 12. 03",
      excerpt: "필름으로 찍은 사진과 짧은 기록을 모아두는 개인 블로그를 시작합니다.",
      tags: ["notice"]
    }
  ]
};
