export interface PersonalInfo {
    name: string;
    title: string;
    email: string;
    availability: string;
    location: string;
    linkedin: string;
    github: string;
    twitter: string;
    website: string;
    summary: string;
}

export interface Skill {
    name: string;
    category: string;
}

export interface Experience {
    title: string;
    company: string;
    duration: string;
    location: string;
    description: string;
    responsibilities: string[];
    /** The three or four results worth reading first. */
    achievements: string[];
    technologies: string[];
}

/** Work told as short stories: what was needed, what I did, what changed. Keep them general. */
export interface Story {
    /** Two to four words, for large type. */
    short: string;
    title: string;
    industry: string;
    years: string;
    chapter: number;
    brief: string;
    part: string;
    change: string;
    /** One thing this work taught me, in a sentence. */
    lesson?: string;
}

export interface Chapter {
    id: number;
    title: string;
    years: string;
    text: string;
}

export interface Education {
    degree: string;
    institution: string;
    duration: string;
    location: string;
    grade: string;
}

export interface Certification {
    name: string;
    issuer: string;
    issueDate?: string;
}

export interface Award {
    name: string;
    description: string;
}

export interface QuickStats {
    yearsExperience: string;
    projectsDelivered: string;
    domainsMastered: string;
}

/** Full years since mid-2016, so this never needs a manual update. */
export const yearsOfWork = Math.floor((Date.now() - Date.UTC(2016, 6, 1)) / 31_557_600_000);

export const quickStats: QuickStats = {
    yearsExperience: `${yearsOfWork}+`,
    projectsDelivered: "55+",
    domainsMastered: "15+"
};

export const personalInfo: PersonalInfo = {
    name: "NIKUNJ PRAJAPATI",
    title: "Lead Software Engineer, iOS and AI",
    email: "nikunjprajapati09@gmail.com",
    availability: "Open to new opportunities",
    location: "Ahmedabad, India",
    linkedin: "https://www.linkedin.com/in/nikunjprajapati/",
    github: "https://github.com/prajapati-nikunj",
    twitter: "https://x.com/Nikunj_07",
    website: "https://prajapati-nikunj.github.io",
    summary: `Lead software engineer with ${yearsOfWork}+ years of production experience in native iOS, where augmented reality, real-time camera and sensor processing, and on-device AI meet. I design and ship RAG pipelines, agentic LLM features and the backend and frontend around them, with privacy-first engineering throughout.`
};

export const skills: Skill[] = [
    { name: "Swift", category: "Native iOS" },
    { name: "SwiftUI", category: "Native iOS" },
    { name: "UIKit", category: "Native iOS" },
    { name: "Objective-C", category: "Native iOS" },
    { name: "Combine", category: "Native iOS" },
    { name: "Core Data", category: "Native iOS" },
    { name: "SwiftData", category: "Native iOS" },
    { name: "RAG pipelines", category: "AI and LLMs" },
    { name: "Agentic workflows", category: "AI and LLMs" },
    { name: "LLM integration", category: "AI and LLMs" },
    { name: "OpenAI integrations", category: "AI and LLMs" },
    { name: "Claude", category: "AI and LLMs" },
    { name: "Cursor", category: "AI and LLMs" },
    { name: "Core ML", category: "On-device ML" },
    { name: "Vision", category: "On-device ML" },
    { name: "Object detection", category: "On-device ML" },
    { name: "YOLO / SSD models", category: "On-device ML" },
    { name: "Quantisation", category: "On-device ML" },
    { name: "Kalman filter", category: "On-device ML" },
    { name: "ARKit", category: "AR and spatial" },
    { name: "LiDAR depth", category: "AR and spatial" },
    { name: "RealityKit", category: "AR and spatial" },
    { name: "visionOS", category: "AR and spatial" },
    { name: "Depth estimation", category: "AR and spatial" },
    { name: "AVFoundation", category: "Camera and sensors" },
    { name: "Core Motion", category: "Camera and sensors" },
    { name: "CoreBluetooth", category: "Camera and sensors" },
    { name: "BLE wearables", category: "Camera and sensors" },
    { name: "Live sensor streams", category: "Camera and sensors" },
    { name: "Python", category: "Backend and data" },
    { name: "FastAPI", category: "Backend and data" },
    { name: "REST APIs", category: "Backend and data" },
    { name: "GraphQL", category: "Backend and data" },
    { name: "WebSockets", category: "Backend and data" },
    { name: "Firestore", category: "Backend and data" },
    { name: "TypeScript", category: "Frontend and mobile" },
    { name: "JavaScript", category: "Frontend and mobile" },
    { name: "HTML / CSS", category: "Frontend and mobile" },
    { name: "React Native", category: "Frontend and mobile" },
    { name: "Flutter", category: "Frontend and mobile" },
    { name: "Kotlin interop", category: "Frontend and mobile" },
    { name: "Clean Architecture", category: "Architecture" },
    { name: "MVVM", category: "Architecture" },
    { name: "VIPER", category: "Architecture" },
    { name: "SOLID", category: "Architecture" },
    { name: "Offline-first", category: "Architecture" },
    { name: "AES-256", category: "Architecture" },
    { name: "GDPR by design", category: "Architecture" },
    { name: "Azure DevOps", category: "Delivery" },
    { name: "CI/CD", category: "Delivery" },
    { name: "Figma", category: "Delivery" },
    { name: "Code review", category: "Delivery" },
    { name: "Team leadership", category: "Delivery" },
    { name: "XCTest", category: "Testing and security" },
    { name: "UI automation", category: "Testing and security" },
    { name: "Detox", category: "Testing and security" },
    { name: "Instruments", category: "Testing and security" },
    { name: "Leak hunting", category: "Testing and security" },
    { name: "OWASP", category: "Testing and security" },
    { name: "CASA", category: "Testing and security" },
];

