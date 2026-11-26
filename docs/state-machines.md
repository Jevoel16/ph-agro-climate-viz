# State machines

## API fetch (`web/lib/fetch-state.js`)
Every view that reads the API (`useApi` in `web/lib/api.js`) runs this machine. `AsyncView` renders one screen per state: a skeleton for idle and loading, the error with a Retry button for failed, the content (or an empty note) for success.

| State | Holds | FETCH | RESOLVE | REJECT |
| --- | --- | --- | --- | --- |
| `idle` | nothing | `loading` | ignored | ignored |
| `loading` | nothing | stays | `success` | `failed` |
| `success` | `data` | `loading` | ignored | ignored |
| `failed` | `error` | `loading` | ignored | ignored |

A late RESOLVE or REJECT outside `loading` is dropped, so an answer to an older request can't overwrite a newer screen. Requests are also aborted when the path changes. Retry and a new province or crop both send FETCH.
