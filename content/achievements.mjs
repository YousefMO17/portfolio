// Competitions and their photo galleries. Only genuine photos and screenshots.
// people: true marks photos that show other people — confirm consent before production.

export const achievements = [
  {
    id: 'ieee', event: 'IEEE IC-SIT 2026', full: 'International Competition on Smart Innovation Technologies',
    organizer: 'IEEE Egypt AP-S/MTT-S Joint Chapter', date: 'July 2026', place: 'Egypt',
    role: 'Team member · telemetry, dashboard and network monitoring', result: '3rd Place',
    project: { title: 'MENAWAR', href: '/projects/menawar/' },
    summary: 'Our MTI team presented an AI-powered dual-axis solar tracking and predictive-maintenance system and took third place. I built the SCADA dashboard, the network monitor and the packet-capture validation.',
    credential: 'ieee-ic-sit-2026',
    gallery: [
      { src: '/images/competitions/ieee/award-team-photo', w: 1280, alt: 'The MENAWAR team in white shirts standing with their supervisor, who holds the IC-SIT award plaque', caption: 'Award ceremony', people: true, span: 'wide' },
      { src: '/images/competitions/ieee/menawar-prototype-hardware', w: 1280, alt: 'MENAWAR prototype with a solar panel on a dual-axis mount above a small acrylic greenhouse', caption: 'The prototype', span: 'tall' },
      { src: '/images/competitions/ieee/menawar-poster', w: 1280, alt: 'MENAWAR poster: smart tracking, clean energy, with a large solar panel', caption: 'Competition poster' },
      { src: '/images/competitions/ieee/menawar-wireshark-capture', w: 1280, alt: 'Wireshark capture of the device sending HTTP GET update requests to ThingSpeak', caption: 'Wireshark validation' },
      { src: '/images/competitions/ieee/menawar-thingspeak-telemetry', w: 1280, alt: 'Four ThingSpeak charts: PV voltage, battery voltage, charging current and power', caption: 'ThingSpeak telemetry' },
      { src: '/images/competitions/ieee/menawar-ai-diagnostics-dashboard', w: 1280, alt: 'PV diagnostic dashboard with a weekly report and no fault events', caption: 'Team AI diagnostics dashboard' },
      { src: '/images/competitions/ieee/menawar-app-tracker-control', w: 480, alt: 'MENAWAR mobile app screen with manual tracker direction buttons and storm mode', caption: 'Mobile app · tracker control', span: 'phone' },
      { src: '/images/competitions/ieee/menawar-app-greenhouse', w: 480, alt: 'MENAWAR mobile app greenhouse screen with temperature, humidity and pump controls', caption: 'Mobile app · greenhouse', span: 'phone' },
    ],
  },
  {
    id: 'nasa', event: 'NASA Space Apps Challenge 2026', full: 'NASA International Space Apps Challenge',
    organizer: 'NASA and partner space agencies · local event at El Sewedy University of Technology', date: 'November 14–15, 2026', place: 'El Sewedy University of Technology, Egypt',
    role: 'Team member · backend architecture, deployment and integration', result: 'Participant · Galactic Problem Solver certificate',
    project: { title: 'Red Planet Lab', href: '/projects/red-planet-lab/' },
    summary: 'A weekend hackathon with a five-person team. We built Red Planet Lab, a Mars exploration planner that fuses orbital datasets and compares routes using A* search over MOLA elevation data.',
    credential: 'nasa-space-apps-2026',
    gallery: [
      { src: '/images/competitions/nasa/team-selfie', w: 1280, alt: 'Five team members in matching dark event sweatshirts taking a selfie on a stairway', caption: 'The team', people: true, span: 'wide' },
      { src: '/images/competitions/nasa/red-planet-lab-interface', w: 1280, alt: 'Red Planet Lab interface with a Mars globe, sector list and Jezero Crater details', caption: 'Red Planet Lab interface' },
      { src: '/images/competitions/nasa/mola-terrain-render', w: 1280, alt: 'Grey 3D render of Martian terrain built from MOLA elevation data', caption: 'MOLA terrain render' },
      { src: '/images/competitions/nasa/galactic-problem-solver-certificate', w: 1280, alt: 'Space Apps Challenge Galactic Problem Solver certificate for Youssef Mustafa, November 14–15 2026', caption: 'Participation certificate' },
    ],
  },
];