export const experiences: Experience[] = [
    {
        title: "Lead iOS Software Engineer",
        company: "IndiaNIC Infotech",
        duration: "2020 - Present",
        location: "Ahmedabad, India",
        description: "AR with LiDAR, on-device ML, Bluetooth wearables, RAG and agents, shipped inside native apps. Now also backend and frontend.",
        responsibilities: [
            "Built a production RAG pipeline inside a mobile app, from retrieval and prompt construction to the answer on screen",
            "Designed agentic workflows that read a language model's reply and route it to the right native function",
            "Shipped ARKit features with LiDAR depth sensing, with 60% better anchor accuracy than the camera alone",
            "Ran object detection on the device with Core ML and Vision, in under 50 ms at 30 frames per second",
            "Worked with ML engineers to bring cloud-trained models to iOS, with about 35% less memory at the same accuracy",
            "Connected wearable sensors over Bluetooth and turned their raw signals into live feedback",
            "Made enterprise apps work with no connection at all, with conflict resolution and smart retries",
            "Moved legacy Objective-C to Swift and SwiftUI: about 40% fewer memory leaks, and releases in under ten days instead of three weeks",
            "Protected sensitive data with AES-256 encryption, consent handling and GDPR-aligned design",
            "Led technical reviews and mentored a team of six iOS engineers"
        ],
        achievements: ["30+ production iOS apps, at 99.2% crash-free sessions or better", "Release cycle cut from three weeks to under ten days", "About 40% fewer memory leaks after moving to Swift and SwiftUI"],
        technologies: ["Swift", "SwiftUI", "ARKit", "LiDAR", "Core ML", "Vision", "CoreBluetooth", "RAG", "Core Data", "Firestore", "React Native", "Flutter", "Azure DevOps"]
    },
    {
        title: "Senior iOS Software Engineer",
        company: "E-BizTrait Techno Labs",
        duration: "2018 - 2019",
        location: "Ahmedabad, India",
        description: "Apps for e-commerce, telecom, social and enterprise, and white-label platforms at scale.",
        responsibilities: [
            "Built and maintained iOS apps for e-commerce, telecom, social and enterprise with Swift, UIKit and Core Data",
            "Delivered white-label platforms where many branded apps come from one configurable codebase",
            "Owned delivery from the first requirement to the App Store release",
            "Mentored junior developers on architecture and code quality"
        ],
        achievements: ["Many branded apps delivered from one configurable codebase", "Full delivery lifecycle, from requirements to release"],
        technologies: ["Swift", "UIKit", "Core Data", "White-label architecture"]
    },
    {
        title: "Junior iOS Developer",
        company: "Innvonix Technologies",
        duration: "2016 - 2018",
        location: "Ahmedabad, India",
        description: "Interfaces, REST APIs and local databases for consumer apps, including food and grocery delivery.",
        responsibilities: [
            "Built iOS apps with a focus on interface work, REST APIs and local databases",
            "Worked with designers and backend engineers to ship consumer apps, including food and grocery delivery",
            "Improved performance and kept apps working across iOS versions and devices"
        ],
        achievements: ["Consumer apps shipped with designers and backend engineers"],
        technologies: ["iOS", "REST APIs", "Local databases"]
    }
];

