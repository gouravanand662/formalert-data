# FormAlert official dates

Public data for the FormAlert app. The app downloads [`dates.json`](dates.json) a few times
a day and fills in the dates for students who picked each exam.

**Every date here must come from the exam's official notice, checked by a person.
Never guess, never copy from coaching or news sites.** A wrong date can make a student
miss a deadline.

## Adding or changing a date

Edit `dates.json`. Each exam id (the same ids as in the app) gets one entry:

```json
{
  "version": 1,
  "exams": {
    "jee-main": {
      "cycle": "2027 Session 2",
      "lastDate": "2027-02-25",
      "examDate": "2027-04-02",
      "source": "https://jeemain.nta.nic.in/link-to-the-notice.pdf",
      "checked": "2026-12-03"
    }
  }
}
```

| Field | Meaning |
|---|---|
| `cycle` | Which round: `"2027"`, `"2027 Session 2"`, `"2027 Round 1"`. **Changing it tells the app a new round has opened**, and students' "Applied" mark is reset. |
| `lastDate` | Last date to submit the application (not the fee or correction date). |
| `examDate` | Exam date, or `""` if not announced. |
| `source` | Link to the official notice (https). |
| `checked` | The day you checked the notice. |

- **Deadline extended?** Change `lastDate` and `checked`, and keep the same `cycle`.
- **Made a mistake?** Correct the entry. Don't just delete it: deleting doesn't remove the
  date from phones that already have it.
- Every change is checked automatically (the "Check dates" action). Don't publish a change
  with a red ✗.

Exam ids: jee-main, jee-advanced, bitsat, mht-cet, kcet, comedk, wbjee, ap-eapcet, ts-eapcet,
keam, viteee, srmjeee, met, josaa, csab, jac-delhi, neet-ug, cuet-ug, clat, cat, upsc-cse,
nda, ssc-cgl, ssc-chsl, ibps-po, nsp.

## Also here

[`privacy.html`](privacy.html): FormAlert's privacy policy (generated from the app's
`src/data/privacy.js` — edit it there, not here).

FormAlert is not affiliated with any exam body or government department.
