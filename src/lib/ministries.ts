import type { LucideIcon } from "lucide-react";
import {
  Music,
  Camera,
  Users,
  Heart,
  Baby,
  HandHeart,
  BookOpen,
  Mic,
  Headphones,
  UserCheck,
} from "lucide-react";

export interface Ministry {
  slug: string;
  icon: LucideIcon;
  title: string;
  tagline: string;
  description: string;
  /** A second, deeper paragraph for the detail page. */
  extended: string;
  /** One line: who this ministry is for. */
  audience: string;
  highlights: string[];
  color: string;
  leader: string;
  meetingTime: string;
  contact: string;
  image: string;
  /** Extra photos shown in the detail-page gallery. */
  gallery: string[];
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80`;

export const ministries: Ministry[] = [
  {
    slug: "praise-worship",
    icon: Music,
    title: "Praise & Worship",
    tagline: "Spirit-filled worship that ushers you into God's presence.",
    description:
      "Leading the congregation in powerful worship experiences through music, song, and spiritual expression that connects hearts to God. Our worship team creates an atmosphere where believers can encounter God's presence through contemporary and traditional worship styles.",
    highlights: [
      "Lead Sunday worship and special-event praise sessions",
      "Weekly rehearsals with vocal and instrumental coaching",
      "Auditions open to committed members with musical gifting",
    ],
    extended:
      "From Sunday celebration to Dominion Summit nights, the worship team carries the sound of the house. Rehearsals run weekly and cover vocal blending, instrumentation and the flow of a live service, so every singer and instrumentalist grows in both skill and spiritual sensitivity.",
    audience: "Singers, instrumentalists and worshippers with a servant heart.",
    color: "bg-blue-500",
    leader: "Worship Team",
    meetingTime: "Sunday 9:00 AM",
    contact: "worship@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1478147427282-58a87a120781"),
      img("photo-1521737604893-d14cc237f11d"),
      img("photo-1492691527719-9d1e07e534b4"),
    ],
  },
  {
    slug: "media",
    icon: Camera,
    title: "Media Ministry",
    tagline: "Capturing God's work through photo, film, and livestream.",
    description:
      "Capturing and sharing God's work through photography, videography, live streaming, and social media outreach to expand our reach. We document testimonies, events, and church activities to inspire and connect with our global community.",
    highlights: [
      "Photography, videography and live-stream production",
      "Social media and online broadcast management",
      "Training provided — servants with any skill level welcome",
    ],
    extended:
      "Every service, summit session and testimony you watch online passes through this team. Members rotate across camera, sound, streaming and design duties, and beginners are paired with experienced crew until they can run a full production confidently.",
    audience: "Photographers, creatives, tech lovers — beginners welcome.",
    color: "bg-purple-500",
    leader: "Media Team",
    meetingTime: "As needed",
    contact: "media@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1470225620780-dba8ba36b745"),
      img("photo-1521737604893-d14cc237f11d"),
      img("photo-1529156069898-49953e39b3ac"),
    ],
  },
  {
    slug: "youth",
    icon: Users,
    title: "Youth Ministry",
    tagline: "Bold faith, real friendships, and purpose for the next generation.",
    description:
      "Empowering young people with strong biblical foundations, leadership skills, and opportunities for spiritual and personal growth. We focus on mentorship, discipleship, and creating a safe space for youth to explore their faith.",
    highlights: [
      "Sunday youth service with worship, word and fellowship",
      "Mentorship and discipleship groups for teens and young adults",
      "Sports, talent and community outreaches through the year",
    ],
    extended:
      "Sunday youth service is just the start — small accountability circles meet through the week, and holiday programs keep young people engaged and growing. Whether you are in high school, campus or starting out in life, there is a circle of friends and mentors waiting for you.",
    audience: "Teens, campus students and young adults.",
    color: "bg-green-500",
    leader: "Pastor Samuel Kirui",
    meetingTime: "Sunday 7:45 AM",
    contact: "youth@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1511632765486-a01980e01a18"),
      img("photo-1521737604893-d14cc237f11d"),
      img("photo-1593113598332-cd288d649433"),
    ],
  },
  {
    slug: "women",
    icon: Heart,
    title: "Women's Ministry",
    tagline: "Fellowship, mentorship and prayer for women of faith.",
    description:
      "Supporting women in their spiritual journey through fellowship, mentorship, prayer groups, and community service initiatives. We provide a platform for women to grow in faith, build relationships, and develop their gifts.",
    highlights: [
      "Midweek fellowship and prayer gatherings",
      "Mentorship circles pairing seasoned and young mothers",
      "Community service and family-support initiatives",
    ],
    extended:
      "Beyond the Wednesday gathering, women meet in estate-based cells, run business and parenting workshops, and stand with families in need — hospital visits, new-mother support and school-fees drives. It is sisterhood with practical love.",
    audience: "Women of all ages and stages of life.",
    color: "bg-pink-500",
    leader: "Women's Ministry Team",
    meetingTime: "Wednesday 10:00 AM",
    contact: "women@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1529156069898-49953e39b3ac"),
      img("photo-1593113598332-cd288d649433"),
      img("photo-1521737604893-d14cc237f11d"),
    ],
  },
  {
    slug: "children",
    icon: Baby,
    title: "Children's Ministry",
    tagline: "Safe, fun spaces where children meet Jesus.",
    description:
      "Creating safe, fun, and educational environments where children can learn about Jesus, build friendships, and develop strong faith foundations. Our programs are age-appropriate and designed to nurture young hearts.",
    highlights: [
      "Age-grouped Sunday classes with trained teachers",
      "Memory verses, songs and creative Bible activities",
      "Strict child-safety and check-in procedures",
    ],
    extended:
      "While parents follow the main service, children enjoy their own church — worship, Bible stories, memory-verse games and crafts, all grouped by age from toddlers to pre-teens. Every volunteer is vetted and trained, and parents check children in and out securely.",
    audience: "Children ages 2–12, and adults who love teaching them.",
    color: "bg-yellow-500",
    leader: "Children's Team",
    meetingTime: "Sunday 9:00 AM",
    contact: "children@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1529156069898-49953e39b3ac"),
      img("photo-1511632765486-a01980e01a18"),
      img("photo-1593113598332-cd288d649433"),
    ],
  },
  {
    slug: "outreach",
    icon: HandHeart,
    title: "Outreach Ministry",
    tagline: "Food, hope, and the Gospel — street to street, home to home.",
    description:
      "Serving our local communities through food distribution, healthcare support, education programs, and evangelistic outreach activities. We demonstrate Christ's love through practical acts of service and compassion.",
    highlights: [
      "Monthly food distribution and welfare visits",
      "Healthcare and education support drives",
      "Door-to-door evangelism and community events",
    ],
    extended:
      "Outreach teams go beyond the church walls into Mawanga, Kwa Buda and surrounding estates — feeding programs, second-hand clothing drives, free medical camps and school visits. Each outing ends with prayer for families and an open invitation to Sunday service.",
    audience: "Anyone with a compassionate heart and free Saturdays.",
    color: "bg-red-500",
    leader: "Pastor David Seur",
    meetingTime: "Monthly Programs",
    contact: "outreach@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1521737604893-d14cc237f11d"),
      img("photo-1445019980597-93fa8acb246c"),
      img("photo-1511632765486-a01980e01a18"),
    ],
  },
  {
    slug: "bible-study",
    icon: BookOpen,
    title: "Bible Study Groups",
    tagline: "Go deeper into God's Word in small-group fellowship.",
    description:
      "Deepening understanding of God's Word through small group Bible studies, theological discussions, and discipleship programs. We offer various study groups for different age groups and spiritual maturity levels.",
    highlights: [
      "Small groups for new believers through mature saints",
      "Guided study materials and discussion leadership",
      "Midweek and weekend meeting options",
    ],
    extended:
      "Groups of eight to twelve meet in homes and at the church to study books of the Bible verse by verse, with study guides and trained facilitators. New believers start in Foundations class; growing saints join thematic studies on prayer, family, finance and the Holy Spirit.",
    audience: "Every believer — from first-time readers to seasoned students.",
    color: "bg-indigo-500",
    leader: "Church Elders",
    meetingTime: "Wednesday 6:00 PM",
    contact: "biblestudy@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1445019980597-93fa8acb246c"),
      img("photo-1511632765486-a01980e01a18"),
      img("photo-1521737604893-d14cc237f11d"),
    ],
  },
  {
    slug: "evangelism",
    icon: Mic,
    title: "Evangelism Ministry",
    tagline: "Reaching the lost with the love of Christ.",
    description:
      "Reaching the lost and unchurched through street evangelism, door-to-door ministry, and community events. We train believers to share the Gospel effectively and with love in their daily interactions.",
    highlights: [
      "Saturday street and market evangelism teams",
      "Soul-winning and follow-up training classes",
      "Crusades and community gospel events",
    ],
    extended:
      "Trained teams take the Gospel to bus stops, markets and estates every Saturday, pairing new converts with follow-up partners who visit them through the week. Quarterly open-air meetings draw hundreds — and every member is equipped to witness confidently.",
    audience: "Bold believers ready to share Christ anywhere.",
    color: "bg-orange-500",
    leader: "Evangelism Team",
    meetingTime: "Saturday 10:00 AM",
    contact: "evangelism@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1478147427282-58a87a120781?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1470225620780-dba8ba36b745"),
      img("photo-1593113598332-cd288d649433"),
      img("photo-1445019980597-93fa8acb246c"),
    ],
  },
  {
    slug: "prayer",
    icon: Headphones,
    title: "Prayer Ministry",
    tagline: "Standing in the gap for church, community and nation.",
    description:
      "Interceding for the church, community, and nation through organized prayer meetings, prayer chains, and spiritual warfare. We believe in the power of prayer to transform lives and circumstances.",
    highlights: [
      "Weekly intercession and night vigils (Kesha)",
      "Prayer chains and personal prayer-request covering",
      "Fasting programs including the 21 Days of Ascend",
    ],
    extended:
      "From 5:45 AM Morning Glory to Friday Kesha overnight prayer, intercessors cover every service, family and national need. Prayer requests from the congregation are prayed over daily, and testimonies of answered prayer are shared to build everyone's faith.",
    audience: "Intercessors and anyone hungry for God's presence.",
    color: "bg-teal-500",
    leader: "Prayer Warriors",
    meetingTime: "Fri 10:00 PM - 3:00 AM",
    contact: "prayer@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1478147427282-58a87a120781"),
      img("photo-1504052434569-70ad5836ab65"),
      img("photo-1529156069898-49953e39b3ac"),
    ],
  },
  {
    slug: "discipleship",
    icon: UserCheck,
    title: "Discipleship Ministry",
    tagline: "Growing believers into grounded, equipped disciples.",
    description:
      "Mentoring new believers and helping them grow in their faith through one-on-one discipleship, leadership training, and spiritual development programs. We equip saints for the work of ministry.",
    highlights: [
      "One-on-one mentoring for new believers",
      "Foundations and leadership development classes",
      "Pathways into serving across all ministries",
    ],
    extended:
      "Every new believer is paired with a mentor for the first crucial months — covering assurance of salvation, prayer, Bible reading and beating old habits. Graduates move into leadership training and are placed into serving teams across the church.",
    audience: "New believers, and mature saints called to mentor.",
    color: "bg-cyan-500",
    leader: "Discipleship Team",
    meetingTime: "Flexible Schedule",
    contact: "discipleship@bccchurch.co.ke",
    image:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    gallery: [
      img("photo-1504052434569-70ad5836ab65"),
      img("photo-1529156069898-49953e39b3ac"),
      img("photo-1470225620780-dba8ba36b745"),
    ],
  },
];

export function getMinistry(slug: string): Ministry | undefined {
  return ministries.find((m) => m.slug === slug);
}