export interface JourneyChapter {
    from: string;
    to: string;
    role: string;
    title: string;
    text: string[];
    /** What came out of it, in a sentence. */
    proof: string;
}

/** The career as a story. It names the work and never the employer. */
export const journey: JourneyChapter[] = [
    {
        from: "2016", to: "2018", role: "Junior iOS Developer",
        title: "It started with groceries.",
        text: ["My first apps put food and grocery shopping on the phone. I built the screens, connected the APIs and kept the data on the device in order."],
        proof: "Shop, order and get it delivered, all from one app."
    },
    {
        from: "2018", to: "2019", role: "Senior iOS Software Engineer",
        title: "Then one app had to become many.",
        text: ["Shop after shop wanted the same thing, under its own name. Building each one again made no sense, so the work became one codebase that could dress up as any of them.", "I stayed with it from the first requirement to the App Store."],
        proof: "Dozens of branded apps came out of a single codebase."
    },
    {
        from: "2020", to: "2023", role: "Lead iOS Software Engineer",
        title: "Apps grew into platforms.",
        text: ["Now I was leading. A learning app became a platform that any organisation can brand, and enterprise apps learned to carry on with no connection at all.", "Underneath, old Objective-C moved to Swift, step by step."],
        proof: "Releases went from three weeks to under ten days, with about 40% fewer memory leaks."
    },
    {
        from: "2023", to: "now", role: "Tech Lead and Lead Software Engineer",
        title: "Now they see, listen and act.",
        text: ["An iPhone measures a scene in 3D. A small sensor turns breathing into live feedback. One sentence is enough to ask for a day off.", "I lead the iOS work, mentor six engineers, and build the AI, backend and frontend around it."],
        proof: "30+ production apps, at 99.2% crash-free sessions or better."
    }
];

export const chapters: Chapter[] = [
    { id: 1, years: "2016 - 2018", title: "Learning the craft", text: "A junior developer's first apps, in food and grocery delivery." },
    { id: 2, years: "2018 - 2019", title: "Building once, shipping often", text: "White-label work: one codebase behind many shops, and another behind a group of schools." },
    { id: 3, years: "2020 - 2023", title: "Turning apps into platforms", text: "Learning, fitness, delivery and gaming, from single apps to products that many brands share." },
    { id: 4, years: "2023 - Now", title: "Leading, and building with AI", text: "AR, sensors, language models and agents, in apps people rely on." }
];

