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

## Review a study period

Select **From** and **Through** to include both endpoints. Search is combined with the date range. See the total time, number of active dates and your five biggest subjects by minutes. The journal is paginated. Markdown includes every matching entry across pages and treats notes as literal text, including pasted links or HTML. JSON still backs up the entire journal.

If another tab writes to the same store, the current draft stays visible and a stale save is blocked when the stored snapshot differs. Copy your draft, reload, then reconcile your edit. This is a best-effort check between tabs. Keep a backup and avoid simultaneous writes. Invalid stored data pauses writes. A restore validates the whole backup before merging and accepts up to 32 MiB of UTF-8 JSON, subject to browser quota.

**按周复盘**　选择起止日期，可以同时按关键词筛选。统计包括总时长、学习天数和用时最多的五门科目。Markdown 导出全部匹配记录，JSON 备份始终包含全部科目。

Test the shipped logic with `node --test test.cjs` on Node 18+.
