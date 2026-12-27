## Summary
Feature allowing users to search for comicbooks issues, trade paperback, volumns, or collected works. 

## Architecture overview (components, how they interact)
Search field: text field where user can enter a search term.

Search paramater tabs: Icons with labels for parameter the search is based on: comic title, character, series, write, artist, publishing company, genre 

Results list: List of comics that fit the search term and selected parameter

List item:
Shows comic book info in results list. Comic book cover show. Expanded view has cover large enough to view characters and details have title, issue number, volume if applicable, publication date, publishing company. Compact view shows title and issue number

Comic Details view:
Shows comic cover able to be clicked to expand view of screen. Comic book details such as title, issue number, volume if applicable, publication date, writer, artist, publishing company, etc.. Links to related comics from same series, characters, adjacent characters, publishing company

Filter:
Ability to filter results based on comic book parameters.

Sort:
Sort based on various parameters such as title, issue number, publication date, etc..

View options: 
Option to select expanded or compact list view

## Data model / schema

## API contracts (endpoints, request/response shapes)
Metron API
ComicVine API
Marvel developers site API

## UI structure or key flows
User enters texts in search field, clicks search which displays a list of results bases on currently selected parameter. Scroll results to find comic.

## Tech stack and constraints (libraries, conventions to follow)
React
Typescript
Supabase

## Edge cases and error handling

## Testing strategy and acceptance criteria
