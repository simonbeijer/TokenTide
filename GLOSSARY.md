# TokenTide

TokenTide is a macOS menu bar app that starts Claude Code at chosen times, so that a usage window can begin or work can get done while the user is away.

## Language

**Entry**:
One item in the Schedule or the Log: something that starts Claude at a Start time, exactly once. An Entry is either a Wake or a Run.
_Avoid_: Row, job, task, item

**Wake**:
An Entry whose only purpose is to start a Window. It sends a minimal message and does no work.
_Avoid_: Ping, keep-alive

**Run**:
An Entry that does unattended work: a prompt carried out in a Project.
_Avoid_: Job, task, execution, session

**Attempt**:
One start of Claude on behalf of an Entry. An Entry can need several Attempts.
_Avoid_: Try, execution

**Retry**:
A choice on a Wake: keep making Attempts until one succeeds. Without it, a Wake makes a single Attempt.
_Avoid_: Repeat, loop

**Project**:
A folder on the user's machine in which a Run does its work.
_Avoid_: Repo, workspace, directory

**Start time**:
The moment an Entry is due: either now, or the next occurrence of a clock time.
_Avoid_: Schedule, trigger time

**Hard stop**:
An optional clock time after which a Run must not be running. A Run still Waiting at its Hard stop never starts.
_Avoid_: Timeout, deadline, stop time

**Quit**:
Ending the app itself. The user confirms first, except when the computer shuts down. Every Running Entry gets Stopped, nothing more starts, and Waiting Entries are still Waiting at the next start. Closing the app window is not Quit.
_Avoid_: Exit, close, shut down

## Windows

**Window**:
The 5-hour usage period of the user's Claude plan. It starts with the first message sent after the previous Window has ended.
_Avoid_: Session, session window, and "window" for the app's own window (say "app window")

**Window end**:
The clock time when the current Window ends. From then on a new Window can start.
_Avoid_: Reset time, next window start

**Weekly reset**:
The weekday and clock time when the plan's weekly usage limit resets. It is the same every week.
_Avoid_: Week end, weekly limit

**Status panel**:
The area at the top of the app that shows the current Window, the next Window and the time left until the Weekly reset. Its title in the app window is `SESSIONS`, but the term is Status panel.
_Avoid_: Dashboard, header, panel, sessions box

## The app window

**Schedule**:
The list in the app window of the Entries that are Waiting or Running, in Start time order. Its title is `SCHEDULE`.
_Avoid_: Queue, list, up next

**Log**:
The list in the app window of the finished Entries, newest first. Its title is `LOG`. It is shown as soon as at least one Entry is finished. It is not the log file.
_Avoid_: History, finished list

**Log file**:
The file on disk with one line per event. It is never changed by Remove or Clear.
_Avoid_: Log (say Log file when the file is meant)

**Clear**:
The button in the Log that removes all finished Entries at once. The Log file and the output files stay.
_Avoid_: Reset, delete all

**Entry details**:
The read-only view of one Entry that opens under its row in the Schedule or the Log. It is the same component as "+ Add", shows the Entry's values, status, Note, Warning and a link to the full output, and has Stop or Remove. An Entry that is not Running also has Edit, which makes the form editable: a Waiting Entry is saved with its new values, and a finished Entry is added again as a new Entry, so the old one stays in the Log.
_Avoid_: Edit form, popup, detail view

## Entry statuses

**Waiting**:
The Entry has not started: its Start time has not come, or it is a Run queued behind another Run.
_Avoid_: Pending, queued, scheduled

**Running**:
Claude is working on the Entry right now.
_Avoid_: Active, in progress

**Done**:
Claude finished the Entry and reported success.
_Avoid_: Completed, succeeded, finished

**Limit reached**:
The Run ended because the plan's usage limit was hit.
_Avoid_: Rate limited, out of tokens

**Stopped**:
The Entry was ended on purpose: by the user, by its Hard stop or by Quit.
_Avoid_: Cancelled, aborted, killed

**Failed**:
The Entry ended for any other reason, including never starting.
_Avoid_: Error, crashed

**Note**:
A short text on the Entry that says why it got its status, such as "missed start time".
_Avoid_: Reason, message, comment

**Warning**:
A short text on a Wake whose Start time is at or before the Window end, so it starts no new Window. It does not block the Wake or change its time.
_Avoid_: Error, alert
