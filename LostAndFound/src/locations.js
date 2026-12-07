// Babcock campus places for the report form. To add or rename a place, edit the lists below.
//
// Sources: Babcock's official halls of residence page and campus pages (halls, Laz Otti Memorial Library,
// University Stadium, Amphitheatre, Pioneer Church, BUTH, BU Cafeteria, BUCODeL, sports facilities).
// Emerald, Topaz, the A to E lecture rooms, EAH, New Horizon 1 and 2 and the computer lab come from students.

export const LECTURE = 'Lecture rooms';
export const OTHER = 'Somewhere else';

export const LOCATION_GROUPS = [
  {
    key: 'academic',
    label: 'Lecture & labs',
    icon: 'school',
    detailLabel: 'Room number (optional)',
    places: [
      'SAT',
      LECTURE,
      'EAH',
      'BUTH',
      'Computer lab',
      'New Horizon 1',
      'New Horizon 2',
      'BUCODeL',
    ],
  },
  {
    key: 'male',
    label: 'Male halls',
    icon: 'male',
    detailLabel: 'Room number (optional)',
    places: [
      'Emerald Hall',
      'Samuel Akande Hall',
      'Gideon Troopers Hall',
      'Topaz Hall',
      'Welch Hall',
      'Neal Wilson Hall',
      'Winslow Hall',
      'Nelson Mandela Hall',
      'Bethel Splendor Hall',
      'Gamaliel Hall',
    ],
  },
  {
    key: 'female',
    label: 'Female halls',
    icon: 'female',
    detailLabel: 'Room number (optional)',
    places: [
      'Felicia Adebisi Dada Hall',
      'Queen Esther Hall',
      'Platinum Hall',
      'Ameyo Adadevoh Hall',
      'Justice Deborah Hall',
      'Havilah Gold Hall',
      'Crystal Hall',
      'White Hall',
      'Nyberg Hall',
      'Ogden Hall',
    ],
  },
  {
    key: 'campus',
    label: 'Around campus',
    icon: 'compass',
    detailLabel: 'Floor or spot (optional)',
    places: [
      'Laz Otti Library',
      'University Stadium',
      'Pioneer Church',
      'BU Cafeteria',
      'Amphitheatre',
      'University Gate',
      'Student Support Centre',
      'EG White Research Centre',
      'Football field',
      'Basketball court',
      'Tennis court',
      'Volleyball court',
      'Fitness gym',
    ],
  },
];

export const emptyLocation = { group: 'academic', place: '', detail: '', custom: '' };

export function detailPlaceholder(group, place) {
  if (place === LECTURE) return 'A102';
  if (group === 'campus' || place === OTHER) return '2nd floor, near the entrance';
  return '214';
}

export function detailHint(place) {
  if (place === LECTURE) return 'Blocks A to E, followed by the room number, for example A102 or E310.';
  return '';
}

// Turns the picker's choices into the single text shown on a report.
//   { place: 'Samuel Akande Hall', detail: '214' }  ->  "Samuel Akande Hall, Room 214"
//   { place: 'Lecture rooms',      detail: 'a102' }  ->  "Lecture room A102"
export function composeLocation({ place, detail, custom }) {
  const where = place === OTHER ? custom.trim() : place;
  const extra = detail.trim();
  if (!where) return '';
  if (!extra) return where;
  if (place === LECTURE) return `Lecture room ${extra.toUpperCase()}`;
  const looksLikeRoom = /^[A-Za-z]?\d{1,4}[A-Za-z]?$/.test(extra);
  return `${where}, ${looksLikeRoom ? 'Room ' : ''}${extra}`;
}