export const stories: Story[] = [
    {
        chapter: 1, short: "Start with food", title: "Where it began: food and groceries", industry: "Food", years: "2016 - 2018",
        brief: "Bring food and grocery shopping to the phone, delivery included.",
        part: "I built the interface, connected the REST APIs and managed the local database.",
        change: "Customers could shop, order and get it delivered from one app."
    },
    {
        chapter: 2, short: "Build once", title: "Dozens of shops from a single codebase", industry: "E-commerce", years: "2018 - 2019",
        brief: "Many shops, each wanting an app under its own name.",
        part: "I worked on a configurable white-label platform, from requirements to App Store release.",
        change: "Dozens of branded apps came out of one codebase."
    },
    {
        chapter: 2, short: "Go to school", title: "Every school gets its own app", industry: "Education", years: "2019",
        brief: "Several schools wanted the same features under their own name.",
        part: "I worked on one white-label platform that serves them all.",
        change: "Each school has its own branded app, with one codebase to maintain."
    },
    {
        chapter: 3, short: "Open the studio", title: "A studio's teaching, on subscription", industry: "Health and fitness", years: "2020",
        brief: "Let people learn from a studio through an app, by subscription.",
        part: "I worked on the app, with course content specific to each studio.",
        change: "Lessons became something you can subscribe to and take with you."
    },
    {
        chapter: 3, short: "Train anywhere", title: "One learning platform, many brands", industry: "Education", years: "2021 - Present",
        brief: "Teams in many locations needed training at any time, and the old code was holding the app back.",
        part: "I refactored it, helped turn it into a SaaS platform that each organisation can brand, and added AI learning tools.",
        change: "One shared codebase now serves many organisations, and new branded editions ship from it."
    },
    {
        chapter: 3, short: "Deliver it all", title: "Groceries, meals and parcels in one basket", industry: "Delivery", years: "2022",
        brief: "One service for very different kinds of orders.",
        part: "I worked on ordering across categories and on live order tracking.",
        change: "Customers order what they need in one app and watch it arrive."
    },
    {
        chapter: 3, short: "Make play pay", title: "Turning hours of play into income", industry: "Gaming", years: "2022 - 2023",
        brief: "Content creators and competitive players wanted the time they put in to earn something back.",
        part: "I helped build one app that brings the different sides of their gaming life together.",
        change: "Players and creators got a way to earn from time they were already spending."
    },
    {
        chapter: 4, short: "Fix the leaks", title: "A field app gets its speed back", industry: "Enterprise", years: "2023 - Present",
        brief: "Field crews depended on an app whose code had aged and was leaking memory.",
        part: "I fixed the leaks, modernised the code, and added features that work offline.",
        change: "The app runs faster and stays stable, even with no connection.",
        lesson: "Nobody downstream should be able to tell a migration is underway. That is the bar."
    },
    {
        chapter: 4, short: "Follow the breath", title: "An app that can feel you breathe", industry: "Health and fitness", years: "2025",
        brief: "Help people train their breathing with a small sensor.",
        part: "I built the Bluetooth connection and turned raw sensor signals into live feedback, all on the device.",
        change: "People can see how they breathe, while they do it.",
        lesson: "One sensor gives you a reading. Several that agree give you something you can act on."
    },
    {
        chapter: 4, short: "Measure the damage", title: "A damage claim, measured by iPhone", industry: "Insurance", years: "Now",
        brief: "Measuring damage by hand is slow, and hard to check later.",
        part: "I lead the iOS work: the phone captures the scene in 3D, measures it, and AI helps to write it up.",
        change: "An inspection goes from camera to a measured, written assessment.",
        lesson: "Anyone can float a box in a room. The hard bit is knowing when your number is good enough to act on."
    },
    {
        chapter: 4, short: "Just ask", title: "An HR assistant that acts, not just answers", industry: "Enterprise", years: "Now",
        brief: "Everyday HR requests, handled in one conversation.",
        part: "I designed the agent layer: every reply from the language model is read, then routed to the right function in the app.",
        change: "Asking for leave is enough to submit the request. There is no form to find.",
        lesson: "The chat is the easy half. Everything that has to be true before an action runs, that is the work."
    },
    {
        chapter: 4, short: "Build it all", title: "One AI platform, end to end", industry: "Enterprise", years: "Now",
        brief: "What I'm building now: a product with AI at its centre.",
        part: "I work full stack, across the AI, the backend, the frontend and the app, with Claude, OpenAI and other AI tools.",
        change: "Still in progress. It brings everything I have built so far together in one product."
    }
];

/** A story for the list under the industries only. The résumé uses `stories`. */
export type FieldStory = Omit<Story, "chapter" | "short"> & {
    /** Other headings for the three parts, when it was not a finished project. */
    headings?: [string, string, string];
    link?: { label: string; href: string };
};

