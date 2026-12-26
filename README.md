# Aishwaray Tiwary

[Portfolio](https://aishwaraytiwary.me/) · [Project archive](https://aishwaraytiwary.me/projects.html) · [CV](https://aishwaraytiwary.me/Aishwaray_Tiwary_Resume.pdf)

[![Portfolio preview with the 3D robot](assets/preview.png)](https://aishwaraytiwary.me/)

My portfolio runs on GitHub Pages. It uses HTML, CSS, vanilla JavaScript and a Three.js character modeled in code. The project links and résumé work without JavaScript.

## Try it

From the repository root, run `python3 -m http.server 3000` and open [localhost](http://localhost:3000). The generated files are checked in, so the site runs without an npm install.

Drag the robot to turn it, or focus it and use the left and right arrow keys. Click, tap or press Enter to change its expression. Home and the reset button restore the initial pose. The animation starts paused when the browser requests reduced motion. Browsers without WebGL 2 show a static render.

## Change the design

- Edit the homepage in `index.html` and the filterable archive in `projects.html`. Filters read the category directly from each article.
- Layout, themes and interactions live in `styles.css` and `script.js`.
- The robot’s geometry, materials and controls live in `src/model.js`, `src/studio.js` and `src/robot.js`. Run `npm ci` and `npm run build` to rebuild the module and copy the local fonts and license files into `assets/`.
- The aircraft on the project cards is a render of my [Jetways](https://github.com/lishav123/Jetways) model. The fonts are DM Sans, IBM Plex Mono and Caveat. See `assets/fonts/` for licenses.

See [deployment notes](README_DEPLOY.md) for publishing and verification.
