# NK Portfolio
portfolio webpage

## Editing
Tailwind is precompiled. After adding or changing Tailwind classes, rebuild and commit `assets/css/tailwind.css`:

```bash
npm ci
npm run build:css
```

Third-party libraries are self-hosted in `assets/vendor/`. The Content-Security-Policy in `index.html` blocks inline scripts and external script hosts, so put JavaScript in `assets/js/`.