/** Industries without client work above: earlier jobs, my own apps, and how I would approach the rest. */
export const fieldStories: FieldStory[] = [
    {
        title: "A telecom app, from first requirement to release", industry: "Telecom", years: "2018 - 2019",
        brief: "Put a telecom service on its customers' phones.",
        part: "I built and maintained it for iOS with Swift, UIKit and Core Data.",
        change: "I owned the delivery, from the first requirement to the App Store release."
    },
    {
        title: "Social apps that had to feel quick", industry: "Social", years: "2018 - 2019",
        brief: "People leave a social app that makes them wait, so the screens had to keep up with them.",
        part: "I built and maintained social apps for iOS, with UIKit for the screens and Core Data for what stays on the phone.",
        change: "They went from requirements to the App Store, and I kept maintaining them."
    },
    {
        title: "A luxury home, shown properly", industry: "Real estate", years: "my own app",
        brief: "An expensive home deserves better than a crowded list of adverts.",
        part: "I built Nivasya, a luxury real estate app, with SwiftUI and Clean Architecture.",
        change: "The screens know nothing about where the listings come from, so either side can change without the other.",
        link: { label: "Nivasya on GitHub", href: "https://github.com/prajapati-nikunj/Nivasya" }
    },
    {
        title: "Solar power, in words an owner understands", industry: "Energy", years: "my own case study",
        brief: "Solar owners see kilowatt-hours, and have to guess what those mean in money.",
        part: "I designed Lumina Sun, a UX case study that brings panels, battery, grid and savings into one view.",
        change: "Savings, return and payback are written in plain language, next to the live numbers behind them.",
        link: { label: "Read the case study", href: "/lumina-sun.html" }
    },
    {
        title: "Housie, played like a game of chess", industry: "Entertainment", years: "my own game",
        brief: "Take a party game everyone knows and give it a look of its own.",
        part: "I built Tambola with React, TypeScript and three.js. In its chess theme, every number is a move.",
        change: "A full house is now checkmate, with confetti falling over the board."
    },
    {
        title: "A food diary that fills itself in", industry: "Lifestyle", years: "my own app",
        brief: "Most people give up on a food diary because of the typing.",
        part: "I built NutriLens for iOS 26. It recognises food and barcodes on the phone, with no cloud.",
        change: "Point the camera, and the week draws its own chart. A streak gives a reason to come back tomorrow.",
        link: { label: "NutriLens on GitHub", href: "https://github.com/prajapati-nikunj/NutriLens-public" }
    },
    {
        title: "A coach that is only yours", industry: "Personal", years: "my own app, in progress",
        brief: "Recovery exercises are easy to start, and easy to get wrong alone.",
        part: "I'm designing NxN Gym, a friendly workout and recovery coach for iOS with its own cast of characters.",
        change: "Each day has its own plan. Sets, reps and hold time can all be adjusted to the person doing them."
    },
    {
        title: "27 parts, ready to pick up", industry: "Utilities", years: "my own app",
        brief: "The same few screen parts get built again for every new app.",
        part: "I built Essentials, an interactive catalogue of 27 SwiftUI components.",
        change: "Each one has a live demo, so you can try a part before you use it.",
        link: { label: "Essentials on GitHub", href: "https://github.com/prajapati-nikunj/Essentials" }
    },
    {
        title: "Safety before the first hello", industry: "Dating", years: "my approach",
        headings: ["The challenge", "My approach", "What it protects"],
        brief: "People want to meet someone new without giving away more than they mean to.",
        part: "Verified profiles, a distance instead of an exact location, and block and report always one tap away.",
        change: "You decide who can see you, and a block works at once."
    }
];

export interface Industry {
    name: string;
    /** What this kind of app has to get right. */
    need: string;
}

