# V5.45 candidate: standalone entry and Hengchun roads

- The actual project uses scenic-v30/county-playtest.js, not src/main.js. Preserve the existing renderer, movement, avatar, and frame loop. A single dynamic entry catches module-load failures. file:// is not supported; HTTP(S) is required.
- Reuse the archived NLSC 1150409 Tai 26 source components 2 and 3. West supplement starts near the retained 1151110 model endpoint without inventing a connector. East has 59 source vertices. Only the existing safe source-surface planner may draw terrain-aligned portions; no new rideable network edges.
- Two unbuilt coastal gaps remain disconnected. Do not treat the gaps as open trails or road links.
- County 200 and 200甲 official route names verified, geometry pending. The official-input workflow now exports separate candidates and counts; no guessed route geometry is promoted.
- Source: https://www.thb.gov.tw/News.aspx?PageSize=200&n=107&page=1&sms=13789 ; https://data.gov.tw/dataset/73232
- New regression and desktop/mobile smoke assertions added. Results and live publication are not established by this commit.
- Earlier proposed src modules (traffic, voice tour, fireworks) are not assumed to exist or be validated on this branch.
