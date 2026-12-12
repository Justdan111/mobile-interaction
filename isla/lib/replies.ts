import type { Stay } from '../data/catalog';

const RULES: { match: RegExp; reply: (s: Stay) => string }[] = [
  { match: /check.?in|arriv|early/i, reply: () => 'Check-in is from 14:00 and check-out by 11:00. If your room is ready earlier we’ll message you here — luggage can be left at reception any time.' },
  { match: /check.?out|late|leav/i, reply: () => 'Late check-out until 14:00 is usually possible for $40. Let us know the day before and we’ll confirm.' },
  { match: /airport|transfer|pick.?up|taxi|seaplane/i, reply: (s) => `We can arrange a transfer from the airport to ${s.name}. Send us your flight number and arrival time and we’ll book it.` },
  { match: /pool|spa|gym|massage/i, reply: () => 'The pool is open 07:00–22:00 and spa treatments can be booked at reception or right here in the chat.' },
  { match: /breakfast|dinner|food|restaurant|eat/i, reply: () => 'Breakfast is served 06:30–10:30. Dinner reservations fill up quickly at weekends, so tell us your preferred time.' },
  { match: /cancel|refund/i, reply: () => 'Bookings can be cancelled free of charge up to 48 hours before check-in, straight from the Bookings tab.' },
  { match: /wifi|wi-fi|internet/i, reply: () => 'Wi-Fi is free throughout the property — the password is on the card in your room.' },
  { match: /pet|dog|cat/i, reply: () => 'We’re sorry, we can only accommodate assistance animals.' },
  { match: /thank|thanks|great|perfect/i, reply: () => 'You’re welcome! We look forward to having you with us.' },
];

/** The host's automatic answer to a guest message. */
export function replyTo(text: string, stay: Stay) {
  const rule = RULES.find((r) => r.match.test(text));
  return rule ? rule.reply(stay) : `Thanks for your message! Someone from the ${stay.name} team will reply shortly.`;
}
