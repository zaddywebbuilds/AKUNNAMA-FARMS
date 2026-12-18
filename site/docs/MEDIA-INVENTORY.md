# Media inventory and usage manifest

Written by `site/scripts/build-inventory.py`. Do not edit by hand: re-run the script.

Every supplied photograph and video is on the website. Nothing from the client's folder is
left out.

- Images in production: **107**
- Video clips in production: **68**
- Total media items: **175**, each appearing exactly once
- Items shown only in the gallery: **51**

Items marked *Gallery* appear only in the gallery, which is built from media not placed
anywhere else. The build fails if any item is placed twice. See `src/content/placements.ts`.

## Which media is which

| Kind | Count | How it is treated |
|---|---|---|
| Photographs | 107 | Used throughout as the farm's own evidence |
| Clips filmed at the farm | 25 | Captioned "filmed at the farm" |
| Clips filmed at livestock markets | 38 | Captioned "filmed at the livestock market", never presented as the farm |
| The farm's own promotional film | 1 | Captioned "the farm's own promotional film", because it is cut from several places |
| Generated illustrations | 4 clips + the hero artwork | Captioned "illustration, not farm footage". No enquiry button, because there is no real animal in them |

The generated items are the homepage hero composition from the approved design, and the four
clips on the purchase-steps section showing how buying works. They are labelled on the page so
no visitor can mistake them for the farm's own footage.

Tapping any real photograph or clip opens WhatsApp with a message naming it, carrying its
reference and a link to the picture, so the farm can see which animal the customer means.

## Images

