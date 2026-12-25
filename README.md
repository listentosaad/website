# سعد الرفاعي · Portfolio

Personal portfolio site, built with React, TypeScript and plain CSS from the Claude Design prototype "Saad Portfolio".

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
```

## Where things live

- `src/data.ts`: all page text, products, roles and contact links. Edit copy here.
- `src/components/`: `Header`, the six page sections, `Sunrise` (the picture behind the contact section) and `Footer`.
- `src/scene/`: the scroll-driven particle background (`forms.ts` holds the shapes, `ParticleScene.ts` the canvas loop, mouse tilt and ambient sound), and `FooterScene.ts`, the closing all-particle sunrise (sun, high ground, fog, figure). It pauses off-screen and from the footer's "إيقاف الحركة" button.
- `[data-stage]` boxes: each section has one, and its particle shape is drawn inside it so it stays clear of the text. Move or resize the box in CSS to move the shape.
- `HUB_NODES` and `PATH_STOPS` in `src/scene/forms.ts`: one hub node per team product and one path stop per role. Update them when those lists in `src/data.ts` change.
- `src/index.css`: every style, with colours as CSS variables on `:root`.

`<App density motion trails />` takes the same scene options the prototype exposed as tweaks (defaults: `medium`, `normal`, `true`).