/** Every industry I have worked in. A name that matches a story's industry also filters the stories. */
export const industries: Industry[] = [
    { name: "Enterprise", need: "Roles, audit trails and offline work, because the job cannot wait for a signal." },
    { name: "Insurance", need: "Evidence that still holds up when somebody questions it." },
    { name: "Health and fitness", need: "Readings people act on, so accuracy comes before looks." },
    { name: "Education", need: "Progress that follows the learner across devices and patchy Wi-Fi." },
    { name: "Entertainment", need: "Playback that starts at once and survives a change of network." },
    { name: "Lifestyle", need: "A reason to come back tomorrow that is not another notification." },
    { name: "Dating", need: "Safety first: real people, an approximate location, and a block that works at once." },
    { name: "Social", need: "A feed that stays smooth at any length, and an easy way to report what should not be there." },
    { name: "Gaming", need: "Every frame on time, and rewards nobody can forge." },
    { name: "Utilities", need: "One job, done in seconds, without asking for an account." },
    { name: "Personal", need: "Notes, plans and memories that stay on the device unless you say otherwise." },
    { name: "E-commerce", need: "A checkout that never charges twice and never loses a basket." },
    { name: "Delivery", need: "A live map that stays honest when the driver loses signal." },
    { name: "Food", need: "Menus, prices and stock that can change while someone is still choosing." },
    { name: "Telecom", need: "Usage and balances that match what the network knows." },
    { name: "Real estate", need: "Large photos and maps that load before interest fades." },
    { name: "Energy", need: "Complicated returns, explained so that anyone can decide." }
];

export const education: Education[] = [
    {
        degree: "Master of Computer Applications",
        institution: "VJKM, GTU",
        duration: "2011 - 2015",
        location: "Ahmedabad",
        grade: "7.94 CGPA"
    },
    {
        degree: "Bachelor of Computer Application",
        institution: "NVPAS, SPU",
        duration: "2009 - 2011",
        location: "VVNagar",
        grade: "1st class"
    }
];

export const certifications: Certification[] = [
    { name: "Building with the Claude API", issuer: "Anthropic", issueDate: "Mar 2026" },
    { name: "Claude Code in Action", issuer: "Anthropic", issueDate: "Feb 2026" },
    { name: "Claude 101", issuer: "Anthropic", issueDate: "Feb 2026" },
    { name: "Foundational C# with Microsoft", issuer: "freeCodeCamp", issueDate: "Oct 2023" },
    { name: "JavaScript Algorithms and Data Structures", issuer: "freeCodeCamp", issueDate: "Sep 2023" },
    { name: "Python (Basic) Certificate", issuer: "HackerRank", issueDate: "Sep 2022" },
    { name: "Javascript", issuer: "ILDC IndiaNIC", issueDate: "Jun 2022" },
    { name: "IOS Application Developer", issuer: "ILDC IndiaNIC", issueDate: "Nov 2015" },
    { name: "Professional .Net Developer", issuer: "NVPAS", issueDate: "Mar 2010" },
    { name: "Flutter begening", issuer: "Great Learning" },
    { name: "Data Science Foundations", issuer: "Great Learning" }
];

export const awards: Award[] = [
    {
        name: "First runner-up, Hackathon 2.0",
        description: "Company hackathon"
    },
    {
        name: "Star Award",
        description: "Recognition for outstanding performance"
    }
];

export const strengths = [
    {
        title: "Project Leadership",
        description: "Led diverse mobile-development teams with efficiency and strategic direction. Trusted contributor in estimation and code review panels, ensuring accurate planning and successful project execution."
    },
    {
        title: "Analytical Problem Solving",
        description: "Expert at gathering requirements, analyzing complex technical scenarios, and resolving issues with precision and clarity. Known for attention to detail and commitment to engineering excellence."
    },
    {
        title: "Business-Focused Mindset",
        description: "Blend technical expertise with business understanding. Delivered architecture-driven improvements and boosted project efficiency by 20% through optimized workflows and team synergy."
    },
    {
        title: "Quality Assurance & Code Review",
        description: "Strong advocate for clean code, maintainable architecture, and best development practices. Ensures project quality through structured reviews and continuous improvement."
    },
    {
        title: "Adaptability & Fast Learning",
        description: "Continuously advances skills across technologies including Flutter, SwiftUI, Python, FastAPI, and OpenAI integrations. Quick to adopt new frameworks and development methodologies."
    }
];

export const languages = [
    { name: "Gujarati", level: "Native" },
    { name: "Hindi", level: "Proficient" },
    { name: "English", level: "Advanced" }
];

/** Asked of every feature before it ships. */
export const questions = [
    "Does it behave with no connection?",
    "Does it hold up under load?",
    "Does it work on a three-year-old device?",
    "Can the architecture still change?"
];

export interface Interest {
    /** Picks the picture and the demo that belong to it. */
    id: "offline" | "spatial" | "ai" | "sensors" | "agents";
    name: string;
    /** One short line under the picture. */
    text: string;
    /** What to do in the demo. */
    hint: string;
}

