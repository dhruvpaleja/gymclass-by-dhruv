# Gym Class App Store listing (concept)
Unsolicited concept by Dhruv Paleja, not affiliated with Gym Class or IRL Studios.

Live: https://gymclass-by-dhruv.chindhru.workers.dev

The Mobile app button on play.gymclass.com sends iPhones to apps.apple.com/app/id6459104919, Gym Class VR: Companion App, whose listing says "The companion app doesn't include gameplay functionality." This is the listing it could open instead:

- 6 App Store screenshots, 2796 x 1290 landscape, in `site/public/files/`
- an App Preview, 1920 x 886, 19.2 s, 30 fps, cut from the gameplay clips on play.gymclass.com
- listing copy (name, subtitle, promo text, description) in `site/public/files/listing.txt`

`pipeline/` renders them: `frame.html` is the layout in Gym Class's type and colours, `render.py` screenshots it with Playwright and uses ffmpeg (maskedmerge) to put each clip in the device and cut the preview.

```
cd site && npm install && npm run build
```

Gameplay clips, logo, icon and App Store screenshots belong to IRL Studios.
