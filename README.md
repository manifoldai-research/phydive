# PhyDive

[**Project website**](https://manifoldai-research.github.io/phydive/)

PhyDive is a full-duplex embodied interaction system from Manifold AI and Tsinghua University. It lets a robot use new observations and instructions to revise actions in progress.

- [Results and evaluation](https://manifoldai-research.github.io/phydive/#results)
- [Training and inference](https://manifoldai-research.github.io/phydive/#method)
- [Moving xylophone](https://manifoldai-research.github.io/phydive/#xylophone)
- [Real-world tracking](https://manifoldai-research.github.io/phydive/#tracking)
- [Real-world task switching](https://manifoldai-research.github.io/phydive/#switching)

This repository contains the English project website. The benchmark curves are visual reproductions of the project figure. Use the labeled values for comparisons. The GB200 curve is an estimate.

## Local preview

Serve the repository root with any static server, for example `python -m http.server 8000`. Open [localhost:8000](http://localhost:8000/). GitHub Pages serves the root of the main branch. The site requires no build step.

## Visitor statistics

The [public report](https://info.flagcounter.com/A3U3) is specific to PhyDive. The production page loads one Flag Counter image per page load. The widget shows the top six countries or regions, page views and the number of flags collected. See [how visits are counted](https://flagcounter.com/faq.html) and the provider’s [privacy policy](https://flagcounter.com/privacy.html).

Local previews, switching tabs and playing videos do not create counter requests. The site skips the counter image for Do Not Track and Global Privacy Control signals. Visits that never reach the counter will be missing from the report.

If the counter image fails, the panel requests a dated copy of the public country totals from the `codex/visitor-summary` branch. An hourly GitHub Actions job checks the public report and publishes changed totals. It never loads the counting image. The time below the list identifies the snapshot. The report link remains available if both sources fail.

## Credits

- Project figures and demonstration footage by the PhyDive team. The real-robot comparison clips use English overlays. The task-switching clip marks the accelerated portion of the baseline.
- The hero illustration was rendered from the [Franka Emika Panda model in MuJoCo Menagerie](https://github.com/google-deepmind/mujoco_menagerie/tree/main/franka_emika_panda) with a custom pose, materials and lighting. See the [Apache 2.0 license](assets/panda-license.txt).
- [Newsreader](assets/newsreader-license.txt) and [Inter](assets/inter-license.txt) are distributed under the SIL Open Font License.
- Institutional marks are from the [PhyCoder project](https://github.com/manifoldai-research/phycoder/tree/main/assets) and belong to their respective owners.
