import { holding, weather } from './catalog';

export type Figure = {
  src: string;
  label: string;
  // Pixel rectangle in the full FAA figure, displayed without covering the answer.
  box: [number, number, number, number];
};
export type Question = {
  prompt: string;
  choices: [string, string, string];
  answer: 0 | 1 | 2;
  why: string;
  source: [string, string];
  figure?: Figure;
};

export function rule(section: string, paragraph: string): [string, string] {
  return ['14 CFR § ' + section + paragraph,
    'https://www.ecfr.gov/current/title-14/section-' + section];
}
export const metarSource: [string, string] = ['FAA AIM 7-1-28', weather];
const holdSource: [string, string] = ['FAA AIM 5-3-8', holding];

export const remote: Question[] = [
  {
    prompt: 'A nearby airport reports 5 SM. From your control station, flight visibility is 2 SM. Does that meet the Part 107 minimum?',
    choices: ['Yes, the airport report controls', 'No, the minimum is 3 SM at the control station', 'Yes, 2 SM is enough in daylight'],
    answer: 1, why: 'The rule uses flight visibility observed from the control station. A station report several miles away cannot establish local flight visibility.',
    source: rule('107.51', '(c)'),
  },
  {
    prompt: 'Which speed is limited to 87 knots under the standard Part 107 operating limits?',
    choices: ['Groundspeed', 'Indicated airspeed', 'True airspeed'],
    answer: 0, why: 'The limit is speed over the ground. Wind can change groundspeed even when airspeed stays constant.',
    source: rule('107.51', '(a)'),
  },
  {
    prompt: 'You plan to operate at 80 ft AGL inside active Class D airspace. What does the airspace rule require before flight?',
    choices: ['A radio call alone', 'No action below 100 ft', 'Prior ATC authorization'],
    answer: 2, why: 'Class D is one of the airspace classes listed in the rule. A low altitude inside that airspace does not remove the requirement.',
    source: rule('107.41', ''),
  },
  {
    prompt: 'A crewed helicopter is approaching your operating area. Who must yield under Part 107?',
    choices: ['The small unmanned aircraft', 'The helicopter if it arrived second', 'Whichever aircraft is higher'],
    answer: 0, why: 'The small unmanned aircraft must give way. Crossing above, below or ahead of the other aircraft requires staying well clear.',
    source: rule('107.37', '(a)'),
  },
  {
    prompt: 'An external camera is securely attached. What else must the pilot verify about that payload before flight?',
    choices: ['That it has a separate battery', 'That it does not impair flight characteristics or control', 'That it weighs less than one pound'],
    answer: 1, why: 'Attachment security is only one check. The load can change balance or handling even when it cannot move.',
    source: rule('107.49', '(e)'),
  },
  {
    prompt: 'Which combination gives the minimum cloud clearances under the standard Part 107 rule?',
    choices: ['500 ft below and 1,000 ft horizontally', '1,000 ft below and 500 ft horizontally', '500 ft below and 2,000 ft horizontally'],
    answer: 2, why: 'Both separation requirements apply to clouds, including layers that do not count as a ceiling in a METAR.',
    source: rule('107.51', '(d)'),
  },
  {
    prompt: 'Two drones will fly at the same time. Can one person serve as visual observer for both under the standard rule?',
    choices: ['Yes, if both drones stay in sight', 'No, the single-aircraft limit also covers observers', 'Yes, if each has a separate pilot'],
    answer: 1, why: 'The limit covers acting as a visual observer, acting as remote pilot in command and manipulating the controls.',
    source: rule('107.35', ''),
  },
  {
    prompt: 'The pilot has checked the weather, airspace and flight restrictions. What else belongs in the operating environment assessment?',
    choices: ['People, property and other ground hazards', 'Only obstacles taller than the flight altitude', 'Only people on the operating crew'],
    answer: 0, why: 'The preflight assessment includes hazards on the ground as well as conditions in the air.',
    source: rule('107.49', '(a)'),
  },
  {
    prompt: 'A drone will be more than 400 ft horizontally from every structure. What is the ordinary Part 107 altitude limit, ignoring any stricter restrictions?',
    choices: ['400 ft above the launch point', '400 ft above mean sea level', '400 ft above the ground beneath the aircraft'],
    answer: 2, why: 'The ordinary limit follows the terrain. The exception for nearby structures does not apply in this example.',
    source: rule('107.51', '(b)'),
  },
  {
    prompt: 'At an airport without a control tower, may a small drone interfere with the traffic pattern if the pilot has announced the flight?',
    choices: ['Yes, after an announcement', 'No, the airport interference rule still applies', 'Yes, if the drone stays below 100 ft'],
    answer: 1, why: 'The airport interference rule also covers heliports and seaplane bases. It applies independently of airspace authorization.',
    source: rule('107.43', ''),
  },
];

