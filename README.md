# News247.lk

Static news portal hosted via GitHub and Cloudflare Workers (Static Assets).

## How to Publish a New Article
1. Open `public/js/news-data.js`.
2. Copy an existing article object inside `articles: [ ... ]` and paste it at the top of the list.
3. Update the `id`, `title`, `summary`, `category`, `image`, and `body` paragraphs.
4. Commit the change to GitHub — Cloudflare will automatically deploy the update in ~30 seconds.