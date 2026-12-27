1. Overview / problem statement
Comicbook Tracker application. Tracks the comicbooks in user's personal collection, the comics they want to buy and comics they are reading/read.

2. Goals
- Check whether I own an issue in under 10 seconds, on a phone browser
- Keep collection, reading status, and shopping lists in one place

3. Users / personas
Userbase is myself, avid comicbook reader and collector. Future may include other comicbook collectors and readers.

4. User stories or use cases
Search for comic in database. Click the comic row item and see more details about the comic. User then can clicks icons for adding to collection, adding to wishlist, marking as read or want to read.

5. Functional requirements (ordered by priority)
FR1: 
Search for all comicbook issues, trades, volumns, collected works based on comic character, title, year, writer, artist, etc..  Expands to a view the cover larger and read information about the comic. 

FR2:
Easily search comicbook from a database to add it to the collection. Search comic book collection. The user should be able to mark which variant of the issue they have. Holds status if comic is kept or sold. Marks if comic collected work is fully collected.
- From comic details, user can add a copy in 2 taps or fewer
- User can choose a variant, or leave it as "Unknown"
- If already owned, show the existing copies before adding another
- New copies default to "Kept"

FR3:
User has ability to mark is they want to buy the comic. They can make a priority shopping short list they are collecting for the day with ability to add prices they are want to buy at. They can sort how much they want. They can make varying shopping lists to reference in the future. 

FR4:
User has ability to mark a comic issue, storyline, or collected work as have read, reading, wanting to read, or did not finish.

FR5:
Comic database holds comics from all different comicbook companies including marvel, dc, image, dark horse, boom, idw, dynamite, onipress, arhcie, valiant, frantagraphics, independent etc..

FR6:
Update searchable items as new comicbooks are published

FR7:
Ability to select multiple at a time in list and change status for all selected.

FR8: 
Show the lists in multiple formats: expanded view with a good amount of info and large thumbnail of the cover and compact view with a small cover with title.

FR9:
Read the content from local folder (including external drive), determine the comics those files are based on the file name, add those to the comic reading list with option to mark if already read if not already on comic read list. 


6. Non-functional requirements (performance, security, accessibility)
- Check whether I own an issue in under 10 seconds, on a phone browser
- Search results appear within 2 seconds
- Usable one-handed on a 375px-wide phone screen
- Private login; data syncs between phone and desktop
- Collection and today's list can be viewed offline
- Export all my data to CSV or JSON

7. Success metrics
Check whether I own an issue in under 10 seconds, on a phone browser. Database holds at least 95% of all comicbooks ever published and the varying versions of those comics.

8. Out of scope (Later)
- Rate/review comicbooks out for 5 stars at 1 decimal granularity
- Create suggestions based on read comicbooks and ratings
- Holds estimate CGC grade is provided by user (1.0, 5.0, 8.5, 9.0, 9.8, .etc). 
- price valuation
- mobile notive app
- Search comicbook based on picture of cover and/or barcode

9. Open questions, risks, dependencies
Needs to pull comicbook info from the publishing companies such as with a public api if available.Need to determine best way to drill down to find the different comics user is searching for whether that be an issue or varying groupoing of comics. 

Does owning a trade count as owning its issues?	No, but show "you own this in a trade"
Does reading a trade mark its issues as read?	Yes, with an undo
Can I own several copies of an issue?	Yes, each with its own variant and kept/sold status
What happens when I buy a listed comic?	Add to collection, remove from active shopping lists
What if a comic isn't in the database?	Add it manually

10. Timeline or milestones
1. Catalog search and comic details
2. Collection and reading status
3. Shopping lists and offline access
4. Bulk edit, list views, folder import

11. Data model / schema
- Comic: series, volume, issue number, publisher, date, creators, characters, cover
- Variant: comic, name, cover
- Collected edition: title, format, issues included
- Owned copy: comic or edition, variant, kept/sold, date added
- Reading status: Want to Read, Reading, Read, or DNF (separate from ownership)
- Shopping list: name, date, items (target price, priority 1-5)