export const instrument: Question[] = [
  {
    prompt: 'Your destination has a published Part 97 approach. For the full hour before and after ETA the forecast is a 2,000 ft ceiling above the airport and 3 SM visibility. Is an alternate required by the standard airplane filing rule?',
    choices: ['No, both thresholds are met', 'Yes, visibility must exceed 3 SM', 'Yes, the ceiling must exceed 2,000 ft'],
    answer: 0, why: 'The thresholds are inclusive. The approach and both weather conditions must be present for this exception.',
    source: rule('91.169', '(b)'),
  },
  {
    prompt: 'The destination has a published approach and 6 SM forecast visibility. A 1,900 ft ceiling is forecast for 30 minutes after ETA. Does the airplane filing exception apply?',
    choices: ['Yes, visibility compensates', 'Yes, only ETA matters', 'No, the ceiling dips below the threshold inside the window'],
    answer: 2, why: 'The window extends one hour on each side of ETA. Both ceiling and visibility must meet the thresholds throughout.',
    source: rule('91.169', '(b)(2)(i)'),
  },
  {
    prompt: 'For an airplane planning an eligible precision approach at the alternate, what standard forecast minima apply when none are specified?',
    choices: ['800 ft and 2 SM', '600 ft and 2 SM', '2,000 ft and 3 SM'],
    answer: 1, why: 'The standard precision alternate values are 600 ft and 2 SM. Check the procedure for restrictions and specified alternate minima first.',
    source: rule('91.169', '(c)(1)(i)(A)'),
  },
  {
    prompt: 'For an eligible nonprecision approach at an airplane alternate with no specified alternate minima, which standard values apply?',
    choices: ['800 ft and 2 SM', '600 ft and 2 SM', '800 ft and 1 SM'],
    answer: 0, why: 'The standard nonprecision ceiling is 200 ft higher than the precision value. The visibility requirement is the same.',
    source: rule('91.169', '(c)(1)(i)(B)'),
  },
  {
    prompt: 'In IFR conditions, your airplane needs an alternate. After reaching the destination and then the alternate, what additional fuel time does Part 91 require at normal cruising speed?',
    choices: ['20 minutes', '30 minutes', '45 minutes'],
    answer: 2, why: 'For this airplane scenario, allow 45 more minutes at normal cruise. Account for expected weather and winds in the fuel calculation.',
    source: rule('91.167', '(a)'),
  },
  {
    prompt: 'Using the operational check option for IFR VOR navigation, how recently must the equipment have passed its check?',
    choices: ['Within 90 days', 'Within the preceding 30 days', 'Since the last annual inspection'],
    answer: 1, why: 'The operational check option has a 30-day window. The regulation also provides a separate approved maintenance procedure option.',
    source: rule('91.171', '(a)'),
  },
  {
    prompt: 'A VOR check at a designated airport surface checkpoint shows a 5° error. Is it within tolerance?',
    choices: ['No, the limit is ±4°', 'Yes, the limit is ±6°', 'Yes, the limit is ±10°'],
    answer: 0, why: 'The surface checkpoint limit is four degrees in either direction. Six degrees applies to a designated airborne checkpoint.',
    source: rule('91.171', '(b)(2) and (3)'),
  },
  {
    prompt: 'Which turns define a standard holding pattern?',
    choices: ['Left at both ends', 'Right at the fix and left outbound', 'Right at both ends'],
    answer: 2, why: 'Standard holds use right turns. Left turns make the hold nonstandard and mirror the recommended entry sectors.',
    source: holdSource,
  },
  {
    prompt: 'For a standard timed hold at exactly 14,000 ft MSL, what is the inbound leg time?',
    choices: ['90 seconds', '60 seconds', '120 seconds'],
    answer: 1, why: 'One minute applies through 14,000 ft MSL. The 90-second target applies above that altitude. Distance-defined legs use a different method.',
    source: holdSource,
  },
  {
    prompt: 'A chart specifies left turns in the hold. How do the recommended entry sectors change?',
    choices: ['Mirror them across the holding course', 'Use the right-turn sectors unchanged', 'Use only a direct entry'],
    answer: 0, why: 'The holding side changes. Reflect the entry diagram so that the 70° line is oriented for the new holding side.',
    source: holdSource,
  },
];
