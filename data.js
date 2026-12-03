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
    }
  ],
  posts: [
    {
      slug: "posts/welcome.html",
      title: "GRAIN ISSUE를 시작합니다",
      date: "2026. 12. 03",
      excerpt: "필름으로 찍은 사진과 짧은 기록을 모아두는 개인 블로그를 시작합니다.",
      tags: ["notice"]
    }
  ]
};
