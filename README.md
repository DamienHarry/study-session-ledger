# Study Session Ledger

Keep a searchable study journal and export your sessions as Markdown or a restorable JSON backup. 按日期记录学习内容和用时，支持检索、修改、Markdown 导出与 JSON 备份。

[Open the journal](https://damienharry.github.io/study-session-ledger/) · [Try four sample sessions](https://damienharry.github.io/study-session-ledger/#review)

## Plan reviews without sharing the journal

[![Three subjects turn into numbered aliases and one last study date each](docs/handoff.png)](https://damienharry.github.io/study-session-ledger/#review)

Open the sample in a new tab. This separate temporary session starts with [four fictional entries](examples/sessions.json). It neither reads nor writes the browser's stored journal. In your own journal, expand **Plan reviews**.

1. Filter your journal. The export uses the latest matching date for each subject across all pages, even if you matched a word in the notes. The example has two Optics sessions. Setting **Through** to February 25, 2028 selects the earlier one.
2. Choose up to 24 subjects. When there are more than 24, no subjects are preselected. **Latest 24** selects the most recent dates first. Subject names are case sensitive and normalized to Unicode NFC.
3. Save [study-dates.json](examples/study-dates.json) and use **Open JSON** in [Review Calendar](https://damienharry.github.io/review-calendar-ics/#balance). The three subjects produce nine target reviews. Import the example day off there to see why one review needs an adjustment.

The default handoff contains aliases and dates only. The list shows which local subject each alias represents. **Keep subject names** produces a [named file](examples/named.json). Neither option writes notes, minutes, entry IDs or your search terms. Dates can still be sensitive. The topic order and alias numbers can change with the selection. Narrow the selection to study dates no more than 358 days apart to fit the default review period. This file cannot restore the journal. Use the separate full backup to move devices.

### 把学习日交给复习日历

[在独立页面试用 4 条示例](https://damienharry.github.io/study-session-ledger/#review)，不会读取或修改原有日志。点「导出学习日」，按当前筛选条件从所有分页里取每科最近一次学习日期。示例中光学有两条记录。把截止日期改为 2028-02-25，只会保留 2 月 24 日那条。清除筛选后重新选择科目，即可导出三科的日期清单。

[打开多科复习排期](https://damienharry.github.io/review-calendar-ics/#balance)，点「导入 JSON」，选择 `study-dates.json`。默认只带代号和日期，勾选「保留科目名」后才会带上科目原名。两种方式都省略时长、笔记和记录编号。最多选 24 科，学习日之间最多相差 358 天。日期清单不能用于恢复日志，请保留完整备份。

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