export const interests: Interest[] = [
    { id: "offline", name: "Offline-first systems", text: "The work carries on when the signal does not.", hint: "Save a few notes, then turn the signal back on." },
    { id: "spatial", name: "Spatial computing", text: "A phone that understands the room around it.", hint: "Pull either end to measure the floor." },
    { id: "ai", name: "On-device AI", text: "Smart, without sending anything away.", hint: "Draw a shape. It is recognised here and never sent anywhere." },
    { id: "sensors", name: "Sensors and Bluetooth", text: "A clear signal out of noisy readings.", hint: "Move over the graph to be the signal, then choose how much of the noise to believe." },
    { id: "agents", name: "Agentic workflows", text: "Plain words in, one safe action out.", hint: "Ask for something. Anything hard to undo checks with you first." }
];

export interface Principle {
    title: string;
    text: string;
}

export const principles: Principle[] = [
    { title: "Clean Architecture", text: "The domain knows nothing about screens, networks or databases, so each of them can change without the others noticing." },
    { title: "SOLID", text: "Small types with one reason to change, joined by protocols. That is what makes a use case testable without mocking a framework." },
    { title: "KISS and DRY", text: "The simplest thing that survives real conditions. I remove repetition once it is real, not when I imagine it." },
    { title: "Atomic components", text: "Atoms, molecules, organisms. A screen is assembled from parts that already work, look right and read well aloud." },
    { title: "Performance and scale", text: "What a real device does beats what the diagram promised, so I measure with Instruments before I optimise." },
    { title: "Accessible and maintainable", text: "Contrast, text size and screen readers belong in the design, not in a fix at the end. Old code is modernised in steps, never in one big rewrite." }
];

export interface Gate {
    id: "security" | "testing" | "interface" | "scale";
    label: string;
    title: string;
    text: string;
    checks: Principle[];
}

/** What a release has to pass. These are the standards I work to, not certificates I hold. */
export const gates: Gate[] = [
    {
        id: "security", label: "Security", title: "Security is layers, not a login screen.",
        text: "I plan for one layer to fail and make sure the next one holds. OWASP MASVS guides the app. CASA, which builds on OWASP ASVS, guides the cloud behind it.",
        checks: [
            { title: "Threat model", text: "What is worth stealing, who would try and what stops them, agreed before the code." },
            { title: "OWASP MASVS", text: "Storage, cryptography, sign-in, network, platform, code, resilience and privacy, one by one." },
            { title: "CASA", text: "The same care on the server: access control, sessions, input and configuration." },
            { title: "Keys and secrets", text: "Keychain and Secure Enclave on the device. No secret ever ships inside the app." },
            { title: "Trusted traffic", text: "TLS everywhere, certificate pinning where the risk calls for it, and App Attest to turn fakes away." },
            { title: "Supply chain", text: "Dependencies are audited and kept current, and every change is scanned for leaked keys." }
        ]
    },
    {
        id: "testing", label: "Testing", title: "Tested by code, by machine and by hand.",
        text: "Each kind of test catches what the others miss. The fast ones run on every change, and the slow ones run before every release.",
        checks: [
            { title: "Unit tests", text: "Every business rule at code level, with no screen and no network needed." },
            { title: "UI automation", text: "XCUITest and Detox walk through the main journeys the way a person would." },
            { title: "Regression", text: "A bug becomes a failing test before it gets a fix, so it cannot quietly return." },
            { title: "Manual testing", text: "Real devices, weak signal, one hand, bright sun. The things a script never tries." },
            { title: "Memory leaks", text: "The memory graph and Instruments Leaks, on screens that open and close all day." },
            { title: "Profiling", text: "Time Profiler, Allocations and Hangs, on the oldest device the app supports." }
        ]
    },
    {
        id: "interface", label: "Interface", title: "New where it helps, quiet where it does not.",
        text: "I like working with the newest interface technology. It earns its place when the app gets easier to use, for everyone.",
        checks: [
            { title: "Liquid Glass", text: "Depth that keeps content in front and controls within reach." },
            { title: "Motion with a reason", text: "Springs that show where things came from, and stillness for people who prefer it." },
            { title: "Dynamic Type", text: "Layouts that rearrange themselves when text doubles in size." },
            { title: "Spatial design", text: "RealityKit and visionOS, for content that belongs in the room." },
            { title: "120 frames a second", text: "About eight milliseconds a frame, kept free of work that can wait." },
            { title: "Voice and touch", text: "VoiceOver labels and haptics, designed together with the screen." }
        ]
    },
    {
        id: "scale", label: "Scale", title: "Built for a thousand people, ready for a billion.",
        text: "The habits behind billion-user apps are worth having early. They cost little at the start and a lot to add later.",
        checks: [
            { title: "Staged rollout", text: "One percent first, then more, while the numbers stay healthy." },
            { title: "Feature flags", text: "Anything risky has a switch, so turning it off never needs a new release." },
            { title: "Cache and paginate", text: "Ask for what fits on the screen, and never ask twice for the same thing." },
            { title: "Graceful failure", text: "When one service is down, the rest of the app carries on." },
            { title: "Crash and hang reports", text: "Enough detail to fix a problem without asking anyone to repeat it." },
            { title: "Every market", text: "Right-to-left text, long words, older phones and expensive data." }
        ]
    }
];

