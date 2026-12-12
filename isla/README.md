# Isla

Hotel and travel booking app. Swipe the blue disc along the glass track to get
in, then browse hotels, resorts, places and flights under a floating frosted
tab bar.

- **Home** — location (flights depart from it), search, filters, category chips, photo cards with save and open.
- **Details** — rating, save, photo gallery, what we offer, description, reviews, chat with the hotel, Book Now.
- **Booking** — date-range calendar, guests, room or cabin, payment choice and a price breakdown, then a confirmation.
- **Saved / Bookings / Messages** — favourites by type; upcoming, past and cancelled trips with cancellation; hotel chats that answer back.

## Motion

Pushes slide in from the right with a full-width swipe back, listings rise into
place, and checkout comes up from below. The tab disc springs between tabs and each
tab's content fades up on focus. Cards deal in with a stagger, hearts pop with a
ring, the Details hero parallaxes and stretches on pull, chat bubbles spring in
from their side, and the gallery zooms on double-tap or pinch and closes on a
swipe down. Looping motion stops when the system's Reduce Motion is on.

```bash
npm install
npm start        # Metro on port 8099
npx jest -w 3 --no-watchman
```

Photos are free-licence Unsplash images listed in `tools/photos.tsv`.
`tools/fetch-photos.sh` downloads them and `tools/make-art.py` (Pillow + numpy)
resizes each one and measures how strong a scrim white text needs over it,
regenerating `lib/media.ts`. Add a row, run both, and the new photo gets the
same treatment.
