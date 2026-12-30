import { slides } from "../shared/projects.js";

// Layout numbers used by the three seeded detail pages.
export const guides = { genzes: { layout: 0 }, webmok: { layout: 1 }, "multiclout-jobs": { layout: 2 } };

// Static guide content for each website.
const guideData = {
  genzes: {
    about:
      "Post a finished project, share the steps behind it and meet creators working on similar ideas.",
    why: "From a first post to a following",
    benefits: [
      [
        "play",
        "Tell a story in different formats",
        "Share a finished photo, a short reel of your process or a story from behind the scenes.",
      ],
      [
        "people",
        "Find your community",
        "Follow people whose work you enjoy. A question on a post can be the start of a conversation about a shared interest.",
      ],
      [
        "star",
        "Make your work easy to find",
        "Keep related posts together on your profile so new visitors can explore more of what you make.",
      ],
    ],
    paths: [
      [
        "Creators",
        "Show how you made it",
        "Pair a finished piece with a short clip of the process. Give people a reason to follow the next part.",
        "post",
      ],
      [
        "Communities",
        "Start a conversation",
        "Find a post about a shared interest and ask a specific question. Follow the people you want to hear from again.",
        "connect",
      ],
      [
        "Brands",
        "Explore a creator’s work",
        "Read a creator’s recent posts and replies to see whether their style and audience suit your project.",
        "profile",
      ],
    ],
    proof: [
      "Publisher details",
      "The Google Play listing names Multiclout as the publisher. Check the listing for app permissions and support information.",
      "View app information",
      "https://play.google.com/store/apps/details?id=com.genzes.app",
    ],
    tour: [
      [
        "post",
        "Create and share",
        "Publish in a format that fits",
        "Start with a photo of the finished piece. Turn the steps into a short reel, then share a story asking what viewers would like to see next.",
        2,
        [1, 23, 24, 70],
        [6, 37],
        "The video tile describes the formats you can publish in the app.",
      ],
      [
        "connect",
        "Find people",
        "Follow a shared interest",
        "Find someone working on a similar project. Ask how they solved a problem you ran into, then follow their next update.",
        2,
        [26, 23, 24, 70],
        [30, 37],
        "This tile introduces following, interaction and collaboration.",
      ],
      [
        "profile",
        "Build a profile",
        "Give visitors a reason to return",
        "Choose a recurring theme for your posts. Someone who discovers one clip can visit your profile to see more.",
        2,
        [50, 23, 24, 70],
        [55, 37],
        "The profile tile explains how creators can build an audience.",
      ],
      [
        "rewards",
        "Creator rewards",
        "Check the terms before you plan",
        "GENZES mentions rewards and brand partnerships. Ask about eligibility and payout conditions before relying on them. Earnings are not guaranteed.",
        2,
        [75, 23, 24, 70],
        [80, 37],
        "The rewards tile is an overview. It does not specify payout terms.",
      ],
    ],
    views: [0, 2],
    steps: [
      [
        "Discover",
        "Explore a subject you care about and follow a creator you like.",
      ],
      ["Create", "Choose a photo, reel or story and give it a clear caption."],
      [
        "Connect",
        "Respond to questions and use the feedback to plan your next post.",
      ],
    ],
  },
  webmok: {
    about:
      "Bring a business brief for help with a campaign, or choose a course to practise the skills yourself.",
    why: "A project or a new skill?",
    benefits: [
      [
        "grid",
        "Plan the whole customer journey",
        "Discuss how someone will find your business, what they should see on the page and how they can get in touch.",
      ],
      [
        "search",
        "Separate organic and paid search",
        "Compare work on your website with a paid campaign. Ask for separate estimates for service fees and ad spend.",
      ],
      [
        "book",
        "Try a class first",
        "Use the demo option to ask about the syllabus, projects and support before choosing a course.",
      ],
    ],
    paths: [
      [
        "Business owners",
        "Turn visits into enquiries",
        "Start with one goal, such as appointment requests. Ask how the website and campaign would work together to reach it.",
        "design",
      ],
      [
        "Students",
        "Compare courses by project",
        "Pick a task you want to learn, such as building a landing page. Ask to see what you would make in a demo class.",
        "training",
      ],
      [
        "Working professionals",
        "Find a format that fits",
        "Ask about workshop dates, online options and how much practice time you’ll need each week.",
        "workshops",
      ],
    ],
    proof: [
      "Visit the team",
      "Webmok lists its Rohtak office at 129 L, first floor, near Power House, Model Town, Haryana. Confirm timings before visiting.",
      "Check contact details",
      "https://webmok.com/",
    ],
    tour: [
      [
        "design",
        "Web Design",
        "Plan the page around one action",
        "Decide whether visitors should book, call or request a quote. Bring a few examples and a list of pages to discuss with the team.",
        0,
        [19, 69, 47, 31],
        [36, 78],
        "Website Design is one of the service shortcuts below the headline.",
        "View web design services",
        "https://www.webmok.com/services/web-design",
      ],
      [
        "search",
        "SEO & Ads",
        "Compare SEO with paid search",
        "SEO helps people find your pages in search results. Paid search puts a campaign in front of people looking for specific terms. Ask how each will be measured.",
        0,
        [3, 69, 47, 31],
        [20, 78],
        "The Google Ads shortcut marks the paid search option.",
        "Explore paid search",
        "https://www.webmok.com/services/pay-per-click-ppc",
      ],
      [
        "social",
        "Social Media",
        "Plan content for a specific audience",
        "Share the channels you already use and the customers you want to reach. Ask who will prepare the posts, approve them and respond to enquiries.",
        0,
        [3, 69, 47, 31],
        [17, 78],
        "The social media shortcut is the first tile in this row.",
        "View social media services",
        "https://www.webmok.com/services/social-media-marketing",
      ],
      [
        "training",
        "Courses",
        "Compare hands-on subjects",
        "Explore digital marketing, web design, SEO and video editing. Ask which projects are included and whether you need prior experience.",
        0,
        [29, 5, 39, 30],
        [45, 26],
        "Open Training to compare available subjects.",
      ],
      [
        "workshops",
        "Online learning",
        "Check the format before booking",
        "Ask which topics are available online, when the next session runs and whether you can attend a demonstration.",
        0,
        [50, 5, 49, 30],
        [73, 26],
        "Look for Online and Workshop in the main navigation.",
      ],
    ],
    views: [0, 2],
    steps: [
      [
        "Define your goal",
        "Describe the result you need or the skill you want to learn.",
      ],
      [
        "Compare options",
        "Check services for business projects or training for classes.",
      ],
      [
        "Talk to the team",
        "Request a callback or demo and confirm fees, timing and scope.",
      ],
    ],
  },
  "multiclout-jobs": {
    about:
      "Compare entry-level roles, submit your CV and get help explaining your projects in an interview.",
    why: "A starting point after college",
    benefits: [
      [
        "search",
        "Narrow the search",
        "Combine a role, experience level and location so you spend less time reviewing unsuitable openings.",
      ],
      [
        "grid",
        "Prepare one CV",
        "Keep a recent CV and your contact details ready for the registration form. Check both before submitting.",
      ],
      [
        "people",
        "Prepare for interviews",
        "Use career guidance to practise explaining your projects, skills and preferred role.",
      ],
    ],
    paths: [
      [
        "Students",
        "Find a direction",
        "Compare the skills in two entry-level roles with your coursework. Bring the gaps to a career guidance conversation.",
        "advice",
      ],
      [
        "Fresh graduates",
        "Look for a first role",
        "Start with the fresher shortcut, then narrow by city and role. Check experience requirements before sharing a CV.",
        "popular",
      ],
      [
        "Job seekers",
        "Refine an existing search",
        "Enter a job title or company, choose your experience and location, then compare the openings that match.",
        "search",
      ],
    ],
    proof: [
      "Candidate safety",
      "Multiclout Jobs says it never charges candidates for interviews or employment. If someone asks for payment, stop and verify the request directly with the company.",
      "Visit the jobs portal",
      "https://jobs.multiclout.com/",
    ],
    tour: [
      [
        "search",
        "Search jobs",
        "Filter the list before applying",
        "Enter a role or company, choose your experience level and add a location. Try a broader job title if the results are too narrow.",
        0,
        [9, 46, 82, 22],
        [49, 57],
        "Choose your level in Experience, then use Search Jobs.",
      ],
      [
        "cv",
        "CV upload",
        "Know where to submit your CV",
        "Use the upload button on the jobs portal to start registration. Prepare a current CV and check your contact details before submitting.",
        1,
        [7, 0, 86, 54],
        [36, 41],
        "Upload Your CV opens the next step on the jobs portal. This image shows the button only.",
      ],
      [
        "advice",
        "Career guidance",
        "Prepare for an interview",
        "Choose a role you’re interested in. Ask for help describing your skills, improving your résumé or practising interview answers.",
        1,
        [7, 0, 57, 34],
        [35, 24],
        "The career guidance card describes the support available.",
      ],
      [
        "updates",
        "Hiring updates",
        "Know what happens next",
        "The team contacts selected applicants with interview and hiring updates. Keep the contact details on your CV up to date.",
        0,
        [36, 65, 57, 31],
        [84, 89],
        "Track Job Updates explains how shortlisted applicants hear back.",
      ],
      [
        "popular",
        "Popular searches",
        "Browse by work preference",
        "Compare fresher, work-from-home, part-time and full-time listings. Open a role to check its location and eligibility.",
        2,
        [8, 38, 84, 61],
        [23, 68],
        "Jobs for Freshers is the first shortcut in Popular Searches.",
      ],
    ],
    views: [0, 1, 2],
    steps: [
      [
        "Find a role",
        "Use a job title, location or a popular search to shortlist opportunities.",
      ],
      [
        "Share your CV",
        "Open the portal’s CV form and confirm your contact details.",
      ],
      [
        "Prepare",
        "Practise explaining relevant projects while you wait for a response.",
      ],
    ],
  },
};


const imgs = import.meta.glob("./img/*.{jpg,png}", {
  eager: true,
  import: "default",
});

function site(id, x) {
  const s = slides.find((p) => p.id === id),
    src = (i) => imgs[`./img/${id}-${i}.jpg`];
  const { tour, ...guide } = guideData[id] || {};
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
