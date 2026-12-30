import { guides } from "./guideData.js";
import { slides } from "../data/projects.js";
const imgs = import.meta.glob("./img/*.{jpg,png}", {
  eager: true,
  import: "default",
});
function site(id, x) {
  const s = slides.find((p) => p.id === id),
    src = (i) => imgs[`./img/${id}-${i}.jpg`];
  const { tour, ...guide } = guides[id] || {};
  const features =
    tour?.map(
      ([key, title, short, long, shot, crop, point, hint, link, url]) => ({
        key,
        title,
        short,
        long,
        shot,
        crop,
        point,
        hint,
        link,
        url,
      }),
    ) ||
    x.features ||
    [];
  return {
    id,
    background: s.background,
    name: s.name,
    url: s.url,
    socials: s.socials || [],
    ...x,
    ...guide,
    features,
    aboutImage: x.aboutImage ?? src(2),
    logo: imgs[`./img/logo-${id}.png`],
    shots: x.captions.map((caption, i) => ({
      src: src(i),
      caption: s.name + " — " + caption,
      tall: false,
    })),
  };
}
export const sites = [
  site("genzes", {
    category: "Social networking",
    headline: "Share your world. Find your people.",
    tagline: "A social media app for creators, brands and communities.",
    overview:
      "Find creators who share your interests and publish your own photos, reels and stories on GENZES.",
    primary: "Visit GENZES",
    faq: [
      [
        "Where do I get GENZES?",
        "The official website links to the app on Google Play.",
      ],
      [
        "Can I post more than video?",
        "Yes. Photos and stories are supported too.",
      ],
      [
        "Will I earn money?",
        "Rewards and brand deals are described on the site, but eligibility applies and income is not guaranteed.",
      ],
    ],
    captions: [
      "Homepage introduction",
      "Platform principles",
      "Why GENZES",
    ],
  }),
  site("webmok", {
    category: "Digital marketing and training",
    headline: "Grow online. Learn marketing.",
    tagline: "Marketing services, websites and practical courses.",
    overview:
      "Bring a website or campaign to Webmok, or learn how to build one through practical training in Rohtak.",
    primary: "Visit Webmok",
    faq: [
      [
        "What can a business ask about?",
        "Web design and development, SEO, pay-per-click, social media, email and content marketing.",
      ],
      [
        "Is there a demo class?",
        "The website invites visitors to request a free demo.",
      ],
      [
        "Where is Webmok?",
        "1st Floor, 129 L, near Power House, Model Town, Rohtak, Haryana.",
      ],
    ],
    captions: [
      "Services and enquiry panel",
      "Callback and review listings",
      "Service overview",
    ],
  }),
  site("multiclout-jobs", {
    category: "Careers and recruitment",
    headline: "Find your first job.",
    inlineHeadline: true,
    tagline: "Job search, CV submission and career guidance.",
    overview:
      "Search openings for freshers, share your CV and get guidance before your first interview.",
    primary: "Visit Multiclout Jobs",
    faq: [
      [
        "Can I apply without experience?",
        "Yes. There is a freshers search and an experience filter.",
      ],
      [
        "Is a job guaranteed?",
        "No. Submitting a CV does not guarantee an interview or a job.",
      ],
      [
        "Do I have to pay for a job?",
        "The site warns that you are not required to pay the company for getting a job.",
      ],
    ],
    captions: [
      "Job search",
      "Career guidance and CV shortcut",
      "Opportunities and popular searches",
    ],
  }),
];
