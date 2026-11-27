type Detail = {
  overview: string
  audience: string
  steps: { title: string; text: string }[]
  scenarios: { title: string; text: string }[]
  faqs: { question: string; answer: string }[]
}

const quoteStep = { title: 'Get your quote', text: 'We confirm the scope and quote our assistance fee in writing before any paid work.' }

/** Detail-page content per service slug. Filled only where a service has no overview yet. */
export const SERVICE_DETAILS: Record<string, Detail> = {
  'flight-booking': {
    overview: 'Searching fares across tabs and airlines takes hours, and the cheapest result is not always the best one. We compare published fares, connection times, baggage and change rules, then book the option you choose.',
    audience: 'Travellers who want a second pair of eyes on price, routing and fare rules before paying.',
    steps: [{ title: 'Share your trip', text: 'Dates, airports, passengers and what matters most to you.' }, quoteStep, { title: 'Compare options', text: 'Two or three clear options with price, stops and rules side by side.' }, { title: 'Book and confirm', text: 'You choose, we complete the booking and send a written summary.' }],
    scenarios: [{ title: 'Multi-city in Europe', text: 'Open-jaw routes that are cheaper than two round trips.' }, { title: 'Family travel', text: 'Seats together and baggage that fits the whole family.' }, { title: 'Tight connections', text: 'We flag connections that look short for your airport.' }],
    faqs: [{ question: 'Do you find cheaper fares than online?', answer: 'We compare published fares and explain the trade-offs. Sometimes the best value is not the lowest price once baggage and change rules are counted.' }, { question: 'Who issues my ticket?', answer: 'Your quote names the booking supplier. The airline remains responsible for carriage under its contract of carriage.' }],
  },
  'points-redemption': {
    overview: 'Points can be worth a lot or very little depending on how you use them. We compare cash prices with redemption options, explain transfer partners and surcharges, and guide every step you take in your own account.',
    audience: 'Anyone holding travel points or airline miles who wants a clear answer on the best way to use them.',
    steps: [{ title: 'Share balances and dates', text: 'Approximate balances only. Never passwords or codes.' }, quoteStep, { title: 'Cash vs points breakdown', text: 'A written comparison of what each option really costs.' }, { title: 'Guided redemption', text: 'We walk you through each step inside your own account.' }],
    scenarios: [{ title: 'Business class for less', text: 'Checking whether a partner redemption beats the cash fare.' }, { title: 'Family trip on points', text: 'Finding enough award seats on the same flight.' }, { title: 'Points vs a sale fare', text: 'Sometimes paying cash and saving points is smarter.' }],
    faqs: [{ question: 'Will you log in to my account?', answer: 'No. We never ask for passwords, PINs or one-time codes. You stay in control of your account.' }, { question: 'Are you part of any rewards program?', answer: 'No. We are independent and not affiliated with any bank, airline or loyalty program.' }],
  },
  'flight-changes': {
    overview: 'Change fees, fare differences and schedule-change rules are easy to misread. We review your ticket, check what changes are allowed and lay out your options clearly.',
    audience: 'Travellers whose plans have moved and who want to understand options before paying a change fee.',
    steps: [{ title: 'Share your booking', text: 'Booking reference, names and what needs to change.' }, quoteStep, { title: 'Review the rules', text: 'Fare rules, change fees and fare difference checked.' }, { title: 'Make the change', text: 'We guide or arrange the change and confirm in writing.' }],
    scenarios: [{ title: 'New travel dates', text: 'Moving a trip forward or back with the least cost.' }, { title: 'Airline schedule change', text: 'Checking free change options after a schedule change.' }, { title: 'Missed connection risk', text: 'Rebooking options before you head to the airport.' }],
    faqs: [{ question: 'Can every ticket be changed?', answer: 'It depends on the fare rules. Some basic fares cannot be changed at all; we tell you up front.' }, { question: 'Do you charge the change fee?', answer: 'Airline change fees and fare differences are set by the airline. Our assistance fee is separate and quoted first.' }],
  },
  'cancellations-refunds': {
    overview: 'Cancelling too early or the wrong way can turn a refund into a credit. We review your ticket rules first and explain whether a refund, credit or tax refund applies.',
    audience: 'Travellers deciding whether to cancel, or dealing with an airline cancellation.',
    steps: [{ title: 'Tell us what happened', text: 'Your booking and whether you or the airline cancelled.' }, quoteStep, { title: 'Check entitlements', text: 'Refund, credit and schedule-change rules reviewed.' }, { title: 'Next steps', text: 'Clear steps and help preparing your refund request.' }],
    scenarios: [{ title: 'Airline cancelled my flight', text: 'Understanding refund vs rebooking options.' }, { title: 'I need to cancel', text: 'Checking what you get back before you cancel.' }, { title: 'Non-refundable ticket', text: 'Looking for taxes or credits you may still recover.' }],
    faqs: [{ question: 'Can you guarantee a refund?', answer: 'No. Refunds are decided by the supplier under its rules. We explain the options and help you request what applies.' }, { question: 'How long do refunds take?', answer: 'Timelines are set by each supplier and payment provider; we tell you what to expect for your case.' }],
  },
  'hotel-booking': {
    overview: 'Two similar rooms can have very different cancellation windows and extra fees. We shortlist stays that fit your trip and flag the fine print before you book.',
    audience: 'Travellers who want the right location and terms without reading every listing.',
    steps: [{ title: 'Share your stay', text: 'Destination, dates, budget and must-haves.' }, quoteStep, { title: 'Shortlist', text: 'A few options with rates, fees and cancellation windows.' }, { title: 'Book and confirm', text: 'We arrange your choice and send the details.' }],
    scenarios: [{ title: 'Beach resort', text: 'Resort fees and inclusions compared clearly.' }, { title: 'Airport hotel', text: 'Shuttle times matched to your flight.' }, { title: 'City stay', text: 'Neighbourhoods that suit your plans.' }],
    faqs: [{ question: 'Do you add fees to hotel rates?', answer: 'Hotel rates are charged by the hotel or booking supplier. Our assistance fee is separate and quoted first.' }],
  },
  'seat-selection': {
    overview: 'Seat maps, paid seats and family seating rules differ by airline and fare. We check what is available and help you secure the seats that matter.',
    audience: 'Families, groups and long-haul travellers who want to sit where they planned.',
    steps: [{ title: 'Share your booking', text: 'Flights, passengers and seating needs.' }, quoteStep, { title: 'Check seat maps', text: 'Available seats and fees reviewed.' }, { title: 'Secure seats', text: 'Seats selected or requested and confirmed.' }],
    scenarios: [{ title: 'Sitting together', text: 'Keeping families and groups side by side.' }, { title: 'Extra legroom', text: 'Comparing paid seat options on long flights.' }, { title: 'Accessibility needs', text: 'Making sure requests are on your booking.' }],
    faqs: [{ question: 'Are seats always free?', answer: 'Not always. Many fares charge for seat selection; we show the costs before anything is booked.' }],
  },
  baggage: {
    overview: 'Baggage allowances depend on the airline, fare and route, and mixed itineraries make it harder. We explain what is included and help add bags before you fly.',
    audience: 'Anyone who wants to avoid surprise fees at the check-in desk.',
    steps: [{ title: 'Share your trip', text: 'Flights and how much you plan to bring.' }, quoteStep, { title: 'Check allowances', text: 'Included bags and extra-bag prices explained.' }, { title: 'Add bags', text: 'Extra or special bags arranged where possible.' }],
    scenarios: [{ title: 'Sports equipment', text: 'Skis, golf clubs and oversized items.' }, { title: 'Two airlines, one trip', text: 'Which baggage rules apply to your journey.' }, { title: 'Delayed bag', text: 'Next steps and who to contact.' }],
    faqs: [{ question: 'Which baggage rule applies on connecting flights?', answer: 'It depends on how the ticket was issued. We check your itinerary and explain which rules apply.' }],
  },
  'trip-planning': {
    overview: 'Multi-stop trips have a lot of moving parts. We line up flights, stays and connection times into one written plan you can follow.',
    audience: 'Travellers planning longer or multi-destination trips who want everything coordinated.',
    steps: [{ title: 'Share your ideas', text: 'Places, dates and the kind of trip you want.' }, quoteStep, { title: 'Draft the plan', text: 'Flights, stays and timings in one itinerary.' }, { title: 'Finalise and book', text: 'Adjust together, then arrange each part.' }],
    scenarios: [{ title: 'Europe in two weeks', text: 'Three cities with efficient flights or rail.' }, { title: 'Cruise plus flights', text: 'Arriving early enough before embarkation.' }, { title: 'Fly-drive holiday', text: 'Flights and rental timing lined up.' }],
    faqs: [{ question: 'Can you plan only part of my trip?', answer: 'Yes. We can help with as much or as little as you need; the scope is set in your quote.' }],
  },
}