/** What changes as an audience grows. */
export const audiences = [
    { size: "1 thousand", text: "Every crash report gets read by a person." },
    { size: "1 million", text: "A bad release now hurts, so each one goes out in stages." },
    { size: "100 million", text: "Old phones and slow networks are no longer edge cases." },
    { size: "1 billion", text: "A one-in-a-million bug reaches a thousand people." }
];

/** How a request to an AI agent becomes an action. */
export const agentSteps: Principle[] = [
    { title: "Intent", text: "Natural language. Ambiguous, and sometimes asking for something that is not permitted." },
    { title: "Agent", text: "Matches the intent to a fixed set of tools. It proposes; it does not get to decide." },
    { title: "Tool call", text: "A typed, schema-checked structure. Anything malformed stops here." },
    { title: "Policy", text: "Permissions and business rules in ordinary code, the same path a person's request would take." },
    { title: "Action", text: "Only now does anything run against the real system." },
    { title: "Result", text: "Confirmed back, with an audit entry." }
];

export interface Project {
    name: string;
    text: string;
    tags: string[];
    /** Leave a link out while the repository is private, or visitors land on a 404. */
    github?: string;
    caseStudy?: string;
}

/** Nikunj's own projects. The first one gets a showcase, the others a card. NxN Gym, Lumen and Tambola live in components/projects. */
export const projects: Project[] = [
    { name: "NutriLens", text: "Nutrition tracking for iOS 26. It recognises food and barcodes on the device, with no cloud, and charts a week of real data.", tags: ["SwiftUI", "Vision", "Swift Charts"], github: "https://github.com/prajapati-nikunj/NutriLens-public" },
    { name: "Nivasya", text: "A luxury real estate app built with SwiftUI and Clean Architecture.", tags: ["SwiftUI", "Clean Architecture"], github: "https://github.com/prajapati-nikunj/Nivasya" },
    { name: "Essentials", text: "An interactive catalogue of 27 SwiftUI components, each with a live demo.", tags: ["SwiftUI", "Component library"], github: "https://github.com/prajapati-nikunj/Essentials" },
    { name: "Lumina Sun", text: "A UX case study that turns solar assets into energy investments people can understand.", tags: ["UX case study", "Product design"], github: "https://github.com/prajapati-nikunj/Lumina-Sun", caseStudy: "/lumina-sun.html" },
    { name: "Ghost", text: "An AI-native software factory: a production system driven end to end by AI.", tags: ["AI", "Automation"] }
];

/** Grouped for quick reading next to the skill map. */
export const stack = [
    { label: "Languages", items: ["Swift", "Objective-C", "Python", "TypeScript", "JavaScript", "Dart"] },
    { label: "Databases", items: ["Core Data", "SwiftData", "Firestore"] },
    { label: "Cloud and DevOps", items: ["Azure DevOps", "CI/CD", "Firebase", "App Store Connect"] }
];