| ID | Category | Pixels | Original file | Placement | Alt text |
|---|---|---|---|---|---|
| `brand-flyer` | brand | 1080x1080 | `WhatsApp Image 2026-12-16 at 7.21.35 PM.jpeg` | Gallery | The Akunnama Farms promotional flyer listing cow sales, ram and goat sales, home delivery, meat supply, bulk supply and investment opportunities |
| `cattle-01` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.09 PM (1).jpeg` | cattle.intro | White Fulani cow standing in the farm compound at Akunnama Farms |
| `cattle-02` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.09 PM (2).jpeg` | cattle.gallery | Two cattle resting beside the farm building in Umuajuju Village |
| `cattle-03` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.09 PM.jpeg` | cattle.gallery | Grey cow standing in the shade at the farm |
| `cattle-04` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.01.41 PM (1).jpeg` | cattle.gallery | White cattle with long horns among the banana trees on the farm |
| `cattle-05` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.01.44 PM.jpeg` | cattle.gallery | Branded white cow feeding beside a water bowl at the farm |
| `cattle-06` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.01.47 PM.jpeg` | cattle.gallery | Farm worker moving among the cattle in the compound |
| `cattle-07` | cattle | 563x1000 | `WhatsApp Image 2026-12-16 at 7.01.51 PM.jpeg` | cattle.gallery | Tethered cow on the red earth track beside the farm |
| `cattle-08` | cattle | 563x1000 | `WhatsApp Image 2026-12-16 at 7.01.54 PM (1).jpeg` | freshMeat.supporting | White cow standing near the farm buildings |
| `cattle-09` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.32.52 PM.jpeg` | home.marketplace | White Fulani cow with long horns on the farm |
| `cattle-10` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 6.59.53 PM.jpeg` | marketplace.hero | Black and white cow under the farm shelter |
| `cattle-11` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 6.59.54 PM.jpeg` | marketplace.cattle | Dark grey cow drinking from a bowl in the farm yard |
| `cattle-12` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 6.59.55 PM.jpeg` | home.categoryCattle | Portrait of a white Fulani cow at Akunnama Farms |
| `cattle-13` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 6.59.56 PM.jpeg` | livestock.cards | White cow standing in the open yard at the farm |
| `cattle-14` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 6.59.57 PM (1).jpeg` | marketplace.cattle | Cow standing beside the farmhouse wall |
| `cattle-15` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 6.59.57 PM.jpeg` | home.galleryPreview | Cow grazing beside the bush at the edge of the farm |
| `cattle-16` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 6.59.59 PM.jpeg` | marketplace.cattle | Cattle standing together in the farm compound |
| `cattle-17` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.00 PM (1).jpeg` | reservations.hero | Dark cow among the herd in the farm yard |
| `cattle-18` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.00 PM.jpeg` | farmVisits.hero | Black cow standing on the farm track |
| `cattle-19` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.01 PM.jpeg` | home.intro | Group of cattle in the compound at Akunnama Farms |
| `cattle-20` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.02 PM (1).jpeg` | home.marketplace | White cow in profile at the farm |
| `cattle-21` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.04 PM.jpeg` | bulk.hero | White cow standing on the red earth at the farm |
| `cattle-22` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.06 PM (1).jpeg` | home.marketplace | Head and horns of a white Fulani cow |
| `cattle-23` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.06 PM.jpeg` | bulk.supply | White cow standing in the bush beside the farm |
| `cattle-24` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.07 PM (2).jpeg` | keeping.hero | Herd of cattle gathered beside the farm buildings |
| `cattle-25` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.08 PM (1).jpeg` | about.story | Cattle standing together in the farm compound |
| `cattle-26` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.08 PM.jpeg` | about.care | Cattle feeding from a bowl in the farm yard |
| `cattle-27` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.00.10 PM (1).jpeg` | livestock.hero | Group of white cattle in the compound |
| `cattle-28` | cattle | 720x971 | `WhatsApp Image 2026-12-16 at 7.01.18 PM.jpeg` | farmLife.hero | Dark cow drinking water in the farm yard |
| `cattle-29` | cattle | 780x1052 | `WhatsApp Image 2026-12-16 at 7.01.25 PM.jpeg` | farmLife.sections | Black and white cow under the farm shelter with a worker |
| `cattle-30` | cattle | 563x1000 | `WhatsApp Image 2026-12-16 at 7.01.38 PM.jpeg` | home.galleryPreview | Spotted cow standing beside the banana trees |
| `cattle-31` | cattle | 1280x960 | `WhatsApp Image 2026-12-16 at 7.02.54 PM.jpeg` | home.bulk | Cattle beside a transport lorry, ready for loading |
| `cattle-32` | cattle | 563x1000 | `WhatsApp Image 2026-12-16 at 7.32.50 PM.jpeg` | farmLife.sections | Black cow standing in the farm compound |
| `cattle-33` | cattle | 563x1000 | `WhatsApp Image 2026-12-16 at 7.32.51 PM (1).jpeg` | contact.hero | White cow with a worker in the background at the farm |
| `cattle-34` | cattle | 563x1000 | `WhatsApp Image 2026-12-16 at 7.32.51 PM.jpeg` | gallery.hero | Two white cattle resting in the farm compound |
| `founder-01` | founder | 810x1080 | `WhatsApp Image 2026-12-16 at 7.22.29 PM.jpeg` | about.founder | The CEO of Akunnama Farms in branded farm uniform |
| `founder-02` | founder | 810x1080 | `WhatsApp Image 2026-12-16 at 7.23.35 PM.jpeg` | home.founder | The CEO of Akunnama Farms standing with the cattle herd |
| `founder-03` | founder | 810x1080 | `WhatsApp Image 2026-12-16 at 7.24.49 PM.jpeg` | home.galleryPreview | The CEO of Akunnama Farms with the herd on the farm track |
| `goat-01` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 7.30.45 PM.jpeg` | farmLife.sections | Brown goats feeding together in the pen at Akunnama Farms |
| `goat-02` | goats | 720x984 | `WhatsApp Image 2026-12-16 at 7.30.46 PM.jpeg` | home.galleryPreview | Brown goat tethered among green foliage on the farm |
| `goat-03` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 7.30.49 PM (1).jpeg` | goats.hero | Young brown goat standing in the farm bush |
| `goat-04` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 7.30.49 PM.jpeg` | goats.intro | Brown goat in the bamboo pen at the farm |
| `goat-05` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 7.30.50 PM.jpeg` | home.marketplace | Brown goat standing in the goat pen |
| `goat-06` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 7.30.50 PM (1).jpeg` | livestock.cards | Goat browsing on the farm land |
| `goat-07` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 7.30.50 PM.jpeg` | goats.gallery | Brown goat inside the bamboo-fenced pen |
| `goat-08` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 8.29.53 PM (1).jpeg` | about.values | Goats standing together in the farm pen |
| `goat-09` | goats | 780x1040 | `WhatsApp Image 2026-12-16 at 8.29.54 PM (1).jpeg` | goats.gallery | Goat grazing alongside cattle on the farm |
| `goat-10` | goats | 540x960 | `WhatsApp Image 2026-12-16 at 8.29.54 PM (2).jpeg` | goats.gallery | Young goat standing on the grass at the farm |
| `goat-11` | goats | 780x1040 | `WhatsApp Image 2026-12-16 at 8.29.54 PM.jpeg` | home.categoryGoats | Brown goat standing on the grass in the farm compound |
| `goat-12` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 8.29.55 PM.jpeg` | goats.gallery | Goat feeding in the farm yard |
| `goat-13` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 8.29.56 PM (1).jpeg` | home.marketplace | Brown and white goat on the farm grass |
| `goat-14` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 8.29.56 PM (2).jpeg` | goats.gallery | Black goat standing beside the compound wall |
| `goat-15` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 8.29.57 PM (1).jpeg` | goats.gallery | Goat standing in the farm pen |
| `goat-16` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 8.29.57 PM.jpeg` | marketplace.goats | Brown goat inside the bamboo pen at the farm |
| `goat-17` | goats | 720x1280 | `WhatsApp Image 2026-12-16 at 8.29.59 PM.jpeg` | marketplace.goats | Goats feeding in the bedding of the farm pen |
| `goat-18` | goats | 720x686 | `WhatsApp Image 2026-12-16 at 8.29.53 PM.jpeg` | Gallery | Brown goat browsing in the green undergrowth on the farm |
| `herd-01` | herd | 810x1080 | `WhatsApp Image 2026-12-16 at 7.24.25 PM.jpeg` | home.finalCta | Branded cattle moving together along the farm track |
| `market-01` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.02.53 PM.jpeg` | Gallery | Cattle at a livestock market where Akunnama Farms sources stock |
| `market-02` | market | 1080x810 | `WhatsApp Image 2026-12-16 at 7.28.51 PM.jpeg` | freshMeat.hero | Large white bull at the livestock market |
| `market-03` | market | 1080x810 | `WhatsApp Image 2026-12-16 at 7.29.04 PM.jpeg` | Gallery | Marked bull beside a transport lorry at the cattle market |
| `market-04` | market | 1080x608 | `WhatsApp Image 2026-12-16 at 7.30.04 PM.jpeg` | delivery.supporting | Cattle tethered at the livestock market |
| `market-05` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.02.55 PM (1).jpeg` | home.galleryPreview | Heavy long-horned bull at the cattle market |
| `market-06` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.02.55 PM.jpeg` | home.story | Bull tethered to a post at the livestock market |
| `market-07` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.02.56 PM (1).jpeg` | home.affordability | Marked bull standing at the cattle market |
| `market-08` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.02.56 PM.jpeg` | home.delivery | Bull with market markings beside the loading lorry |
| `market-09` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.02.57 PM.jpeg` | Gallery | Long-horned bull at the livestock market |
| `market-10` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.02.58 PM.jpeg` | cattle.hero | Cattle gathered at the market before transport |
| `market-11` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.03.00 PM.jpeg` | Gallery | White bull with spotted markings at the market |
| `market-12` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.03.03 PM.jpeg` | Gallery | Bull being inspected at the livestock market |
| `market-13` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.06.05 PM.jpeg` | cattle.sourcing | Cattle and traders at the livestock market |
| `market-14` | market | 1280x960 | `WhatsApp Image 2026-12-16 at 7.06.06 PM.jpeg` | Gallery | Marked white bull standing in the market yard |
| `market-15` | market | 1280x720 | `WhatsApp Image 2026-12-16 at 7.06.29 PM (1).jpeg` | Gallery | Cattle at the market ready for selection |
| `market-16` | market | 1280x720 | `WhatsApp Image 2026-12-16 at 7.06.29 PM.jpeg` | Gallery | Bull with painted markings at the cattle market |
| `market-17` | market | 1000x563 | `WhatsApp Image 2026-12-16 at 7.09.19 PM.jpeg` | cattle.sourcing | Spotted bull standing in the open market ground |
| `market-18` | market | 1000x563 | `WhatsApp Image 2026-12-16 at 7.09.20 PM (1).jpeg` | Gallery | Long-horned bull in the market yard |
| `market-19` | market | 1000x563 | `WhatsApp Image 2026-12-16 at 7.09.20 PM.jpeg` | Gallery | Cattle and buyers at the livestock market |
| `market-20` | market | 1000x563 | `WhatsApp Image 2026-12-16 at 7.09.26 PM.jpeg` | bulk.supply | Bull standing among the herd at the market |
| `market-21` | market | 563x1000 | `WhatsApp Image 2026-12-16 at 7.09.16 PM.jpeg` | Gallery | Cattle being moved at the livestock market |
| `meat-01` | meat | 780x1052 | `WhatsApp Image 2026-12-18 at 7.37.27 AM.jpeg` | freshMeat.cuts | Fresh meat cut and laid out on the butchering table |
| `meat-02` | meat | 780x1052 | `WhatsApp Image 2026-12-18 at 7.37.27 AM (1).jpeg` | freshMeat.cuts | Fresh meat on the butchering table beside banana leaves |
| `meat-03` | meat | 780x1052 | `WhatsApp Image 2026-12-18 at 7.37.28 AM.jpeg` | freshMeat.cuts | Close view of fresh cuts ready for a customer order |
| `pig-01` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.48 PM.mp4` frame | livestock.cards | Sow with her piglets in the pen at Akunnama Farms |
| `pig-02` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.49 PM (1).mp4` frame | home.marketplace | Pig at the feeding trough in the farm pen |
| `pig-03` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.49 PM.mp4` frame | home.categoryPigs | Pig at the water trough in the concrete pen |
| `pig-04` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.50 PM.mp4` frame | home.galleryPreview | Sow nursing a litter of piglets in the pen |
| `pig-05` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 6.59.34 PM.mp4` frame | pigs.hero | Piglets in the farm pen at Akunnama Farms |
| `pig-06` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 6.59.39 PM.mp4` frame | pigs.intro | Sow resting in the concrete pig pen |
| `pig-07` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.48 PM.mp4` frame | pigs.gallery | Piglets feeding beside the sow in the pen |
| `pig-08` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.49 PM.mp4` frame | pigs.gallery | Pig drinking at the trough in the farm pen |
| `pig-09` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.50 PM.mp4` frame | pigs.gallery | Piglets together in the bedding of the pig pen |
| `pig-10` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.49 PM (1).mp4` frame | marketplace.pigs | Pigs in the concrete pen at Akunnama Farms |
| `pig-11` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.48 PM.mp4` frame | home.reservation | Sow and piglets together in the farm pen |
| `pig-12` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.49 PM (1).mp4` frame | home.farmVisit | Pig at the edge of the trough in the pen |
| `pig-13` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.49 PM.mp4` frame | Gallery | Pigs in the pen at Akunnama Farms |
| `pig-14` | pigs | 900x1600 | `WhatsApp Video 2026-12-16 at 7.32.50 PM.mp4` frame | Gallery | Piglets feeding in the pig pen |
| `sheep-01` | sheep | 607x1080 | `WhatsApp Image 2026-12-18 at 7.32.21 AM.jpeg` | rams.hero | Sheep in the pens at the livestock market where Akunnama Farms sources rams |
| `sheep-02` | sheep | 607x1080 | `WhatsApp Image 2026-12-18 at 7.32.21 AM (1).jpeg` | rams.intro | A single sheep standing in the market pen before selection |
| `sheep-03` | sheep | 900x1600 | `WhatsApp Video 2026-12-18 at 7.32.23 AM.mp4` frame | rams.card | A ram browsing in the green bush |
| `sheep-04` | sheep | 900x1600 | `WhatsApp Video 2026-12-18 at 7.32.26 AM.mp4` frame | livestock.cards | A sheep feeding in the undergrowth on open land |
| `sheep-05` | sheep | 900x1600 | `WhatsApp Video 2026-12-18 at 7.32.26 AM.mp4` frame | marketplace.rams | A sheep standing on open land at the farm |
| `team-01` | team | 810x1080 | `WhatsApp Image 2026-12-16 at 7.22.45 PM.jpeg` | home.why | The Akunnama Farms team with cattle on the farm road |
| `team-02` | team | 810x1080 | `WhatsApp Image 2026-12-16 at 7.25.19 PM.jpeg` | about.team | Akunnama Farms workers in branded shirts at the farm shelter |
| `team-03` | team | 810x1080 | `WhatsApp Image 2026-12-16 at 7.25.50 PM (1).jpeg` | keeping.supporting | The Akunnama Farms team together with the herd |
| `team-04` | team | 900x1600 | `WhatsApp Video 2026-12-16 at 7.01.27 PM.mp4` frame | farmVisits.supporting | Farm hands loading cattle for a customer order |
| `team-05` | team | 900x1600 | `WhatsApp Video 2026-12-16 at 7.01.16 PM.mp4` frame | delivery.hero | Preparing cattle for transport from the farm |
| `team-06` | team | 900x1600 | `WhatsApp Video 2026-12-16 at 7.03.21 PM.mp4` frame | farmVisits.supporting | Handling cattle at the livestock market |
| `team-07` | team | 960x1280 | `WhatsApp Image 2026-12-18 at 1.24.22 PM.jpeg` | about.hero | The Akunnama Farms team in branded shirts and caps with the farm's delivery tricycle |

