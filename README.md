# Rohit Sunkari

Static portfolio featuring eight AI, backend and full-stack projects. The opening animation is a scripted simulation. All project descriptions and contact links work without JavaScript.

## Deploy

Import the repository root into Vercel, using the Other preset and main branch. The prebuilt website is committed in site/ and selected by vercel.json. Leave the build command empty. No environment variables are needed.

## Preview

Run `python3 -m http.server 8000 --directory site` and open http://localhost:8000.

## Edit

Edit the config object in build.py, then run `python3 build.py` with Jinja2 installed. Commit the updated site/index.html with the source changes. The template holds the semantic markup. The stylesheet and animation are in site/style.css and site/build.js. Run `python3 art.py` only to regenerate the project illustrations.

The portrait and résumé are personal materials. Font licenses are included in site/.
