# Assignment 2 — Performance profiling and optimization

The baseline branch is `assignment-2-baseline`. The optimized branch is `assignment-2-optimized`. Both use 2,000 identical synthetic records. `assignment-1` points to the original 48-record project.

## Run either version

```sh
npm ci
npm run dev
```

Choose Researcher on the sign-in screen. Use the prefilled demo credentials, then open Dataset Explorer. Enter `MT-1` to get 1,100 matches. Clear the filter and scroll to MT-2000. The row opens its trajectory.

## Build and reproduce the measurements

```sh
npm run build
npm test
npx vite build --mode profiling --outDir dist-profile
```

The profiling mode enables React's production profiling build. Install Playwright in your tooling environment and set `PLAYWRIGHT_MODULE` to its absolute `index.mjs` path if it is outside the project. Set `CHROME_PATH` if Chrome is installed at a different path.

```sh
node scripts/performance/measure.mjs profiling dist-profile /path/to/evidence/react
node scripts/performance/measure.mjs production dist /path/to/evidence/browser
```

The script runs five measurements and a sixth trace. Report the median of the first five. The script saves raw React timings, a Chrome trace, a bundle inventory and a screenshot. For a separate Lighthouse desktop audit, run `npm run preview`, open `/login` in Chrome and select Performance in the Lighthouse panel. Load the trace archive in Chrome DevTools Performance to examine individual main-thread tasks.

## Result

On this machine at 4× CPU slowdown, mounted rows changed from 2,000 to 20 at the top of the table. Median React render time for the first row mount went from 745.9 to 14.3 ms. The median render during the MT-1 filter action went from 319.6 to 14.3 ms. The cumulative gzip size of the scripts requested through Dashboard fell from 404,139 to 291,591 bytes. Lighthouse scored the login page 97 for both versions.

Virtualization renders a moving window of fixed-height rows. React.memo avoids rendering unchanged mounted rows when props are stable. useMemo retains filtered data for unchanged input and useCallback stabilizes event handlers. Recharts remains in analytics routes that use its richer charts. Dashboard now loads a small chart component separately.
