# Study Session Ledger

Keep a searchable study journal and export your sessions as Markdown or a restorable JSON backup. 按日期记录学习内容和用时，支持检索、修改、Markdown 导出与 JSON 备份。

[Open the live app](https://damienharry.github.io/study-session-ledger/)

## Try it

Download [index.html](./index.html) and open it in a modern browser. The application runs entirely on your device, with no install, account, API key, or build step.

## A first session

Enter a date, `Optics`, `45` minutes, and a note such as “derive the double-slit fringe spacing”. Save, then search for `fringe`. The journal shows matching entries and their combined minutes. Choose **Edit** to update the original session.

Markdown export follows your search filter. JSON backup includes every entry. Importing the same backup twice keeps one entry per ID, and existing IDs win conflicts. Data lives in this browser profile. Use a single editing tab and export a backup to move between devices.

## Physics experiment

[Open Phase Loom](https://damienharry.github.io/study-session-ledger/phase-loom/) to compare oscillator orbits and export the raw trajectory. [Source and numerical tests](https://github.com/DamienHarry/DamienHarry/tree/main/projects/phase-loom).

## Contributing

If you find an edge case, open an issue with a small, non-sensitive input, the expected output, and the browser you used. Fixes and accessibility improvements are welcome.

## License

[MIT](./LICENSE).
