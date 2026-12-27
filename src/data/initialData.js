export const BRAND_INFO = {
  company: 'ATITECH EDU PVT LTD',
  subtitle: 'EMPOWERING EDUCATION WITH TECHNOLOGY',
  tagline: 'INNOVATE • EDUCATE • ELEVATE',
  phone: '+91 63958 04360',
  optionBadge: '03',
  optionTitle: 'OPTION 3: EVENT REGISTRATION & TICKETING PLATFORM',
  problemOverview:
    'College events face manual registrations, payment confusion, poor attendee tracking, and no participant database.',
  objective:
    'Create a platform that automates event registration, ticketing, and attendance management.',
};

export const CORE_FEATURES = [
  {
    id: 'event-management',
    title: 'Event Management',
    description: 'Create, schedule, and publish campus events with live seat capacity.',
    icon: 'CalendarCog',
  },
  {
    id: 'online-registration',
    title: 'Online Registration',
    description: 'Fast digital signup forms replacing manual spreadsheets and queues.',
    icon: 'UserPlus',
  },
  {
    id: 'ticket-booking',
    title: 'Ticket Booking',
    description: 'Instant e-tickets with unique scannable QR codes and tier options.',
    icon: 'Ticket',
  },
  {
    id: 'secure-payments',
    title: 'Secure Payments',
    description: 'Razorpay (Test Mode) checkout supporting UPI, cards, and netbanking.',
    icon: 'ShieldCheck',
  },
  {
    id: 'attendance-tracking',
    title: 'Attendance Tracking',
    description: 'Real-time QR ticket validation and duplicate-entry prevention at gates.',
    icon: 'UsersCheck',
  },
  {
    id: 'reports-analytics',
    title: 'Reports & Analytics',
    description: 'Centralized participant database, revenue tracking, and CSV exports.',
    icon: 'PieChart',
  },
];

export const VALUE_PILLARS = [
  { title: 'Seamless Event Experience', icon: 'UserCheck' },
  { title: 'Secure & Reliable Platform', icon: 'Shield' },
  { title: 'Better Attendee Engagement', icon: 'Users' },
  { title: 'Data-Driven Insights', icon: 'TrendingUp' },
];

export const TECH_STACK = [
  { layer: 'Frontend', value: 'React, CSS', icon: 'Code2', color: '#1e88e5' },
  { layer: 'Backend', value: 'Node.js, Express.js', icon: 'Server', color: '#16a34a' },
  { layer: 'Database', value: 'Firebase / Supabase', icon: 'Database', color: '#0284c7' },
  {
    layer: 'Integrations',
    value: 'Razorpay (Test Mode), QR ticket validation',
    icon: 'Puzzle',
    color: '#7c3aed',
  },
];

export const SKILLS_GAINED = [
  { title: 'Payment gateway integration', icon: 'CreditCard' },
  { title: 'QR validation', icon: 'QrCode' },
  { title: 'Backend APIs', icon: 'Settings' },
  { title: 'Deployment', icon: 'CloudUpload' },
];

export const OUTCOMES = [
  'Automated registrations & ticketing',
  'Centralized participant database',
  'Accurate revenue tracking',
  'Scalable event operations',
  'Monetizable per event',
];

export const INITIAL_EVENTS = [
  {
    id: 'evt-hack-2026',
    title: 'AtiTech National Hackathon 2026',
    category: 'Hackathon',
    date: '2026-04-18',
    time: '09:00 AM',
    venue: 'Main Innovation Auditorium, Block A',
    price: 299,
    capacity: 200,
    registered: 142,
    organizer: 'AtiTech Coding Club',
    description:
      '24-hour inter-college coding marathon focused on EdTech, AI, and FinTech solutions with mentorship and cash prizes.',
    highlights: ['24-Hour Sprint', 'Certificate & Swag Kit', 'Mentorship'],
  },
  {
    id: 'evt-ai-workshop',
    title: 'Full-Stack React & AI Agents Bootcamp',
    category: 'Workshop',
    date: '2026-04-25',
    time: '10:30 AM',
    venue: 'Seminar Hall 2, CS Department',
    price: 149,
    capacity: 120,
    registered: 89,
    organizer: 'ATITECH EDU Labs',
    description:
      'Hands-on workshop covering modern React architecture, Node.js REST APIs, payment integration, and cloud deployment.',
    highlights: ['Live Coding', 'Project Deployment', 'E-Certificate'],
  },
  {
    id: 'evt-tech-summit',
    title: 'Campus Tech & Career Summit',
    category: 'Technical',
    date: '2026-05-03',
    time: '11:00 AM',
    venue: 'Central Convention Center',
    price: 0,
    capacity: 350,
    registered: 268,
    organizer: 'Training & Placement Cell',
    description:
      'Industry leaders share insights on software engineering careers, system design, and building scalable products.',
    highlights: ['Free Entry', 'Industry Panel', 'Q&A Session'],
  },
  {
    id: 'evt-cultural-fest',
    title: 'Elevate Cultural & Music Night',
    category: 'Cultural',
    date: '2026-05-12',
    time: '06:00 PM',
    venue: 'Open Air Amphitheatre',
    price: 199,
    capacity: 500,
    registered: 412,
    organizer: 'Student Cultural Council',
    description:
      'Annual evening of live band performances, dance showcases, and digital light shows with seamless QR gate entry.',
    highlights: ['Live Band', 'Food Stalls', 'QR Express Entry'],
  },
];

export const INITIAL_REGISTRATIONS = [
  {
    ticketId: 'ATI-2026-8491',
    eventId: 'evt-hack-2026',
    eventTitle: 'AtiTech National Hackathon 2026',
    eventDate: '2026-04-18',
    eventVenue: 'Main Innovation Auditorium, Block A',
    attendeeName: 'Aarav Sharma',
    email: 'aarav.sharma@college.edu',
    phone: '+91 98765 43210',
    department: 'B.Tech CSE (3rd Year)',
    quantity: 1,
    amountPaid: 299,
    paymentId: 'pay_test_99182736',
    paymentStatus: 'Paid (Razorpay Test)',
    checkedIn: true,
    checkedInAt: '2026-04-18 08:47 AM',
    bookedAt: '2026-04-02 11:20 AM',
  },
  {
    ticketId: 'ATI-2026-3720',
    eventId: 'evt-ai-workshop',
    eventTitle: 'Full-Stack React & AI Agents Bootcamp',
    eventDate: '2026-04-25',
    eventVenue: 'Seminar Hall 2, CS Department',
    attendeeName: 'Priya Verma',
    email: 'priya.verma@college.edu',
    phone: '+91 98112 33445',
    department: 'BCA (2nd Year)',
    quantity: 1,
    amountPaid: 149,
    paymentId: 'pay_test_77441122',
    paymentStatus: 'Paid (Razorpay Test)',
    checkedIn: false,
    checkedInAt: null,
    bookedAt: '2026-04-04 03:15 PM',
  },
  {
    ticketId: 'ATI-2026-5104',
    eventId: 'evt-tech-summit',
    eventTitle: 'Campus Tech & Career Summit',
    eventDate: '2026-05-03',
    eventVenue: 'Central Convention Center',
    attendeeName: 'Rohan Patel',
    email: 'rohan.patel@college.edu',
    phone: '+91 97654 11223',
    department: 'B.Tech IT (4th Year)',
    quantity: 2,
    amountPaid: 0,
    paymentId: 'free_pass_5104',
    paymentStatus: 'Free Pass',
    checkedIn: false,
    checkedInAt: null,
    bookedAt: '2026-04-06 09:40 AM',
  },
];
