# Companion places

Open data packs of mosques, prayer rooms, Islamic centres and schools, halal food, and towns, one pack per country. They are used by the New Muslim Companion app, published by the company behind [spaceexcelai](https://github.com/spaceexcelai), to show nearby places of worship quickly and offline.

## Data and licence

The data comes from [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors). It is available under the [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/), using the country extracts from [Geofabrik](https://download.geofabrik.de/). The packs are a derived database under the same licence. To correct a place, edit it on OpenStreetMap: the next monthly build picks up the change.

## Format

The `latest` release holds `index.json`, which lists every pack with its ISO codes and the half-degree cells it covers, plus one `<id>.json.gz` per country. A pack looks like this:

```
{ "v": 1, "id": "bahrain", "iso": ["BH"], "built": "YYYY-MM-DD", "cells": [...],
  "elements": [["n"|"w"|"r", osmId, lat, lon, { selected OSM tags }], ...] }
```

## Build

`.github/workflows/packs.yml` runs monthly and can also be started by hand. To test a few countries without touching `latest`, start it with `only` set to their Geofabrik ids. A partial run like that publishes to the `test` release instead.

Build tools © spaceexcelai. Data © OpenStreetMap contributors, ODbL.
