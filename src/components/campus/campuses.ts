/**
 * The campus pages' content, one entry per partner university. Everything here
 * is sot.upgrad.com's own, taken from its university page (for SSAHE,
 * sot.upgrad.com/university/ssahe, read on 10 Nov 2026; for ADYPU,
 * sot.upgrad.com/university/adypu, read on 3 Dec 2026): the programme's name
 * and lines, its approvals, the eligibility and the university's facts. Add a
 * campus by adding an entry (and its film and picture); the route
 * /university/[slug] is generated from this list.
 */
export type Campus = {
  slug: string;
  /** the university's name as the site writes it */
  name: string;
  short: string;
  /** the university's logo in white (a square seal, its dark parts white
   *  and its light parts clear), for the red ribbon over its about section;
   *  until it is added the ribbon shows `short` in its place */
  logo?: { src: string; width: number; height: number };
  location: string;
  /** the programme, split for the heading: lead-in, accent words, tail */
  programme: { lead: string; accent: string; tail?: string };
  tracks: string[];
  approvals: string[];
  /** a still of the campus (the about section's picture) */
  poster: string;
  /** the hero film's own first frame, shown until the film plays, so the
      film takes over with no jump */
  filmPoster?: string;
  /** the hero film's opening, cut short and served from this site so it
      plays at once (the full tour stays on Vimeo, in the about section) */
  heroVideo?: string;
  facts: { label: string; value: string; note: string }[];
  /** the university in two sentences, for the about section's intro */
  summary: string;
  /** the about section's line over the summary, its accent words in red */
  tagline: { text: string; accent: string };
  /** the university page's films (Vimeo), the first the main one; their
   *  titles are the ones on their thumbnails. With none, the about section
   *  shows the campus photo in the film's place */
  videos: { title: string; vimeo: string; thumb: string }[];
  /** the campus, a group at a time (academic, wellness, living, sports):
   *  three places each, with the university page's photo and line */
  facilities: {
    group: string;
    items: { title: string; text: string; img: string }[];
  }[];
  /** the programme fee table, as the university page gives it: per semester,
   *  its components and its total */
  fees: {
    intro: string;
    semesters: {
      sem: number;
      items: { label: string; amount: string }[];
      total: string;
    }[];
  };
  /** hostels, as the university page gives them: per hostel, a card per room */
  hostel: {
    title: string;
    lead: string;
    groups: {
      name: string;
      basis: string;
      /** how a unit is laid out, a line each */
      layout?: string[];
      rooms: {
        occupancy: string;
        /** Non-AC and AC fees a year, or one inclusive fee */
        nonAc?: string;
        ac?: string;
        fee?: string;
        acNote?: string;
        location?: string;
        washroom?: string;
      }[];
      included: string[];
      /** the hostel's further facilities, a short list each */
      extras?: { title: string; items: string[] }[];
    }[];
    laundry?: { title: string; free: string; paid: string };
    common: { title: string; items: string[] }[];
    note: string;
  };
  /** accreditations and rankings: the figure shown large (a rank is a number,
   *  counted up), what it is, and who gave it */
  recognitions: {
    kind: "Accreditation" | "Ranking";
    figure: string | number;
    title: string;
    by: string;
  }[];
};