## Videos

| ID | Origin | Seconds | Size | Original file | Placement | Description |
|---|---|---|---|---|---|---|
| `farm-cattle-delivery` | farm | 59.0 | 3.93 MB | `WhatsApp Video 2026-12-18 at 1.23.25 PM.mp4` | delivery.video | The team in branded uniform taking a cow out for a customer |
| `farm-cattle-feeding` | farm | 8.9 | 0.75 MB | `WhatsApp Video 2026-12-16 at 7.06.23 PM.mp4` | home.farmLifeVideos | Cattle feeding on the farm |
| `farm-cattle-netted-pen` | farm | 91.2 | 6.72 MB | `WhatsApp Video 2026-12-18 at 1.32.02 PM.mp4` | farmLife.filmVideos | Cattle feeding in the netted pen at the farm |
| `farm-cattle-pen` | farm | 12.4 | 0.55 MB | `WhatsApp Video 2026-12-16 at 7.01.16 PM.mp4` | cattle.videos | Cattle in the pen at the farm |
| `farm-cattle-road` | farm | 2.3 | 0.31 MB | `WhatsApp Video 2026-12-18 at 7.32.28 AM.mp4` | farmLife.videos | Cattle being walked along the red earth road |
| `farm-cattle-yard` | farm | 4.8 | 0.23 MB | `WhatsApp Video 2026-12-16 at 7.06.21 PM.mp4` | home.farmLifeVideos | Cattle in the yard at the farm |
| `farm-cow-browsing` | farm | 12.3 | 1.28 MB | `WhatsApp Video 2026-12-16 at 7.01.35 PM.mp4` | about.video | A cow browsing on the farm land |
| `farm-cow-track` | farm | 15.2 | 1.07 MB | `WhatsApp Video 2026-12-16 at 7.00.11 PM.mp4` | cattle.videos | A cow on the farm track at Akunnama Farms |
| `farm-goats-feeding` | farm | 7.2 | 0.63 MB | `WhatsApp Video 2026-12-18 at 1.31.07 PM.mp4` | goats.videos | Goats feeding together at the farm |
| `farm-goats-herding` | farm | 52.1 | 6.53 MB | `WhatsApp Video 2026-12-18 at 1.30.45 PM.mp4` | goats.videos | A worker leading the goat herd along the farm road |
| `farm-herd-grazing` | farm | 16.4 | 1.73 MB | `WhatsApp Video 2026-12-18 at 7.32.37 AM.mp4` | cattle.videos | The herd grazing together on open grassland |
| `farm-herd-palms` | farm | 27.9 | 1.87 MB | `WhatsApp Video 2026-12-16 at 7.01.34 PM.mp4` | home.introVideo | The herd moving through the farm among the palms |
| `farm-loading-cattle` | farm | 23.5 | 1.58 MB | `WhatsApp Video 2026-12-16 at 7.01.27 PM.mp4` | bulk.video | Loading a cow for a customer delivery |
| `farm-pig-feeding` | farm | 16.8 | 0.65 MB | `WhatsApp Video 2026-12-16 at 7.32.49 PM.mp4` | pigs.videos | A pig feeding at the trough |
| `farm-pig-litter` | farm | 23.7 | 0.71 MB | `WhatsApp Video 2026-12-16 at 7.32.50 PM.mp4` | pigs.videos | A litter of piglets at the farm |
| `farm-piglets-pen` | farm | 31.3 | 1.87 MB | `WhatsApp Video 2026-12-16 at 6.59.30 PM.mp4` | farmLife.videos | Piglets in the concrete pen at the farm |
| `farm-pigs-pen` | farm | 17.4 | 0.4 MB | `WhatsApp Video 2026-12-16 at 7.32.49 PM (1).mp4` | pigs.videos | Pigs in the pen at Akunnama Farms |
| `farm-pigs-resting` | farm | 21.4 | 1.02 MB | `WhatsApp Video 2026-12-16 at 6.59.39 PM.mp4` | Gallery | Pigs resting in the pen at the farm |
| `farm-pigs-trough` | farm | 21.8 | 1.02 MB | `WhatsApp Video 2026-12-16 at 6.59.34 PM.mp4` | farmLife.videos | Pigs at the trough in the farm pen |
| `farm-sheep-grazing` | farm | 12.9 | 1.45 MB | `WhatsApp Video 2026-12-18 at 7.32.23 AM.mp4` | rams.videos | A ram browsing in the green bush |
| `farm-sheep-tethered` | farm | 14.4 | 1.44 MB | `WhatsApp Video 2026-12-18 at 7.32.26 AM.mp4` | rams.videos | A tethered sheep feeding in the undergrowth |
| `farm-sow-piglets` | farm | 14.7 | 0.43 MB | `WhatsApp Video 2026-12-16 at 7.32.48 PM.mp4` | home.farmLifeVideos | A sow with her piglets at the farm |
| `farm-team-road` | farm | 6.8 | 0.78 MB | `WhatsApp Video 2026-12-18 at 1.25.26 PM.mp4` | farmLife.filmVideos | The Akunnama Farms team on the farm road |
| `farm-water-channel` | farm | 20.2 | 0.74 MB | `WhatsApp Video 2026-12-16 at 6.59.44 PM.mp4` | farmLife.videos | The water channel that supplies the pens |
| `farm-water-supply` | farm | 26.8 | 1.16 MB | `WhatsApp Video 2026-12-16 at 6.59.51 PM.mp4` | farmVisits.video | Water running through the farm pens |
| `step-agree` | illustration | 8.0 | 0.54 MB | `akunnama-farms-inspection-handshake-v2.mp4` | purchaseSteps.videos | Illustration of a buyer and a seller agreeing a livestock purchase |
| `step-choose` | illustration | 8.0 | 0.97 MB | `akunnama-farms-commercial-8s-v2.mp4` | purchaseSteps.videos | Illustration showing cattle, goats and pigs |
| `step-enquiry` | illustration | 8.0 | 0.23 MB | `akunnama-farms-customer-enquiry-v3.mp4` | purchaseSteps.videos | Illustration of a customer sending a WhatsApp message asking about cattle |
| `step-pictures` | illustration | 8.0 | 0.3 MB | `akunnama-farms-worker-cattle.mp4` | purchaseSteps.videos | Illustration of a farm worker photographing a cow and sending the picture to a buyer |
| `market-clip-01` | market | 14.3 | 1.1 MB | `WhatsApp Video 2026-12-16 at 7.00.08 PM.mp4` | farmLife.sourcingVideos | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-02` | market | 24.0 | 1.05 MB | `WhatsApp Video 2026-12-16 at 7.00.55 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-03` | market | 46.8 | 3.6 MB | `WhatsApp Video 2026-12-16 at 7.29.37 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-04` | market | 27.6 | 2.75 MB | `WhatsApp Video 2026-12-16 at 7.30.21 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-05` | market | 7.2 | 0.48 MB | `WhatsApp Video 2026-12-16 at 7.30.25 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-06` | market | 23.9 | 2.28 MB | `WhatsApp Video 2026-12-16 at 7.30.31 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-07` | market | 13.2 | 1.0 MB | `WhatsApp Video 2026-12-16 at 7.00.14 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-08` | market | 10.6 | 0.83 MB | `WhatsApp Video 2026-12-16 at 7.00.18 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-09` | market | 11.5 | 0.75 MB | `WhatsApp Video 2026-12-16 at 7.00.21 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-10` | market | 11.1 | 0.99 MB | `WhatsApp Video 2026-12-16 at 7.00.29 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-11` | market | 18.8 | 1.45 MB | `WhatsApp Video 2026-12-16 at 7.00.34 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-12` | market | 17.7 | 1.5 MB | `WhatsApp Video 2026-12-16 at 7.00.40 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-13` | market | 17.0 | 1.35 MB | `WhatsApp Video 2026-12-16 at 7.00.48 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-14` | market | 21.3 | 2.14 MB | `WhatsApp Video 2026-12-16 at 7.01.11 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-15` | market | 21.8 | 2.52 MB | `WhatsApp Video 2026-12-16 at 7.02.54 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-16` | market | 28.6 | 3.08 MB | `WhatsApp Video 2026-12-16 at 7.02.57 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-17` | market | 46.7 | 6.24 MB | `WhatsApp Video 2026-12-16 at 7.02.58 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-18` | market | 2.8 | 0.43 MB | `WhatsApp Video 2026-12-16 at 7.03.02 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-19` | market | 55.1 | 7.19 MB | `WhatsApp Video 2026-12-16 at 7.03.21 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-20` | market | 43.7 | 6.57 MB | `WhatsApp Video 2026-12-16 at 7.06.04 PM.mp4` | farmLife.sourcingVideos | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-21` | market | 58.4 | 4.25 MB | `WhatsApp Video 2026-12-16 at 7.06.14 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-22` | market | 15.9 | 1.91 MB | `WhatsApp Video 2026-12-16 at 7.06.19 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-23` | market | 21.4 | 1.68 MB | `WhatsApp Video 2026-12-16 at 7.06.27 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-24` | market | 29.4 | 2.23 MB | `WhatsApp Video 2026-12-16 at 7.06.44 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-25` | market | 33.8 | 2.78 MB | `WhatsApp Video 2026-12-16 at 7.06.50 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-26` | market | 67.7 | 5.61 MB | `WhatsApp Video 2026-12-16 at 7.07.02 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-27` | market | 6.1 | 0.37 MB | `WhatsApp Video 2026-12-16 at 7.07.12 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-28` | market | 17.8 | 0.92 MB | `WhatsApp Video 2026-12-16 at 7.09.00 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-29` | market | 27.0 | 2.48 MB | `WhatsApp Video 2026-12-16 at 7.09.06 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-30` | market | 50.2 | 3.34 MB | `WhatsApp Video 2026-12-16 at 7.09.14 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-31` | market | 12.9 | 1.18 MB | `WhatsApp Video 2026-12-16 at 7.09.23 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-32` | market | 26.1 | 1.83 MB | `WhatsApp Video 2026-12-16 at 7.09.46 PM (1).mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-33` | market | 21.6 | 2.11 MB | `WhatsApp Video 2026-12-16 at 7.09.46 PM (2).mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-34` | market | 94.2 | 6.33 MB | `WhatsApp Video 2026-12-16 at 7.09.46 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-35` | market | 25.4 | 1.86 MB | `WhatsApp Video 2026-12-16 at 7.09.47 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-36` | market | 39.6 | 1.46 MB | `WhatsApp Video 2026-12-16 at 7.09.48 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-37` | market | 14.1 | 0.9 MB | `WhatsApp Video 2026-12-16 at 7.09.49 PM (1).mp4` | purchaseSteps.videos | Cattle at the livestock market where Akunnama Farms selects stock |
| `market-clip-38` | market | 15.6 | 1.16 MB | `WhatsApp Video 2026-12-16 at 7.09.49 PM.mp4` | Gallery | Cattle at the livestock market where Akunnama Farms selects stock |
| `promo-reel` | promo | 44.8 | 3.36 MB | `WhatsApp Video 2026-12-18 at 1.25.06 PM.mp4` | farmLife.filmVideos | Akunnama Farms' own promotional film, showing the animals, the team and a delivery |

## Notes on two files

- **The logo** (`WhatsApp Image 2026-12-16 at 7.21.24 PM.jpeg`) is used as the brand mark in the header, footer, favicon and social preview, so it sits outside the photo manifest.
- **The phone screenshot** (`WhatsApp Image 2026-12-16 at 8.29.53 PM.jpeg`) contained a real goat photograph behind the phone's own interface and another person's name. The photograph was cropped out and is used as `goat-18`; the screenshot furniture is not published.

## Media still missing

- **Goat video.** 18 goat photographs, no goat footage.
- **More ram and sheep photographs.** Two market photographs and two stills cut from the farm's own video. Nothing yet showing a ram at the farm in a still photograph.
- **Farm signage, gate or buildings.** Nothing establishes the premises.
- **Customer photographs.** None, so no testimonial section is published.
- **Better pig photographs.** All fourteen are frames cut from phone video, so they are soft.
