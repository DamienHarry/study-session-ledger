# Study Session Ledger

Keep a searchable study journal and export your sessions as Markdown or a restorable JSON backup. 按日期记录学习内容和用时，支持检索、修改、Markdown 导出与 JSON 备份。

[Open the live app](https://damienharry.github.io/study-session-ledger/)

## Try it

Download [index.html](./index.html) and open it in a modern browser. The application runs entirely on your device, with no install, account, API key, or build step.

## A first session

Enter a date, `Optics`, `45` minutes, and a note such as “derive the double-slit fringe spacing”. Save, then search for `fringe`. The journal shows matching entries and their combined minutes. Choose **Edit** to update the original session.

Markdown export follows your search filter. JSON backup includes every entry. Importing the same backup twice keeps one entry per ID, and existing IDs win conflicts. Saved data normally lives in this browser profile. Use a single editing tab and export a backup to move between devices.

## Move a journal safely

1. Use **Back up all entries** and check the downloaded JSON. It includes private notes, including entries hidden by the current filter.
2. Choose the file under **Preview JSON backup** on the receiving device. Inspect counts of new, unchanged, conflicting and repeated entries. A conflicting ID keeps the existing entry. Different records sharing a new ID will stop the import. Repeated existing IDs are skipped.
3. Choose **Add new entries** to merge or cancel without writing. Saving another session or receiving a change from another tab cancels the preview.

The **Temporary journal** banner appears in the portable picker and when this browser blocks storage access. You can add, edit, preview, import and export without touching the browser's saved journal. Back up before closing or refreshing. The browser may suppress exit warnings. If existing stored data is malformed, the app pauses writes to protect it. Never clear storage before recovering a copy.

**临时日志与恢复**　从打包页试用或浏览器禁止读取存储时，记录只留在当前页面。关闭或刷新前请备份全部记录。恢复时先预览新增、相同和冲突的条数，确认后才会添加新记录。相同编号保留本地版本。已保存的数据损坏时会暂停写入。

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