export const CAMPUSES: Campus[] = [
  {
    slug: "ssahe",
    name: "Sri Siddhartha Academy of Higher Education",
    short: "SSAHE",
    logo: { src: "/images/campuses/ssahe/seal-white.png", width: 440, height: 430 },
    location: "Tumkuru (Outer Bangalore), Karnataka",
    programme: {
      lead: "B.E in",
      accent: "Computer Science and Engineering",
      tail: "(AI & ML)",
    },
    tracks: ["GenAI & ML", "Quantum Computing", "Full Stack Development"],
    approvals: ["UGC Recognized", "AICTE Approved", "NAAC A+ Accredited"],
    poster: "/images/campuses/ssahe.webp",
    filmPoster: "/images/campuses/ssahe/film-start.jpg",
    heroVideo: "/videos/campuses/ssahe-hero.mp4",
    facts: [
      { label: "Duration", value: "4 Years", note: "8 semesters" },
      { label: "Campus", value: "70+ acres", note: "Green campus, Tumkuru" },
      {
        label: "Eligibility",
        value: "12th PCM, 50%+",
        note: "ICSE, CBSE, state or any recognized board",
      },
      { label: "Age", value: "Below 20 years", note: "As of July 2026" },
    ],
    tagline: { text: "Four decades of excellence on a", accent: "70+ acre green campus" },
    summary:
      "Over four decades of academic excellence on a 70+ acre green campus in Tumkuru, with 85+ institutions, its own incubation centre and an alumni network of 45,000+ engineers.",
    videos: [
      { title: "Virtual Tour", vimeo: "1145880959", thumb: "video-main" },
      {
        title: "The Student POV",
        vimeo: "1145870265",
        thumb: "video-academic",
      },
      {
        title: "3D Building Tour",
        vimeo: "1145871037",
        thumb: "video-funding",
      },
      {
        title: "Extracurriculars at SSAHE",
        vimeo: "1145870744",
        thumb: "video-portfolio",
      },
    ],
    fees: {
      intro:
        "View detailed course fees and explore flexible financing options through leading Indian banks and education platforms.",
      semesters: [
        {
          sem: 1,
          items: [
            { label: "Seat Block Fee", amount: "₹50,000" },
            { label: "Refundable Caution Amount", amount: "₹50,000" },
            { label: "Tuition Fees", amount: "₹2,00,000" },
          ],
          total: "₹3L",
        },
        ...[2, 3, 4, 5, 6, 7, 8].map((sem) => ({
          sem,
          items: [{ label: "Tuition Fees", amount: "₹2,50,000" }],
          total: "₹2.5L",
        })),
      ],
    },
    hostel: {
      title: "Hostel & Accommodation",
      lead: "Boys & girls fee tables, meals, laundry & common facilities",
      groups: [
        {
          name: "Boys",
          basis: "Fee Structure (per year, + applicable taxes)",
          rooms: [
            {
              occupancy: "4 Sharing",
              nonAc: "₹99,000",
              ac: "₹1,25,000",
              location: "On-Campus (SSIT)",
              washroom: "Common washrooms per floor",
            },
            {
              occupancy: "Twin Sharing",
              nonAc: "₹1,10,000",
              ac: "₹1,35,000",
              location: "Off-Campus (~2 km from SSIT)",
              washroom: "Shared — 1 washroom for 2 occupants",
            },
            {
              occupancy: "Single",
              nonAc: "₹1,25,000",
              ac: "₹1,75,000",
              location: "Off-Campus (~2 km from SSIT)",
              washroom: "—",
            },
          ],
          included: [
            "4 meals per day (Breakfast, Lunch, Evening Snacks & Dinner)",
            "Individual bed, study table, chair, and personal cupboard per student",
          ],
        },
        {
          name: "Girls",
          basis: "Fee Structure (per year, + applicable taxes)",
          rooms: [
            {
              occupancy: "4 Sharing",
              nonAc: "₹99,000",
              ac: "₹1,25,000",
              washroom: "Common washrooms per floor",
            },
            {
              occupancy: "Twin Sharing",
              nonAc: "₹1,10,000",
              ac: "₹1,75,000",
              acNote: "(two separate rooms within a unit)",
              washroom: "Shared — 1 washroom for 2 occupants",
            },
          ],
          included: [
            "4 meals per day (Breakfast, Lunch, Evening Snacks & Dinner)",
            "Individual bed, study table, chair, and personal cupboard per student",
          ],
        },
      ],
      laundry: {
        title: "Laundry — washing machines are free",
        free: "Washing machines are available on every floor at no charge for self-use by all residents.",
        paid: "Optional Paid Laundry Service: Wash + iron, with 48-hour turnaround — ₹6,000 per year (+ applicable taxes), covering 30 loads (5 kg per load). This service is entirely optional.",
      },
      common: [
        {
          title: "Boys & Girls Hostels",
          items: [
            "Dedicated drying area for laundry",
            "Free washing machines available on every floor",
            "Cafeteria with extended hours",
            "Daily housekeeping — rooms and common areas",
            "WiFi",
            "RO drinking water",
            "Dedicated personal storage space for extra luggage",
            "Dedicated university bus service for daily commute to and from campus",
          ],
        },
        {
          title: "Girls' Hostels Only",
          items: [
            "Dedicated drying area for clothes within the unit",
            "Sanitary pad dispenser for emergency use",
          ],
        },
      ],
      note: "Note: All fees are subject to applicable GST and other taxes. Hostel availability is on a first-come-first-served basis, subject to capacity and allocation.",
    },
    facilities: [
      {
        group: "Academic",
        items: [
          {
            title: "Collaborative study space",
            text: "A hub for students to collaborate and study together.",
            img: "academic1",
          },
          {
            title: "Lecture hall",
            text: "Modern auditoriums equipped with advanced audio-visual technology systems.",
            img: "academic2",
          },
          {
            title: "Digital Library",
            text: "Extensive collection of books and digital resources for comprehensive learning.",
            img: "academic3",
          },
        ],
      },
      {
        group: "Wellness & Fitness",
        items: [
          {
            title: "Clinic",
            text: "Advanced labs with professional-grade equipment and safety protocols for students.",
            img: "health1",
          },
          {
            title: "Boys Gym",
            text: "Fitness centre for boys hostel featuring strength training and cardio equipment.",
            img: "health2",
          },
          {
            title: "Girls Gym",
            text: "Fitness centre for girls hostel with strength and cardio equipment.",
            img: "health3",
          },
        ],
      },
      {
        group: "Campus Living",
        items: [
          {
            title: "Hostel exterior",
            text: "Comfortable 1- and 2-BHK sharing rooms for a safe, home-away-from-home community environment.",
            img: "housing1",
          },
          {
            title: "Academic Building",
            text: "Modern learning infrastructure designed for interdisciplinary academic programs.",
            img: "housing2",
          },
          {
            title: "Green Campus",
            text: "Campus gardens double as informal study and collaboration spaces.",
            img: "housing3",
          },
        ],
      },
      {
        group: "Sports",
        items: [
          {
            title: "Basketball Court",
            text: "Illuminated court enables year-round practice and competitive play.",
            img: "sports1",
          },
          {
            title: "Outdoor court",
            text: "Outdoor recreational spaces encourage teamwork and physical fitness.",
            img: "sports2",
          },
          {
            title: "Track field",
            text: "Professional-grade athletic tracks supporting training and campus sporting events.",
            img: "sports3",
          },
        ],
      },
    ],
    recognitions: [
      {
        kind: "Accreditation",
        figure: "A+",
        title: "NAAC A+ Accredited",
        by: "National Assessment and Accreditation Council",
      },
      {
        kind: "Accreditation",
        figure: "NBA",
        title: "NBA Accredited Programs",
        by: "National Board of Accreditation",
      },
      {
        kind: "Ranking",
        figure: 11,
        title: "in Private Deemed Universities (South)",
        by: "The Week 2025",
      },
      {
        kind: "Ranking",
        figure: 27,
        title: "in Top Private Engineering Colleges",
        by: "Outlook India 2025",
      },
      {
        kind: "Ranking",
        figure: 14,
        title: "in Top Private Medical Colleges",
        by: "Outlook India 2025",
      },
    ],
  },
  {
    slug: "adypu",
    name: "Ajeenkya DY Patil University",
    short: "ADYPU",
    logo: { src: "/images/campuses/adypu/seal-white.png", width: 549, height: 417 },
    location: "Pune, Maharashtra",
    programme: {
      lead: "B.Tech in",
      accent: "Computer Science & Engineering",
      tail: "(AI)",
    },
    tracks: ["GenAI & ML", "Quantum Computing", "Full Stack Development"],
    approvals: ["UGC Recognized", "AICTE Approved"],
    // sot.upgrad.com's ADYPU page has no campus film yet: the hero shows the
    // campus photo (slowly drifting) and the about section shows it in the
    // film's place
    poster: "/images/campuses/adypu/campus.webp",
    facts: [
      { label: "Duration", value: "4 Years", note: "8 semesters" },
      { label: "Campus", value: "Pune", note: "Maharashtra" },
      {
        label: "Eligibility",
        value: "12th PCM, 45%+",
        note: "ICSE, CBSE, state or any recognized board",
      },
      { label: "Age", value: "Below 20 years", note: "As of July 2026" },
    ],
    // (the university page has no "about" copy of its own; these lines say
    // only what the site states elsewhere: NAAC A, Pune, the programme)
    tagline: { text: "An AI-first B.Tech in", accent: "Pune, Maharashtra" },
    summary:
      "A NAAC A accredited university in Pune, one of India's leading tech and startup hubs, offering the AI-first B.Tech in Computer Science & Engineering with upGrad School of Technology.",
    videos: [],
    fees: {
      intro:
        "View detailed course fees and explore flexible financing options through leading Indian banks and education platforms.",
      semesters: [
        {
          sem: 1,
          items: [
            { label: "Seat Block Fee", amount: "₹50,000" },
            { label: "Refundable Deposit", amount: "₹50,000" },
            { label: "Tuition Fees", amount: "₹2,00,000" },
          ],
          total: "₹3L",
        },
        ...[2, 3, 4, 5, 6, 7, 8].map((sem) => ({
          sem,
          items: [{ label: "Tuition Fees", amount: "₹2,50,000" }],
          total: "₹2.5L",
        })),
      ],
    },
    hostel: {
      title: "Hostel & Accommodation",
      lead: "Stayara Living — boys & girls hostels, inclusive annual fee & booking details",
      groups: [
        {
          name: "Arvana (Boys)",
          basis: "Tathastu Homes by Sarvarth Group (Stayara Living) · annual fee, inclusive",
          layout: [
            "Each 1 BHK: the main hall houses two students (Beds A and B) with its own attached bathroom.",
            "The bedroom houses two students (Beds C and D) with its own attached bathroom.",
            "Both the hall and the bedroom have their own air conditioner.",
          ],
          rooms: [
            {
              occupancy: "2 Bed Sharing",
              fee: "₹2,09,500",
              washroom: "Attached, one each for the hall and the bedroom",
            },
          ],
          included: [
            "Meals: breakfast, lunch, evening tea with snacks and dinner, Monday to Friday; brunch, tea with snacks and dinner on weekends (four meals on a Saturday with classes)",
            "Transport: the college bus runs from the hostel to college with two morning trips",
            "Laundry: two common washing machines free for self-use, plus a complimentary wash, fold and iron service of 35 loads a year (5 kg per load)",
            "Housekeeping: flats, common areas and surroundings cleaned; bedsheets changed twice a week",
            "Comfort: air-conditioned rooms, Wi-Fi across the property, fully furnished flats",
            "Emergency care: a hospital roughly 500 metres from the property",
          ],
          extras: [
            {
              title: "In-flat facilities",
              items: [
                "2 air conditioners (hall and bedroom), a refrigerator, an induction cooktop and an RO water purifier",
                "Wooden beds, wardrobes, study tables and chairs",
              ],
            },
            {
              title: "Common areas & security",
              items: [
                "A covered terrace with indoor games, a study area, a Smart TV, a yoga space and a community activity zone",
                "A male warden on the property around the clock, a property manager and a security guard",
                "Biometric entry and CCTV across the property",
              ],
            },
          ],
        },
        {
          name: "Tathaasthu Heights (Boys)",
          basis: "Annual fee, inclusive",
          layout: [
            "Three floors plus a basement, with a mix of 1 BHK and 1 RK units.",
            "Each 1 BHK: two students in the main hall (beds A and B) and two in the bedroom (beds C and D), with one attached bathroom.",
            "Each 1 RK: three students in the main hall (beds A, B and C), with one attached bathroom.",
            "On each floor, Units 1 and 2 are 1 BHK (4 students each) and Units 3 and 4 are 1 RK (3 students each); the basement has two 1 RK units (B01, B02).",
          ],
          rooms: [
            {
              occupancy: "2 & 3 Bed Sharing",
              fee: "₹1,89,500",
              washroom: "One attached bathroom per unit",
            },
          ],
          included: [
            "Meals: breakfast, lunch, evening tea with snacks and dinner, Monday to Friday; brunch, tea with snacks and dinner on weekends (four meals on a Saturday with classes)",
            "Transport: the college bus runs from the hostel to college with two morning trips, and back once classes are done",
            "Laundry: two common washing machines free for self-use, plus a complimentary wash, fold and iron service of 35 loads a year (5 kg per load)",
            "Housekeeping: flats, common areas and surroundings cleaned; bedsheets changed twice a week",
            "Maintenance: on-site plumbing and electrician support",
            "Pest control: regular treatment of the flats and common areas",
            "Comfort: non-AC rooms, Wi-Fi across the property, fully furnished flats",
            "Fire safety: fire safety systems and periodic mock drills",
            "Emergency care: a hospital roughly 500 metres away, an on-call doctor, first aid on site and a vehicle for emergencies",
          ],
          extras: [
            {
              title: "In-flat facilities",
              items: [
                "A ceiling fan, a refrigerator, an induction cooktop and an RO water purifier",
                "Wooden beds, wardrobes, study tables and chairs; a night lamp, bedsheets, a pillow and covers for each bed; curtains",
              ],
            },
            {
              title: "Common areas & security",
              items: [
                "A covered terrace with indoor games, a study area, a Smart TV, a yoga space and a community activity zone",
                "A male warden on the property around the clock, a property manager and a security guard",
                "Biometric entry and CCTV across the property",
              ],
            },
          ],
        },
        {
          name: "Aveira (Girls)",
          basis: "Annual fee, inclusive",
          layout: [
            "The main hall houses two students (Beds A and B) with an attached commode unit and its own air conditioner.",
            "The first bedroom houses two students (Beds C and D) with an attached bathroom and its own air conditioner.",
            "The second bedroom houses two students (Beds E and F) with a bathroom and its own air conditioner.",
          ],
          rooms: [
            {
              occupancy: "2 Bed Sharing",
              fee: "₹2,09,500",
              washroom: "Attached in each room",
            },
          ],
          included: [
            "Meals: breakfast, lunch, evening tea with snacks and dinner, Monday to Friday; brunch, tea with snacks and dinner on weekends (four meals on a Saturday with classes)",
            "Transport: the college bus runs from the hostel to college with two morning trips",
            "Laundry: two common washing machines free for self-use, plus a complimentary wash, fold and iron service of 35 loads a year (5 kg per load)",
            "Housekeeping: flats, common areas and surroundings cleaned; bedsheets changed twice a week",
            "Comfort: air-conditioned rooms, Wi-Fi across the property, fully furnished flats",
            "Emergency care: a hospital roughly 500 metres from the property",
          ],
          extras: [
            {
              title: "In-flat & on each floor",
              items: [
                "Air conditioners, a refrigerator, an induction cooktop and an RO water purifier; wooden beds, wardrobes, study tables and chairs",
                "A common kitchen on each floor with a refrigerator, a microwave, an induction cooktop and an RO water purifier",
                "A common lounge on each floor with a Smart TV, sofa seating, Wi-Fi and charging points",
              ],
            },
            {
              title: "Common areas & security",
              items: [
                "A covered terrace with indoor games, a study area, a Smart TV, a yoga space and a community activity zone",
                "A female warden on the property around the clock, a property manager and a security guard",
                "Biometric entry and CCTV across the property",
                "An on-site sanitary pad vending machine",
              ],
            },
          ],
        },
      ],
      common: [
        {
          title: "Booking & queries",
          items: [
            "Hostel availability is first-come, first-served, subject to capacity and allocation",
            "To block a seat, pay ₹15,000 advance; the remaining fee is due before occupancy",
            "Arvana & Aveira: Mr Anmol, 8483805132",
            "Tathaasthu Heights: Mr Atharv, 77700 08715",
          ],
        },
      ],
      note: "Note: Electricity charges are billed separately and are not part of the annual fee. Each unit has its own electricity meter, billed at standard government rates based on actual usage. Hostel availability is subject to capacity and allocation.",
    },
    facilities: [
      {
        group: "Academic",
        items: [
          {
            title: "Collaborative study space",
            text: "Bright, open rooms with screens for group work and discussion.",
            img: "af1",
          },
          {
            title: "Library",
            text: "Stacked shelves and reading tables for quiet study.",
            img: "af2",
          },
          {
            title: "Computer lab",
            text: "Rows of workstations for hands-on coding sessions.",
            img: "af3",
          },
        ],
      },
      {
        group: "Cultural & Events",
        items: [
          {
            title: "Cultural performances",
            text: "Music and stage performances through the year.",
            img: "cultural1",
          },
          {
            title: "Festival celebrations",
            text: "Campus festivals, from rangoli to celebrations together.",
            img: "cultural2",
          },
          {
            title: "Convocation",
            text: "Graduating students marking the end of their degree.",
            img: "cultural3",
          },
        ],
      },
      {
        group: "Industry Interaction",
        items: [
          {
            title: "Robotics projects",
            text: "Students building and testing their own robots.",
            img: "it1",
          },
          {
            title: "Design & prototyping lab",
            text: "A lab for models, prototypes and product design.",
            img: "it2",
          },
          {
            title: "Mentoring sessions",
            text: "Small-group sessions working through projects together.",
            img: "it3",
          },
        ],
      },
      {
        group: "Integrated Campus Living",
        items: [
          {
            title: "Classrooms",
            text: "Lecture rooms for everyday teaching.",
            img: "icl1",
          },
          {
            title: "Campus buildings",
            text: "Brick-and-glass buildings set among green walkways.",
            img: "icl2",
          },
          {
            title: "Maker space",
            text: "3D printers and tools for building what you design.",
            img: "icl3",
          },
        ],
      },
      {
        group: "Sports",
        items: [
          {
            title: "Pickleball courts",
            text: "Outdoor courts for pickleball and friendly matches.",
            img: "sports1",
          },
          {
            title: "Indoor games",
            text: "Chess, table tennis and badminton indoors.",
            img: "sports2",
          },
          {
            title: "Cricket ground",
            text: "An open field for cricket and outdoor sport.",
            img: "sports3",
          },
        ],
      },
    ],
    // as sot.upgrad.com's ADYPU page lists them
    recognitions: [
      {
        kind: "Accreditation",
        figure: "A+",
        title: "NAAC A+ Accredited",
        by: "National Assessment and Accreditation Council",
      },
      {
        kind: "Accreditation",
        figure: "NBA",
        title: "NBA Accredited Programs",
        by: "National Board of Accreditation",
      },
      {
        kind: "Ranking",
        figure: 11,
        title: "in Private Deemed Universities (South)",
        by: "The Week 2025",
      },
      {
        kind: "Ranking",
        figure: 27,
        title: "in Top Private Engineering Colleges",
        by: "Outlook India 2025",
      },
      {
        kind: "Ranking",
        figure: 14,
        title: "in Top Private Medical Colleges",
        by: "Outlook India 2025",
      },
    ],
  },
];

export const campusBySlug = (slug: string) =>
  CAMPUSES.find((c) => c.slug === slug);
