// US listings, Chart107 1.1.0 and PlateIFR 1.2.0. Check these with each release.
export const apps = {
  chart107: {
    name: 'Chart107', id: '6838799789', icon: 'icon.webp', exam: 'Part 107 Remote Pilot',
    headline: 'Read a sectional chart one symbol at a time.',
    intro: 'Find the airport, read the airspace boundary and check what the numbers mean. Try a question here or study for the FAA drone exam on iPhone and iPad.',
    free: '130 questions, 3 chart lessons, 15 chart targets and all 4 trainers',
    full: '634 questions, all 12 chart lessons and 60 chart targets',
    shots: [
      ['01-sectional-charts', 'Figure 24 with tappable chart symbols'],
      ['02-sectional-excerpt', 'Practice with a dated sectional excerpt'],
      ['03-mock-exam', 'Timed Part 107 mock exam'],
      ['05-metar-trainer', 'Decode a weather observation'],
      ['06-airspace-trainer', 'Explore airspace layers'],
    ],
    tools: [
      ['practice-test', 'Part 107 practice test', 'Apply the rules to 10 short scenarios about airspace, weather and operations.'],
      ['sectional-chart-quiz', 'Sectional chart quiz', 'Read 12 FAA figures. Identify shelves, towers, airport symbols and chart notes.'],
      ['metar', 'METAR decoding practice', 'Explore three sample reports, then test yourself on winds, visibility and ceilings.'],
    ],
  },
  plateifr: {
    name: 'PlateIFR', id: '6838996383', icon: 'icon.png', exam: 'Instrument Rating Airplane',
    headline: 'Find your way around an approach plate.',
    intro: 'Trace an approach from the briefing strip to the minimums table. Practice here or study for the FAA instrument rating exam on iPhone and iPad.',
    free: '106 questions, 4 interactive charts and all practice labs',
    full: '1,052 questions and all 32 interactive charts',
    shots: [
      ['01-addison-approach', 'Addison Runway 34 on a dated chart in the app'],
      ['02-inline-enroute', 'Enroute chart question with an inline image'],
      ['03-ira-exam-prep', 'Instrument rating mock exam and question bank'],
      ['05-holding-lab', 'Holding pattern practice'],
      ['06-vor-hsi-ils', 'VOR, HSI and ILS instrument practice'],
    ],
    tools: [
      ['practice-test', 'Instrument rating practice test', 'Work through 10 questions on IFR planning, VOR checks and holds.'],
      ['approach-plates', 'Approach plate exercises', 'Read nine details on three instrument approaches at Addison and Portland.'],
      ['holding-entries', 'Holding entry simulator', 'Change the course, heading and turn direction to compare the three entries.'],
    ],
  },
} as const;
export type App = keyof typeof apps;
// The high-resolution figures use different dimensions and orientation from the original files.
export const sectionalImage = (id: string) => `/assets/chart107/figures/${id}.webp?v=1.1`;
export const price = '14.99';
export const guide = 'https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/aero_guide/';
export const supplements = 'https://www.faa.gov/training_testing/testing/supplements';
export const platePDF = 'https://www.faa.gov/sites/faa.gov/files/training_testing/testing/supplements/instrument_rating_akts.pdf';
export const aim = 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/';
export const holding = aim + 'chap5_section_3.html#5-3-8';
export const weather = aim + 'chap7_section_1.html#7-1-28';

export const storeLink = (app: App) => 'https://apps.apple.com/app/id' + apps[app].id;

// Apple's campaign link format. The provider token is public and identifies the developer account.
// Apple reports a campaign only after five people download through it, so every button shares one name.
export const campaign = 'btso-site';
export const campaignLink = (app: App) =>
  'https://apps.apple.com/app/apple-store/id' + apps[app].id + '?' + new URLSearchParams({ pt: '129029638', ct: campaign, mt: '8' });
