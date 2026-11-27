export const SITE_SETTINGS = {
  id: 1,
  brandName: 'AvionFlightReservation',
  tagline: 'Independent travel assistance',
  phoneDisplay: '+1 877 702 9887',
  phoneE164: '+18777029887',
  email: 'reservation@avionflightreservation.com',
  mailingAddress: '100 King Street West, Suite 1500, Toronto, ON M5X 1C9, Canada (mailing address)',
  supportHours: 'Phone assistance during staffed hours (timezone confirmed on your quote)',
  disclosureShort:
    'AvionFlightReservation is an independent travel assistance company. We are not an airline, bank, hotel brand or loyalty program.',
  disclosureFull:
    'AvionFlightReservation provides independent, paid travel assistance. We are not affiliated with, authorized by or endorsed by any airline, bank, hotel brand or loyalty program, and we are not an official help desk. Brand names are used only to describe a traveller’s request and belong to their owners. Our assistance fee is separate from supplier charges and is quoted before you agree.',
  legalEntityName: null,
  licenceNumber: null,
  seoTitle: 'AvionFlightReservation — Independent Travel Assistance by Phone',
  seoDescription:
    'Flights, hotels, points and trip changes handled by real travel specialists. Assistance fee quoted in writing before any paid work.',
  googleAdsId: null,
  callConversionTag: null,
  leadConversionTag: null,
  callbacksEnabled: true,
}

export const DESTINATIONS = [
  { title: 'City breaks', region: 'Canada & USA', blurb: 'Short-haul trips timed around your schedule.', imageUrl: '/images/travel/airport-journey.webp', imageAlt: 'Traveller waiting at an airport window', sortOrder: 1 },
  { title: 'Ocean-view stays', region: 'Mexico & Caribbean', blurb: 'Beach resorts with the fine print checked.', imageUrl: '/images/travel/oceanview-stay.webp', imageAlt: 'Hotel room overlooking the ocean', sortOrder: 2 },
  { title: 'Coastal Europe', region: 'Europe', blurb: 'Multi-city routes through the Mediterranean.', imageUrl: '/images/travel/coastal-discovery.webp', imageAlt: 'Colourful coastal town', sortOrder: 3 },
  { title: 'Road trips', region: 'North America', blurb: 'Fly-drive plans with the timings lined up.', imageUrl: '/images/travel/scenic-road-trip.webp', imageAlt: 'Mountain road at sunset', sortOrder: 4 },
  { title: 'Cruise connections', region: 'Worldwide', blurb: 'Flights that land well before you sail.', imageUrl: '/images/travel/cruise-horizon.webp', imageAlt: 'Cruise ship on the horizon', sortOrder: 5 },
  { title: 'Rail & more', region: 'Europe & Canada', blurb: 'Rail legs planned around your flights.', imageUrl: '/images/travel/rail-planning.webp', imageAlt: 'Train travel planning on a table', sortOrder: 6 },
]

export const FAQS = [
  { question: 'How much does your help cost?', answer: 'Our assistance fee depends on the scope of your request. We quote it in writing before any paid work starts, and nothing is charged for that work until you accept. Airfares, hotel rates and program fees are charged separately by the supplier.', category: 'fees', sortOrder: 1 },
  { question: 'Are you an airline, bank or official loyalty program desk?', answer: 'No. AvionFlightReservation is an independent travel assistance company. We are not affiliated with airlines, hotel brands, banks or loyalty programs. For account access and official program support, use the program’s own channels.', category: 'general', sortOrder: 2 },
  { question: 'Can you help me book a flight with points or miles?', answer: 'Yes. Share your travel dates, destination and approximate balances. We compare redemption options with cash fares and guide the steps you take in your own account. We never ask for passwords or one-time codes.', category: 'points', sortOrder: 3 },
  { question: 'How do I change or cancel an existing booking?', answer: 'Share your booking reference, passenger names and travel dates. We review who issued the ticket and its rules, then explain your change, refund or credit options. Fees and refunds depend on the supplier’s rules.', category: 'changes', sortOrder: 4 },
  { question: 'What happens after I request a callback?', answer: 'A specialist calls you within staffed hours to understand your trip, confirm what we can help with and quote our assistance fee. You decide whether to go ahead.', category: 'general', sortOrder: 5 },
  { question: 'Which destinations do you cover?', answer: 'We help with trips within and between Canada, the USA, Europe and Mexico, and with many worldwide itineraries.', category: 'general', sortOrder: 6 },
]
