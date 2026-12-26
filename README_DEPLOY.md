# Publishing the portfolio

The site uses the root of the `main` branch. Keep `CNAME` set to `aishwaraytiwary.me`. The empty `.nojekyll` file lets GitHub Pages serve the checked-in static files directly.

1. When changing the robot or font dependencies, run `npm ci` and `npm run build`. Commit the generated files in `assets/` alongside the source. The poster and link preview images are separate renders.
2. Test both pages with a local HTTP server. Check the navigation, theme, project filters, résumé download and robot controls. Replace `Aishwaray_Tiwary_Resume.pdf` in place to keep existing links working.
3. After pushing to `main`, check the Pages deployment under Actions. Verify the [homepage](https://aishwaraytiwary.me/) and [archive](https://aishwaraytiwary.me/projects.html) over HTTPS.

If Pages settings need to be restored, select **Deploy from a branch**, **main**, and **/ (root)** under **Settings → Pages**.
